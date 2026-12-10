import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Playback } from '../../src/index';
import { readScriptConfig } from '../../src/script-tag';

type Body = { url: string; payload: { events?: { type: string; data: Record<string, unknown> }[] } };

const supabase = { url: 'https://x.supabase.co', anonKey: 'sb_publishable_abc' };
const tick = () => new Promise((r) => setTimeout(r, 0));

function stubFetch() {
  const bodies: Body[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init: RequestInit) => {
      bodies.push({ url, ...JSON.parse(String(init.body)) });
      return { ok: true, status: 200 } as Response;
    }),
  );
  const events = () => bodies.filter((b) => b.url.endsWith('recap_ingest')).flatMap((b) => b.payload.events ?? []);
  return { bodies, events };
}

type Done = (error?: unknown) => void;

/**
 * A Shopify storefront's window.Shopify. `loaded`: the theme already loaded the Customer Privacy
 * API. `failVersions`: loadFeatures reports an error for these versions.
 */
function shopifyStore({ allowed = false, loaded = false, failVersions = [] as string[] } = {}) {
  let ok = allowed;
  const customerPrivacy = { analyticsProcessingAllowed: vi.fn(() => ok) };
  const Shopify: { customerPrivacy?: typeof customerPrivacy; loadFeatures: ReturnType<typeof vi.fn> } = {
    loadFeatures: vi.fn((features: Array<{ name: string; version: string }>, done: Done) => {
      setTimeout(() => {
        if (failVersions.includes(features[0]!.version)) return done(new Error('no such version'));
        Shopify.customerPrivacy = customerPrivacy;
        done();
      }, 0);
    }),
  };
  if (loaded) Shopify.customerPrivacy = customerPrivacy;
  (window as unknown as { Shopify?: unknown }).Shopify = Shopify;
  return {
    Shopify,
    /** The visitor makes or changes their choice in the store's banner. */
    choose(v: boolean) {
      ok = v;
      document.dispatchEvent(new CustomEvent('visitorConsentCollected', { detail: { analyticsAllowed: v } }));
    },
  };
}

const stored = () => ({
  session: sessionStorage.getItem('playback-session-id'),
  start: sessionStorage.getItem('playback-remote-start'),
  anon: localStorage.getItem('playback-remote-anon'),
});

