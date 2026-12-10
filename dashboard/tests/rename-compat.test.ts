// rename:keep-file
// The dashboard after a rename: the Shopify pixel it generates follows a storefront script from
// before or after the rename, an opt-out under either name stops it, the script tag it hands out
// carries the new marker, and its own saved settings carry over. Runs as if the product were renamed
// to "Dummy", with Recap as the earlier name (the web script's src/brand.ts mocked). scripts/rename.mjs
// leaves this file as it is.
import { describe, expect, it, vi } from 'vitest';

// The dashboard's router reads the address when util.ts loads; these tests run in Node.
vi.hoisted(() => {
  (globalThis as unknown as { window: unknown }).window = { location: { hash: '' } };
});

vi.mock('../../src/brand', () => ({
  BRAND: { name: 'Dummy', global: 'Dummy', slug: 'dummy', package: 'dummy-kit', homeUrl: 'https://example.com/dummy' },
  LEGACY: { globals: ['Recap'], slugs: ['recap'], packages: ['recap-ux'] },
}));

import { shopifyPixel } from '../src/lib/shopify-pixel';
import { scriptTag } from '../src/lib/install';
import { readPref, writePref } from '../src/lib/util';

const settle = async () => {
  for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 0));
};

/** The pixel's code run as Shopify's sandbox runs it, with promise-based storage and fetch stubbed. */
function pixel(session: Record<string, string>, local: Record<string, string>) {
  const code = shopifyPixel({ appId: 'shop', url: 'https://abcd.supabase.co', key: 'sb_publishable_abc' });
  const handlers = new Map<string, Array<(e: unknown) => void>>();
  const analytics = { subscribe: (name: string, fn: (e: unknown) => void) => void handlers.set(name, [...(handlers.get(name) ?? []), fn]) };
  const ss = new Map(Object.entries(session));
  const ls = new Map(Object.entries(local));
  const store = (m: Map<string, string>) => ({
    getItem: async (k: string) => (m.has(k) ? m.get(k)! : null),
    setItem: async (k: string, v: string) => void m.set(k, String(v)),
    removeItem: async (k: string) => void m.delete(k),
  });
  const sent: Array<{ payload: { session: { id: string; anonymousId: string } } }> = [];
  const fetchFn = async (_url: string, req: RequestInit) => {
    sent.push(JSON.parse(String(req.body)));
    return { ok: true, status: 200 };
  };
  const init = { context: { window: {} }, customerPrivacy: { analyticsProcessingAllowed: true } };
  const api = { customerPrivacy: { subscribe: () => undefined } };
  const quiet = { log: () => {}, error: () => {} };
  new Function('analytics', 'browser', 'init', 'api', 'fetch', 'navigator', 'crypto', 'console', code)(
    analytics, { sessionStorage: store(ss), localStorage: store(ls) }, init, api, fetchFn, { userAgent: '', language: 'en' }, globalThis.crypto, quiet,
  );
  return {
    sent,
    ss,
    ls,
    async checkout() {
      const event = { id: 'e1', name: 'page_viewed', timestamp: new Date().toISOString(), context: { document: { location: { pathname: '/checkouts/cn/abc/information' } } } };
      for (const h of handlers.get('page_viewed') ?? []) h(event);
      await settle();
    },
  };
}

const startedMinutesAgo = (prefix: string) => ({
  [`${prefix}-session-id`]: `${prefix}-session`,
  [`${prefix}-remote-start`]: String(Date.now() - 10 * 60000),
  [`${prefix}-remote-active`]: String(Date.now() - 60000),
  [`${prefix}-remote-sampled`]: '1',
});

describe('the Shopify pixel after a rename', () => {
  it('sends nothing after an opt-out saved under the old name', async () => {
    const p = pixel(startedMinutesAgo('recap'), { 'recap-consent': 'denied', 'dummy-consent': 'granted' });
    await p.checkout();
    expect(p.sent).toHaveLength(0);
  });

  it('sends nothing after an opt-out saved under the new name', async () => {
    const p = pixel(startedMinutesAgo('dummy'), { 'dummy-consent': 'denied' });
    await p.checkout();
    expect(p.sent).toHaveLength(0);
  });

  it('continues a session a storefront script from before the rename started', async () => {
    const p = pixel(startedMinutesAgo('recap'), { 'recap-remote-anon': 'visitor-old' });
    await p.checkout();
    expect(p.sent[0]!.payload.session).toMatchObject({ id: 'recap-session', anonymousId: 'visitor-old' });
  });

  it('continues a session the renamed storefront script started', async () => {
    const p = pixel({ ...startedMinutesAgo('recap'), ...startedMinutesAgo('dummy') }, { 'dummy-remote-anon': 'visitor-new' });
    await p.checkout();
    expect(p.sent[0]!.payload.session).toMatchObject({ id: 'dummy-session', anonymousId: 'visitor-new' });
  });

  it('starts a session under both names, so either storefront script continues it', async () => {
    const p = pixel({}, {});
    await p.checkout();
    expect(p.sent).toHaveLength(1);
    expect(p.ss.get('dummy-session-id')).toBe(p.ss.get('recap-session-id'));
    expect(p.ls.get('dummy-remote-anon')).toBe(p.ls.get('recap-remote-anon'));
  });
});

describe('the Install page after a rename', () => {
  it('hands out a script tag with the new marker attribute', () => {
    const tag = scriptTag(
      { appId: 'shop', site: 'example.com', subdomains: false, skip: '', record: false, canvas: false, consent: false },
      'https://abcd.supabase.co',
      'sb_publishable_abc',
    );
    expect(tag).toMatch(/^<script defer data-dummy\n/);
  });
});

describe("the dashboard's own settings", () => {
  it('saved under the old name are still read, and saved under the new one', () => {
    const data = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
    });
    data.set('recap:range', '30');
    expect(readPref('range', '7')).toBe('30');
    writePref('range', '90');
    expect(data.get('dummy:range')).toBe('90');
    expect(readPref('range', '7')).toBe('90');
    vi.unstubAllGlobals();
  });
});
