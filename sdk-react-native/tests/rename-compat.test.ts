// rename:keep-file
// After a rename, what an app saved under the old name carries over, above all an opt-out. The SDK
// runs here as if renamed to "Dummy", with Recap as the earlier name (src/brand.ts mocked), so the
// compatibility layer is tested before any real rename and stays tested after it. Imports use the
// package's public entry, where the old export names stay as aliases. scripts/rename.mjs leaves
// this file as it is.
import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

vi.mock('../src/brand', () => ({
  BRAND: { name: 'Dummy', slug: 'dummy' },
  LEGACY: { slugs: ['recap'] },
}));

// The public entry also loads the React bindings; React Native itself can't load in Node.
vi.mock('react-native', () => ({
  AppState: {},
  Dimensions: { get: () => ({ width: 400, height: 800 }) },
  Keyboard: {},
  Modal: () => null,
  PixelRatio: { get: () => 2 },
  Platform: { OS: 'ios', Version: '17' },
  View: () => null,
}));

import { RecapCore } from '../src';
import type { IngestBatch, StorageAdapter, Transport } from '../src';

function memoryStorage(): StorageAdapter & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: async (k) => data.get(k) ?? null,
    setItem: async (k, v) => void data.set(k, v),
    removeItem: async (k) => void data.delete(k),
  };
}

function fakeTransport(): Transport & { batches: IngestBatch[] } {
  const t = { batches: [] as IngestBatch[], send: async (b: IngestBatch) => void t.batches.push(b) };
  return t;
}

const deps = { now: () => 1_700_000_000_000, random: () => 0.42, setInterval: () => null, clearInterval: () => undefined };
const device = { platform: 'ios' as const, screenWidth: 400, screenHeight: 800 };

describe('an opt-out saved under the old name', () => {
  it('is honoured: nothing is recorded or sent', async () => {
    const storage = memoryStorage();
    storage.data.set('recap:consent', 'denied');
    const transport = fakeTransport();
    const r = new RecapCore(deps);
    await r.init({ appId: 'test', transport, storage }, device);
    r.screen('Home');
    await r.flush();
    expect(r.isRecording()).toBe(false);
    expect(transport.batches).toHaveLength(0);
  });

  it('wins over "granted" under the new name', async () => {
    const storage = memoryStorage();
    storage.data.set('recap:consent', 'denied');
    storage.data.set('dummy:consent', 'granted');
    const r = new RecapCore(deps);
    await r.init({ appId: 'test', transport: fakeTransport(), storage }, device);
    expect(r.isRecording()).toBe(false);
  });

  it('also drops the unsent queue saved under the old name', async () => {
    const storage = memoryStorage();
    storage.data.set('recap:consent', 'denied');
    storage.data.set('recap:queue', JSON.stringify({ queue: [], sessions: [] }));
    const r = new RecapCore(deps);
    await r.init({ appId: 'test', transport: fakeTransport(), storage }, device);
    expect(storage.data.has('recap:queue')).toBe(false);
    expect(storage.data.has('dummy:queue')).toBe(false);
  });
});

describe('optOut() and optIn() after the rename', () => {
  it('save the choice under both names and forget the install id under both', async () => {
    const storage = memoryStorage();
    storage.data.set('recap:install', 'old-install');
    const r = new RecapCore(deps);
    await r.init({ appId: 'test', transport: fakeTransport(), storage }, device);
    await r.optOut();
    expect(storage.data.get('dummy:consent')).toBe('denied');
    expect(storage.data.get('recap:consent')).toBe('denied');
    expect(storage.data.has('recap:install')).toBe(false);
    expect(storage.data.has('dummy:install')).toBe(false);
    await r.optIn();
    expect(storage.data.get('dummy:consent')).toBe('granted');
    expect(storage.data.get('recap:consent')).toBe('granted');
  });
});

describe('what the app saved under the old name carries over', () => {
  it('the install id, the screens already pictured and the unsent queue', async () => {
    const storage = memoryStorage();
    storage.data.set('recap:install', 'old-install');
    storage.data.set('recap:shots', JSON.stringify(['Home|1.0.0']));
    const session = { id: 'old-session', startedAt: '2023-11-14T22:13:20.000Z', userId: null, anonymousId: 'old-install', device };
    const queued = { type: 'custom', t: 0, at: session.startedAt, screen: 'Home', data: { name: 'from_before' }, sessionId: 'old-session' };
    storage.data.set('recap:queue', JSON.stringify({ queue: [queued], sessions: [session] }));
    const transport = fakeTransport();
    const r = new RecapCore(deps);
    await r.init({ appId: 'test', transport, storage }, device);
    expect(r.getAnonymousId()).toBe('old-install');
    expect(storage.data.get('dummy:install')).toBe('old-install');
    expect(storage.data.get('dummy:shots')).toBe(JSON.stringify(['Home|1.0.0']));
    // The queue moves to the new name and is sent.
    expect(storage.data.has('recap:queue')).toBe(false);
    await r.flush();
    const sent = transport.batches.flatMap((b) => b.events.map((e) => e.data['name']));
    expect(sent).toContain('from_before');
  });
});

describe('the real names (src/brand.ts)', () => {
  it('agree with the web script, and list Recap as an earlier name once renamed', async () => {
    const real = await vi.importActual<typeof import('../src/brand')>('../src/brand');
    const web = readFileSync(join(__dirname, '..', '..', 'src', 'brand.ts'), 'utf8');
    expect(web).toContain(`name: '${real.BRAND.name}'`);
    expect(web).toContain(`slug: '${real.BRAND.slug}'`);
    if (real.BRAND.slug !== 'recap') expect(real.LEGACY.slugs).toContain('recap');
  });
});