describe('shopifyConsent', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    document.body.innerHTML = '<button id="b">Go</button>';
  });

  afterEach(() => {
    Playback.destroy();
    vi.unstubAllGlobals();
    delete (window as unknown as { Shopify?: unknown }).Shopify;
  });

  it("loads Shopify's Customer Privacy API and keeps nothing until it answers", async () => {
    const { bodies, events } = stubFetch();
    const store = shopifyStore({ allowed: true });
    Playback.init({ appId: 'shop', supabase, shopifyConsent: true });

    expect(store.Shopify.loadFeatures).toHaveBeenCalledWith([{ name: 'consent-tracking-api', version: '1.0' }], expect.any(Function));
    expect(Playback.status().reason).toBe('consent-needed');
    Playback.track('too_early');
    expect(Playback.getSessionId()).toBeTruthy();
    expect(stored()).toEqual({ session: null, start: null, anon: null });
    expect(bodies).toHaveLength(0);

    await tick(); // the API loads: this visitor is in a region where no consent is needed
    expect(Playback.status().reason).toBe('running');
    await Playback.flush();
    expect(events().map((e) => e.type)).toEqual(['screen']);
    expect(stored().anon).not.toBeNull();
  });

  it('starts at once when the theme has loaded the API already', async () => {
    const { events } = stubFetch();
    const store = shopifyStore({ allowed: true, loaded: true });
    Playback.init({ appId: 'shop', supabase, shopifyConsent: true });
    expect(store.Shopify.loadFeatures).not.toHaveBeenCalled();
    expect(Playback.isRecording()).toBe(true);
    await Playback.flush();
    expect(events().map((e) => e.type)).toEqual(['screen']);
  });

  it('waits for the visitor to accept in the banner, then starts on the page they are on', async () => {
    const { bodies, events } = stubFetch();
    const store = shopifyStore({ allowed: false, loaded: true });
    Playback.init({ appId: 'shop', supabase, shopifyConsent: true });
    (document.getElementById('b') as HTMLElement).click();
    Playback.track('before_choice');
    await Playback.flush();
    expect(Playback.status().reason).toBe('consent-needed');
    expect(bodies).toHaveLength(0);
    expect(stored()).toEqual({ session: null, start: null, anon: null });

    store.choose(true);
    expect(Playback.isRecording()).toBe(true);
    Playback.track('added_to_cart');
    await Playback.flush();
    await tick();
    await Playback.flush();
    expect(events().map((e) => e.type)).toEqual(['screen', 'custom']);
    expect(events()[1]!.data['name']).toBe('added_to_cart');
    // Shopify keeps the choice: Playback doesn't save one of its own.
    expect(localStorage.getItem('playback-consent')).toBeNull();
  });

  it('stops and deletes what is waiting when the visitor withdraws consent', async () => {
    const { events } = stubFetch();
    const store = shopifyStore({ allowed: true, loaded: true });
    Playback.init({ appId: 'shop', supabase, shopifyConsent: true });
    await Playback.flush();
    const sent = events().length;
    expect(stored().anon).not.toBeNull();

    Playback.track('queued_before_withdrawing');
    store.choose(false);
    Playback.track('after_withdrawing');
    await Playback.flush();
    await tick();

    expect(events().length).toBe(sent);
    expect(Playback.isRecording()).toBe(false);
    expect(stored()).toEqual({ session: null, start: null, anon: null });
    expect(localStorage.getItem('playback-consent')).toBeNull();
  });

  it('deletes what an earlier page kept when the store says no on this one', () => {
    stubFetch();
    sessionStorage.setItem('playback-session-id', '9b2f3c1e-0000-4000-8000-000000000001');
    sessionStorage.setItem('playback-remote-start', String(Date.now()));
    localStorage.setItem('playback-remote-anon', 'a-visitor');
    shopifyStore({ allowed: false, loaded: true });
    Playback.init({ appId: 'shop', supabase, shopifyConsent: true });
    expect(stored()).toEqual({ session: null, start: null, anon: null });
  });

  it('a Playback.optOut() still holds when the store allows analytics', async () => {
    Playback.optOut();
    const { bodies } = stubFetch();
    shopifyStore({ allowed: true, loaded: true });
    Playback.init({ appId: 'shop', supabase, shopifyConsent: true });
    await Playback.flush();
    expect(Playback.status().reason).toBe('opted-out');
    expect(bodies).toHaveLength(0);
  });

  it('tries the earlier API version if the current one fails to load', async () => {
    stubFetch();
    const store = shopifyStore({ allowed: true, failVersions: ['1.0'] });
    Playback.init({ appId: 'shop', supabase, shopifyConsent: true });
    await tick();
    await tick();
    expect(store.Shopify.loadFeatures.mock.calls.map((c) => (c[0] as Array<{ version: string }>)[0]!.version)).toEqual(['1.0', '0.1']);
    expect(Playback.isRecording()).toBe(true);
  });

  it('waits, and says why, on a page without Shopify', async () => {
    const { bodies } = stubFetch();
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    Playback.init({ appId: 'shop', supabase, shopifyConsent: true, debug: true });
    await Playback.flush();
    expect(Playback.status().reason).toBe('consent-needed');
    expect(bodies).toHaveLength(0);
    expect(log.mock.calls.map((c) => String(c[0])).join('\n')).toMatch(/no Shopify Customer Privacy API/);
    log.mockRestore();
  });

  it('is off by default: a store page without the setting is recorded as before', async () => {
    const { events } = stubFetch();
    shopifyStore({ allowed: false, loaded: true });
    Playback.init({ appId: 'shop', supabase });
    await Playback.flush();
    expect(Playback.isRecording()).toBe(true);
    expect(events().map((e) => e.type)).toEqual(['screen']);
  });

  it('is read from data-shopify-consent on the script tag', () => {
    const el = document.createElement('script');
    el.src = '/playback.min.js';
    el.dataset['shopifyConsent'] = 'true';
    expect(readScriptConfig(el).shopifyConsent).toBe(true);
    el.dataset['shopifyConsent'] = 'false';
    expect(readScriptConfig(el).shopifyConsent).toBeUndefined();
  });
});
