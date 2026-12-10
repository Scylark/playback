// The Playback checkout pixel for Shopify: the code a store owner pastes into Settings → Customer
// events → Add custom pixel. Shopify doesn't let any outside script run on its checkout pages, but
// custom pixels run there in a sandboxed frame and receive its checkout events. This one sends the
// checkout steps and the order to the same Playback tables as the storefront script.
//
// Inside Shopify's sandbox the pixel has `analytics`, `browser` and `init` (and `api`):
// https://shopify.dev/docs/api/web-pixels-api. `browser.sessionStorage` and `browser.localStorage`
// reach the page's own storage, so on the store's own domain a checkout continues the session the
// storefront script started in that tab. Otherwise it starts one of its own, which those pages
// then continue.
//
// What it sends: a page view for the checkout, thank-you and order status pages, under fixed names
// (their addresses hold checkout tokens, so they're never sent), and each checkout step with only
// the number of items, the quantity, the total and the currency. Never the customer's name, email,
// address, phone, order number or discount codes.

import { SLUGS } from './brand';

/** The pixel's own version, sent as the batch's sdkVersion. */
export const PIXEL_VERSION = 'shopify-pixel-1';

export interface PixelSettings {
  appId: string;
  url: string;
  key: string;
  /**
   * The storefront script's storage names, current first (playback for playback-session-id). Defaults to
   * the product's current and earlier names, so the pixel follows a storefront script from before or
   * after a rename, and an opt-out saved under any of them stops it.
   */
  names?: readonly string[];
}

