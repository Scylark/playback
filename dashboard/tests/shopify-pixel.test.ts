import { describe, expect, it, vi } from 'vitest';
import { PIXEL_VERSION, shopifyPixel } from '../src/lib/shopify-pixel';

// Runs the pixel's code the way Shopify's sandbox does: with `analytics`, `browser`, `init` and `api`
// in scope, browser storage that answers with promises, and fetch stubbed.

type Ingest = {
  url: string;
  headers: Record<string, string>;
  body: {
    payload: {
      appId: string;
      sdkVersion: string;
      session: { id: string; startedAt: string; anonymousId: string; device: Record<string, unknown> };
      events: { type: string; t: number; at: string; screen: string | null; data: Record<string, unknown> }[];
    };
  };
};

const URL = 'https://abcd.supabase.co';
const KEY = 'sb_publishable_abc';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1';
const settle = async () => {
  for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 0));
};

interface Run {
  session?: Record<string, string>;
  local?: Record<string, string>;
  analytics?: boolean;
  gpc?: boolean;
  key?: string;
  appId?: string;
}

function pixel(o: Run = {}) {
  const code = shopifyPixel({ appId: o.appId ?? 'my-shop', url: URL, key: o.key ?? KEY });
  const handlers = new Map<string, Array<(e: unknown) => void>>();
  const analytics = {
    subscribe: (name: string, fn: (e: unknown) => void) => {
      handlers.set(name, [...(handlers.get(name) ?? []), fn]);
      return Promise.resolve();
    },
  };
  const ss = new Map(Object.entries(o.session ?? {}));
  const ls = new Map(Object.entries(o.local ?? {}));
  const store = (m: Map<string, string>) => ({
    getItem: async (k: string) => (m.has(k) ? m.get(k)! : null),
    setItem: async (k: string, v: string) => void m.set(k, String(v)),
    removeItem: async (k: string) => void m.delete(k),
  });
  const browser = { sessionStorage: store(ss), localStorage: store(ls) };
  const init = {
    context: { window: { innerWidth: 390, innerHeight: 844 } },
    customerPrivacy: { analyticsProcessingAllowed: o.analytics ?? true },
  };
  let onConsent: ((e: unknown) => void) | null = null;
  const api = { customerPrivacy: { subscribe: (_: string, cb: (e: unknown) => void) => (onConsent = cb) } };
  const sent: Ingest[] = [];
  const fetchFn = vi.fn(async (url: string, req: RequestInit) => {
    sent.push({ url, headers: req.headers as Record<string, string>, body: JSON.parse(String(req.body)) });
    return { ok: true, status: 200 };
  });
  const navigator = { userAgent: IPHONE, language: 'en-GB', globalPrivacyControl: o.gpc };
  const errors: string[] = [];
  const quietConsole = { log: () => {}, error: (...a: unknown[]) => errors.push(a.join(' ')) };
  new Function('analytics', 'browser', 'init', 'api', 'fetch', 'navigator', 'crypto', 'console', code)(
    analytics, browser, init, api, fetchFn, navigator, globalThis.crypto, quietConsole,
  );
  let n = 0;
  return {
    sent,
    ss,
    ls,
    errors,
    events: () => sent.flatMap((s) => s.body.payload.events),
    async emit(name: string, pathname: string, extra: Record<string, unknown> = {}) {
      const event = {
        id: `e${++n}`,
        name,
        timestamp: new Date().toISOString(),
        context: { document: { location: { pathname, href: `https://shop.example${pathname}` } } },
        ...extra,
      };
      for (const h of handlers.get(name) ?? []) h(event);
      await settle();
      return event;
    },
    consent: (v: boolean) => onConsent?.({ customerPrivacy: { analyticsProcessingAllowed: v } }),
  };
}

/** A checkout as Shopify sends it, with the customer's details in it. */
const checkout = {
  data: {
    checkout: {
      token: 'c1-secret-token',
      email: 'jane@example.com',
      phone: '+447700900123',
      shippingAddress: { firstName: 'Jane', lastName: 'Doe', address1: '1 High St', city: 'Sheffield', zip: 'S1 1AA' },
      billingAddress: { firstName: 'Jane', lastName: 'Doe', address1: '1 High St' },
      order: { id: 'gid://shopify/Order/5550001' },
      discountApplications: [{ title: 'JANE10' }],
      lineItems: [
        { quantity: 2, title: 'Mug', variant: { sku: 'MUG-1' } },
        { quantity: 1, title: 'Tea', variant: { sku: 'TEA-1' } },
      ],
      totalPrice: { amount: 24.5, currencyCode: 'GBP' },
      currencyCode: 'GBP',
    },
  },
};

