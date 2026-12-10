// rename:keep-file
// After a rename, everything set up under the old name keeps working. This file runs the web
// script as if it had been renamed to "Dummy", with Recap as the earlier name (src/brand.ts mocked),
// so the compatibility layer is tested before any real rename and stays tested after it.
// scripts/rename.mjs leaves this file as it is.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/brand.js', () => ({
  BRAND: { name: 'Dummy', global: 'Dummy', slug: 'dummy', package: 'dummy-kit', homeUrl: 'https://example.com/dummy' },
  LEGACY: { globals: ['Recap'], slugs: ['recap'], packages: ['recap-ux'] },
}));

import { Recap } from '../src/index';
import { autoInit, rrwebNextTo } from '../src/script-tag';
import { readTabSwitch } from '../src/gate';
import { EXCLUDE_SELECTOR, MASK_SELECTOR, isExcluded, isMasked } from '../src/privacy/sanitize';
import { readConsent, readKey, removeKey } from '../src/storage/keys';
import { LOG } from '../src/names';

type Body = { url: string; payload: { session: { id: string; anonymousId: string }; events?: { type: string }[] } };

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
  const ingests = () => bodies.filter((b) => b.url.endsWith('recap_ingest'));
  return { bodies, ingests };
}

async function settle(): Promise<void> {
  await Recap.flush();
  await tick();
  await Recap.flush();
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  document.head.innerHTML = '';
  document.body.innerHTML = '<button id="b">Go</button>';
  history.replaceState(null, '', '/');
});

afterEach(() => {
  Recap.destroy();
  vi.unstubAllGlobals();
});

describe('an opt-out saved under the old name', () => {
  it('is honoured: nothing is recorded or sent', async () => {
    localStorage.setItem('recap-consent', 'denied');
    const { bodies } = stubFetch();
    Recap.init({ appId: 'site', supabase, panel: false });
    (document.getElementById('b') as HTMLElement).click();
    Recap.track('signed_up');
    await settle();
    expect(Recap.status().reason).toBe('opted-out');
    expect(Recap.isRecording()).toBe(false);
    expect(bodies).toHaveLength(0);
  });

  it('wins over a later "granted" under the new name', () => {
    localStorage.setItem('recap-consent', 'denied');
    localStorage.setItem('dummy-consent', 'granted');
    expect(readConsent()).toBe('denied');
    Recap.init({ appId: 'site', supabase, panel: false });
    expect(Recap.status().reason).toBe('opted-out');
  });

  it('made in another tab under the old name stops this one', async () => {
    const { ingests } = stubFetch();
    Recap.init({ appId: 'site', supabase, panel: false });
    await settle();
    expect(Recap.isRecording()).toBe(true);
    const before = ingests().length;

    localStorage.setItem('recap-consent', 'denied');
    window.dispatchEvent(new StorageEvent('storage', { key: 'recap-consent', newValue: 'denied' }));
    expect(Recap.isRecording()).toBe(false);
    Recap.track('after_opt_out');
    await settle();
    expect(ingests().length).toBe(before);
  });
});

describe('optOut() and optIn() after the rename', () => {
  it('save the choice under the new and the old name, so older code on the page still sees it', () => {
    Recap.init({ appId: 'site', supabase, panel: false });
    Recap.optOut();
    expect(localStorage.getItem('dummy-consent')).toBe('denied');
    expect(localStorage.getItem('recap-consent')).toBe('denied');
    Recap.optIn();
    expect(localStorage.getItem('dummy-consent')).toBe('granted');
    expect(localStorage.getItem('recap-consent')).toBe('granted');
  });

  it("optOut() forgets the browser's random id under the old name too", async () => {
    localStorage.setItem('recap-remote-anon', 'old-anon');
    stubFetch();
    Recap.init({ appId: 'site', supabase, panel: false });
    await settle();
    Recap.optOut();
    expect(localStorage.getItem('recap-remote-anon')).toBeNull();
    expect(localStorage.getItem('dummy-remote-anon')).toBeNull();
  });
});

describe('what the browser kept under the old name carries over', () => {
  it("the browser's random id and this tab's session id", async () => {
    localStorage.setItem('recap-remote-anon', 'old-anon');
    sessionStorage.setItem('recap-session-id', 'old-session');
    const { ingests } = stubFetch();
    Recap.init({ appId: 'site', supabase, panel: false });
    await settle();
    const sent = ingests();
    expect(sent.length).toBeGreaterThan(0);
    expect(sent[0]!.payload.session.anonymousId).toBe('old-anon');
    expect(sent[0]!.payload.session.id).toBe('old-session');
    // Copied to the new names, so they outlive the old ones.
    expect(localStorage.getItem('dummy-remote-anon')).toBe('old-anon');
    expect(sessionStorage.getItem('dummy-session-id')).toBe('old-session');
  });

  it('reads a key under the new name first, then the old one, and removes both', () => {
    sessionStorage.setItem('recap-remote-start', '1');
    expect(readKey('session', 'remote-start')).toBe('1');
    sessionStorage.setItem('dummy-remote-start', '2');
    expect(readKey('session', 'remote-start')).toBe('2');
    removeKey('session', 'remote-start');
    expect(sessionStorage.getItem('dummy-remote-start')).toBeNull();
    expect(sessionStorage.getItem('recap-remote-start')).toBeNull();
  });
});