/** The pixel's code, with this dashboard's database address, key and app name filled in. */
export function shopifyPixel({ appId, url, key, names = SLUGS }: PixelSettings): string {
  const settings = JSON.stringify({ appId, url, key, sessionTimeoutMinutes: 30, debug: false }, null, 2);
  return `// Playback checkout pixel (${PIXEL_VERSION}), from your Playback dashboard's Install page.
// Counts checkout steps and orders in Playback. Sends no names, emails, addresses or order numbers.
const PLAYBACK = ${settings};

// The storefront script's storage names, current first. Read under each, written under each, so the
// checkout continues the storefront's session whichever version the theme has. An opt-out under
// any of them stops the pixel.
const NAMES = ${JSON.stringify(names)};

const STEPS = [
  'checkout_started',
  'checkout_contact_info_submitted',
  'checkout_address_info_submitted',
  'checkout_shipping_info_submitted',
  'payment_info_submitted',
  'checkout_completed',
];

const log = (...a) => PLAYBACK.debug && console.log('[Playback pixel]', ...a);
const uuid = () =>
  crypto.randomUUID
    ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        return (c === 'x' ? r : (r & 3) | 8).toString(16);
      });

// The store's cookie banner. Set this pixel's permission to Analytics in Shopify too.
let allowed = !(init.customerPrivacy && init.customerPrivacy.analyticsProcessingAllowed === false);
try {
  api.customerPrivacy.subscribe('visitorConsentCollected', (e) => {
    allowed = !!(e.customerPrivacy && e.customerPrivacy.analyticsProcessingAllowed);
  });
} catch (err) {
  log('no consent updates', err);
}

function secretKey(k) {
  if (/^sb_secret_/.test(k)) return true;
  try {
    return JSON.parse(atob(k.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role === 'service_role';
  } catch (err) {
    return false;
  }
}

// Checkout addresses hold tokens, so pages are sent under fixed names. Anything else is a
// storefront page, which the theme's script counts.
function screenOf(path) {
  if (/\\/checkouts\\/.*\\/thank[-_]you(\\/|$)/.test(path)) return '/checkout/thank-you';
  if (/^(\\/\\d+)?\\/orders\\/[^/]+/.test(path)) return '/order-status';
  if (/^(\\/\\d+)?\\/checkouts(\\/|$)/.test(path)) return '/checkout';
  return null;
}
const pathOf = (e) => {
  const loc = (e.context && e.context.document && e.context.document.location) || {};
  return loc.pathname || '';
};

const keys = (k) => NAMES.map((n) => n + '-' + k);
async function read(store, k) {
  for (const key of keys(k)) {
    const v = await store.getItem(key);
    if (v !== null && v !== undefined) return v;
  }
  return null;
}
async function write(store, k, v) {
  for (const key of keys(k)) await store.setItem(key, v);
}
async function optedOut(store) {
  for (const key of keys('consent')) if ((await store.getItem(key)) === 'denied') return true;
  return false;
}

// This tab's Playback session: the storefront's, unless it went quiet too long ago. null: send nothing.
async function session() {
  if (!allowed || navigator.globalPrivacyControl === true) return null;
  const s = browser.sessionStorage;
  const l = browser.localStorage;
  if (await optedOut(l)) return null;
  const now = Date.now();
  let id = await read(s, 'session-id');
  let start = Number(await read(s, 'remote-start'));
  const last = Number(await read(s, 'remote-active'));
  if (!id || !(start > 0) || (last > 0 && now - last > PLAYBACK.sessionTimeoutMinutes * 60000)) {
    id = uuid();
    start = now;
    await write(s, 'session-id', id);
    await write(s, 'remote-start', String(start));
    await write(s, 'remote-sampled', '1');
    for (const key of keys('remote-uploaded')) await s.removeItem(key);
  } else if ((await read(s, 'remote-sampled')) === '0') {
    return null; // the storefront left this session out (sampleRate)
  }
  await write(s, 'remote-active', String(now));
  let anon = await read(l, 'remote-anon');
  if (!anon) {
    anon = uuid();
    await write(l, 'remote-anon', anon);
  }
  return { id, start, anon };
}

function device() {
  const ua = navigator.userAgent || '';
  const w = (init.context && init.context.window) || {};
  return {
    platform: 'web',
    osVersion: /iPhone|iPad/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Mac OS X/.test(ua) ? 'macOS' : /Windows/.test(ua) ? 'Windows' : /Linux/.test(ua) ? 'Linux' : null,
    model: /Edg\\//.test(ua) ? 'Edge' : /Chrome\\//.test(ua) ? 'Chrome' : /Firefox\\//.test(ua) ? 'Firefox' : /Safari\\//.test(ua) ? 'Safari' : null,
    appVersion: null,
    screenWidth: w.innerWidth || null,
    screenHeight: w.innerHeight || null,
    locale: navigator.language || null,
  };
}

async function send(event, type, data, screen) {
  const s = await session();
  if (!s) return log('not sending', event.name);
  const at = new Date(event.timestamp || Date.now());
  const body = {
    payload: {
      appId: PLAYBACK.appId,
      sdkVersion: '${PIXEL_VERSION}',
      session: { id: s.id, startedAt: new Date(s.start).toISOString(), userId: null, anonymousId: s.anon, device: device() },
      events: [{ type, t: Math.max(0, at.getTime() - s.start), at: at.toISOString(), screen, data }],
    },
  };
  const headers = { 'Content-Type': 'application/json', apikey: PLAYBACK.key };
  if (PLAYBACK.key.startsWith('eyJ')) headers.Authorization = 'Bearer ' + PLAYBACK.key;
  const res = await fetch(PLAYBACK.url.replace(/\\/+$/, '') + '/rest/v1/rpc/recap_ingest', {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    keepalive: true,
  });
  log(type, data.name || screen, res.status);
}

// Sends go one at a time, in order. Each event is sent once.
let chain = Promise.resolve();
const seen = new Set();
let screen = null;
function queue(event, type, data) {
  if (event.id && seen.has(event.id)) return;
  if (event.id) seen.add(event.id);
  const on = screen || '/checkout';
  chain = chain.then(() => send(event, type, data, on)).catch((err) => log('failed', err));
}

// Only the counts and the total: the checkout also holds the customer's details.
function summary(event) {
  const c = (event.data && event.data.checkout) || {};
  const items = Array.isArray(c.lineItems) ? c.lineItems : [];
  const out = { source: 'shopify', items: items.length, quantity: items.reduce((n, i) => n + (Number(i && i.quantity) || 0), 0) };
  const price = c.totalPrice || {};
  const value = Number(price.amount);
  if (price.amount != null && Number.isFinite(value)) out.value = value;
  const currency = price.currencyCode || c.currencyCode;
  if (typeof currency === 'string') out.currency = currency;
  return out;
}

if (secretKey(PLAYBACK.key)) {
  console.error('[Playback pixel] Not sending: this is a secret Supabase key. Use the publishable or anon key.');
} else {
  // Storefront pages are counted by the script in the theme; this counts the checkout pages.
  analytics.subscribe('page_viewed', (event) => {
    const name = screenOf(pathOf(event));
    if (!name || name === screen) return;
    const from = screen;
    screen = name;
    queue(event, 'screen', { from, method: 'pageload', source: 'shopify' });
  });
  for (const step of STEPS) {
    analytics.subscribe(step, (event) => {
      screen = screenOf(pathOf(event)) || screen;
      queue(event, 'custom', { ...summary(event), name: step });
    });
  }
}
`;
}