const CHECKOUT = '/checkouts/cn/Z2NwLWV1cm9wZS13ZXN0NDowMUhZ';
const storefront = (minutesAgo = 1) => ({
  'playback-session-id': '7d1c2b4a-0000-4000-8000-00000000abcd',
  'playback-remote-start': String(Date.now() - 20 * 60000),
  'playback-remote-active': String(Date.now() - minutesAgo * 60000),
  'playback-remote-sampled': '1',
});

describe('the Shopify checkout pixel', () => {
  it('continues the storefront session through checkout to the order', async () => {
    const p = pixel({ session: storefront(), local: { 'playback-remote-anon': 'visitor-1' } });
    await p.emit('page_viewed', `${CHECKOUT}/information`);
    await p.emit('checkout_started', `${CHECKOUT}/information`, checkout);
    await p.emit('payment_info_submitted', `${CHECKOUT}/payment`, checkout);
    await p.emit('page_viewed', `${CHECKOUT}/thank-you`);
    await p.emit('checkout_completed', `${CHECKOUT}/thank-you`, checkout);

    expect(p.events().map((e) => [e.type, e.screen, e.data['name'] ?? null])).toEqual([
      ['screen', '/checkout', null],
      ['custom', '/checkout', 'checkout_started'],
      ['custom', '/checkout', 'payment_info_submitted'],
      ['screen', '/checkout/thank-you', null],
      ['custom', '/checkout/thank-you', 'checkout_completed'],
    ]);
    const last = p.sent.at(-1)!;
    expect(last.url).toBe(`${URL}/rest/v1/rpc/recap_ingest`);
    expect(last.headers).toMatchObject({ apikey: KEY, 'Content-Type': 'application/json' });
    expect(last.headers['Authorization']).toBeUndefined();
    expect(last.body.payload).toMatchObject({
      appId: 'my-shop',
      sdkVersion: PIXEL_VERSION,
      session: { id: '7d1c2b4a-0000-4000-8000-00000000abcd', anonymousId: 'visitor-1', device: { platform: 'web', osVersion: 'iOS', model: 'Safari', screenWidth: 390 } },
    });
    expect(p.events().at(-1)!.data).toEqual({ source: 'shopify', items: 2, quantity: 3, value: 24.5, currency: 'GBP', name: 'checkout_completed' });
    expect(p.events()[3]!.data).toEqual({ from: '/checkout', method: 'pageload', source: 'shopify' });
    expect(Number(p.ss.get('playback-remote-active'))).toBeGreaterThan(Date.now() - 5000);
  });

  it("never sends the customer's details, the checkout token or the order number", async () => {
    const p = pixel({ session: storefront() });
    await p.emit('page_viewed', `${CHECKOUT}/information`);
    for (const step of ['checkout_started', 'checkout_contact_info_submitted', 'checkout_address_info_submitted', 'checkout_shipping_info_submitted', 'payment_info_submitted', 'checkout_completed']) {
      await p.emit(step, `${CHECKOUT}/information`, checkout);
    }
    expect(p.events()).toHaveLength(7);
    const all = JSON.stringify(p.sent);
    for (const secret of ['jane', 'Jane', 'Doe', 'High St', 'S1 1AA', '+447700', '5550001', 'c1-secret-token', 'Z2NwLWV1', 'JANE10', 'MUG-1', 'Mug']) {
      expect(all).not.toContain(secret);
    }
  });

  it('starts a session of its own when the storefront has none, and keeps it for the next page', async () => {
    const p = pixel();
    await p.emit('page_viewed', `${CHECKOUT}/information`);
    await p.emit('checkout_completed', `${CHECKOUT}/thank-you`, checkout);
    const ids = new Set(p.sent.map((s) => s.body.payload.session.id));
    expect(ids.size).toBe(1);
    const id = [...ids][0]!;
    expect(id).toMatch(/^[0-9a-f-]{36}$/);
    expect(p.ss.get('playback-session-id')).toBe(id);
    expect(p.ss.get('playback-remote-sampled')).toBe('1');
    expect(p.ls.get('playback-remote-anon')).toBe(p.sent[0]!.body.payload.session.anonymousId);
  });

  it('starts a new session after the storefront one went quiet for over 30 minutes', async () => {
    const p = pixel({ session: storefront(31) });
    await p.emit('checkout_started', `${CHECKOUT}/information`, checkout);
    expect(p.sent[0]!.body.payload.session.id).not.toBe('7d1c2b4a-0000-4000-8000-00000000abcd');
  });

  it('sends nothing for a session the storefront left out, an opted-out visitor or Global Privacy Control', async () => {
    const sampledOut = pixel({ session: { ...storefront(), 'playback-remote-sampled': '0' } });
    const optedOut = pixel({ session: storefront(), local: { 'playback-consent': 'denied' } });
    const gpc = pixel({ session: storefront(), gpc: true });
    for (const p of [sampledOut, optedOut, gpc]) {
      await p.emit('page_viewed', `${CHECKOUT}/information`);
      await p.emit('checkout_completed', `${CHECKOUT}/thank-you`, checkout);
      expect(p.sent).toHaveLength(0);
    }
    expect(optedOut.ss.get('playback-session-id')).toBe('7d1c2b4a-0000-4000-8000-00000000abcd');
  });

  it("follows the store's cookie banner", async () => {
    const p = pixel({ analytics: false });
    await p.emit('checkout_started', `${CHECKOUT}/information`, checkout);
    expect(p.sent).toHaveLength(0);
    expect(p.ss.size + p.ls.size).toBe(0); // nothing kept in the browser either
    p.consent(true);
    await p.emit('payment_info_submitted', `${CHECKOUT}/payment`, checkout);
    expect(p.events().map((e) => e.data['name'])).toEqual(['payment_info_submitted']);
    p.consent(false);
    await p.emit('checkout_completed', `${CHECKOUT}/thank-you`, checkout);
    expect(p.sent).toHaveLength(1);
  });

  it('leaves storefront pages to the theme script', async () => {
    const p = pixel({ session: storefront() });
    for (const path of ['/', '/products/checkout-bag', '/collections/checkouts', '/cart', '/account/orders/123', '/pages/thank-you']) {
      await p.emit('page_viewed', path);
    }
    expect(p.sent).toHaveLength(0);
  });

  it('names the order status and older checkout pages without their tokens', async () => {
    const p = pixel({ session: storefront() });
    await p.emit('page_viewed', '/5550001/checkouts/f00dfeed/thank_you');
    await p.emit('page_viewed', '/5550001/orders/a1b2c3d4e5');
    await p.emit('page_viewed', '/checkouts/c/abc123/information');
    expect(p.events().map((e) => e.screen)).toEqual(['/checkout/thank-you', '/order-status', '/checkout']);
  });

  it('sends each event once', async () => {
    const p = pixel({ session: storefront() });
    const e = await p.emit('checkout_completed', `${CHECKOUT}/thank-you`, checkout);
    await p.emit('checkout_completed', `${CHECKOUT}/thank-you`, { ...checkout, id: e.id });
    expect(p.sent).toHaveLength(1);
  });

  it('refuses a secret key', async () => {
    const p = pixel({ key: 'sb_secret_abc', session: storefront() });
    await p.emit('checkout_completed', `${CHECKOUT}/thank-you`, checkout);
    expect(p.sent).toHaveLength(0);
    expect(p.errors.join('\n')).toMatch(/secret Supabase key/);
  });

  it('sends a JWT anon key as the Authorization header too', async () => {
    const jwt = `eyJhbGciOiJIUzI1NiJ9.${btoa(JSON.stringify({ role: 'anon' }))}.sig`;
    const p = pixel({ key: jwt, session: storefront() });
    await p.emit('checkout_started', `${CHECKOUT}/information`, checkout);
    expect(p.sent[0]!.headers).toMatchObject({ apikey: jwt, Authorization: `Bearer ${jwt}` });
  });

  it('keeps settings with quotes or markup as plain strings', async () => {
    const odd = `a"b'c</script>\${x}`;
    const p = pixel({ appId: odd, session: storefront() });
    await p.emit('checkout_started', `${CHECKOUT}/information`, checkout);
    expect(p.sent[0]!.body.payload.appId).toBe(odd);
  });
});