describe('the old markers', () => {
  it('data-recap-private and class="recap-private" still keep taps and recordings out', () => {
    document.body.innerHTML = `
      <div data-recap-private><button id="a">A</button></div>
      <div class="recap-private"><button id="b">B</button></div>
      <div data-dummy-private><button id="c">C</button></div>
      <button id="d">D</button>`;
    for (const id of ['a', 'b', 'c']) expect(isExcluded(document.getElementById(id)!)).toBe(true);
    expect(isExcluded(document.getElementById('d')!)).toBe(false);
    expect(EXCLUDE_SELECTOR).toContain('[data-recap-private]');
    expect(EXCLUDE_SELECTOR).toContain('[data-dummy-private]');
  });

  it('data-recap-mask still masks text', () => {
    document.body.innerHTML = '<p data-recap-mask><span id="a">Jane</span></p><p class="dummy-mask"><span id="b">Jo</span></p>';
    expect(isMasked(document.getElementById('a')!)).toBe(true);
    expect(isMasked(document.getElementById('b')!)).toBe(true);
    expect(MASK_SELECTOR).toContain('[data-recap-mask]');
  });

  it('a tap inside the old marker is not sent', async () => {
    document.body.innerHTML = '<div data-recap-private><button id="secret">Card</button></div><button id="open">Open</button>';
    const { ingests } = stubFetch();
    Recap.init({ appId: 'site', supabase, panel: false });
    (document.getElementById('secret') as HTMLElement).click();
    (document.getElementById('open') as HTMLElement).click();
    await settle();
    const taps = ingests().flatMap((b) => b.payload.events ?? []).filter((e) => e.type === 'tap');
    expect(taps).toHaveLength(1);
  });
});

describe('the old script tag', () => {
  function addTag(attrs: Record<string, string>): HTMLScriptElement {
    const s = document.createElement('script');
    for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v);
    document.head.append(s);
    return s;
  }

  it('is found by its data-recap attribute and its settings are used', async () => {
    addTag({ 'data-recap': '', 'data-app-id': 'tagged-old', 'data-supabase-url': supabase.url, 'data-supabase-key': supabase.anonKey });
    const { ingests } = stubFetch();
    autoInit(document);
    await settle();
    expect(ingests()[0]).toMatchObject({ payload: { appId: 'tagged-old' } });
  });

  it('is found by its old file name (recap.min.js) and package name (recap-ux)', async () => {
    addTag({ src: 'https://www.google.com/recaptcha/api.js' });
    addTag({ src: '/vendor/recap.min.js', 'data-app-id': 'old-file', 'data-supabase-url': supabase.url, 'data-supabase-key': supabase.anonKey });
    const { ingests } = stubFetch();
    autoInit(document);
    await settle();
    expect(ingests()[0]).toMatchObject({ payload: { appId: 'old-file' } });
    expect(rrwebNextTo(addTag({ src: 'https://unpkg.com/recap-ux@1.3.0' }))).toBe('https://unpkg.com/recap-ux@1.3.0/dist/dummy-rrweb.min.js');
    // A copy kept under the old file name finds the recorder under the old name next to it.
    expect(rrwebNextTo(addTag({ src: '/vendor/recap.min.js' }))).toBe(`${location.origin}/vendor/recap-rrweb.min.js`);
    expect(rrwebNextTo(addTag({ src: '/vendor/my-bundle.js' }))).toBe(`${location.origin}/vendor/dummy-rrweb.min.js`);
  });

  it('the new attribute and file name work too', async () => {
    addTag({ src: '/dist/dummy.min.js', 'data-app-id': 'new-file', 'data-supabase-url': supabase.url, 'data-supabase-key': supabase.anonKey });
    const { ingests } = stubFetch();
    autoInit(document);
    await settle();
    expect(ingests()[0]).toMatchObject({ payload: { appId: 'new-file' } });
  });
});

describe('the old test switch', () => {
  it('?recap=on still works, and the new name wins when both are given', () => {
    expect(readTabSwitch('?recap=on')).toBe('on');
    expect(readTabSwitch('?dummy=off&recap=on')).toBe('off');
    expect(readTabSwitch('?recaptcha=on')).toBe('off'); // not the switch: the tab keeps its last one
    expect(readTabSwitch('?recap=auto')).toBeNull();
  });

  it('a switch saved in this tab under the old name is still read', () => {
    sessionStorage.setItem('recap-switch', 'record');
    expect(readTabSwitch('')).toBe('record');
  });
});

describe('the old global', () => {
  it('window.Recap is the same API as window.Dummy, and Dummy.Recap still works', async () => {
    const { default: api } = await import('../src/browser');
    const w = window as unknown as Record<string, unknown>;
    expect(w['Recap']).toBe(api);
    const named = api as unknown as Record<string, unknown>;
    expect(named['Recap']).toBe(Recap);
    expect(named['Dummy']).toBe(Recap);
    expect(api.status).toBe(Recap.status);
  });
});

describe('the new name is shown', () => {
  it('in console messages', () => {
    expect(LOG).toBe('[Dummy]');
  });
});

describe('the real names (src/brand.ts)', () => {
  it('list Recap as an earlier name once the product is renamed', async () => {
    const real = await vi.importActual<typeof import('../src/brand.js')>('../src/brand.js');
    if (real.BRAND.slug === 'recap') {
      expect(real.BRAND).toMatchObject({ name: 'Recap', global: 'Recap', package: 'recap-ux' });
      return;
    }
    expect(real.LEGACY.slugs).toContain('recap');
    expect(real.LEGACY.globals).toContain('Recap');
    expect(real.LEGACY.packages).toContain('recap-ux');
    expect(real.BRAND.homeUrl).not.toMatch(/recap-ux\.com/);
  });
});
