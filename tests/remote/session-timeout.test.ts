// A dashboard session ends after a pause, so a tab left open doesn't make one session of a whole day.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Playback } from '../../src/index';
import { readScriptConfig } from '../../src/script-tag';
import { RemoteSink } from '../../src/remote/remote';
import type { AnyEvent } from '../../src/types';

interface Sent {
  url: string;
  payload: {
    session: { id: string; startedAt: string };
    events: { type: string; at: string; screen: string | null }[];
    /** recap_dom chunks */
    sessionId?: string;
  };
}

describe('sessions end after 30 minutes without activity', () => {
  let bodies: Sent[];
  /** The network is down: every upload fails. */
  let failing: boolean;
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    document.body.innerHTML = '<button id="b" aria-label="Go">Go</button>';
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-11-29T08:00:00Z'));
    bodies = [];
    failing = false;
    fetchMock = vi.fn(async (url: string, init: RequestInit) => {
      if (failing) throw new TypeError('Failed to fetch');
      bodies.push({ url, ...JSON.parse(String(init.body)) });
      return { ok: true, status: 200 } as Response;
    });
    vi.stubGlobal('fetch', fetchMock);
    Playback.destroy(); // undo the auto-start from importing the module
  });

  afterEach(() => {
    Playback.destroy();
    setVisibility('visible');
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  const start = (extra: Record<string, unknown> = {}) =>
    Playback.init({ appId: 'site', supabase: { url: 'https://x.supabase.co', anonKey: 'sb_publishable_abc' }, touchTrigger: false, ...extra });
  const tap = () => (document.getElementById('b') as HTMLElement).click();
  const later = (minutes: number) => vi.setSystemTime(Date.now() + minutes * 60_000);
  const events = () =>
    bodies
      .filter((b) => b.url.endsWith('/rpc/recap_ingest'))
      .flatMap((b) => b.payload.events.map((e) => ({ session: b.payload.session.id, startedAt: b.payload.session.startedAt, ...e })));
  const sessions = () => [...new Set(events().map((e) => e.session))];
  /** The upload timers run too, from 08:00 (they only run when the test moves them on). */
  const withTimers = () => {
    vi.useRealTimers();
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
    vi.setSystemTime(new Date('2026-11-29T08:00:00Z'));
  };
  /** A session stored, then a tap that waits while the network is down, then a tap after the pause. */
  async function endWhileOffline(extra: Record<string, unknown> = {}): Promise<{ first: string; second: string }> {
    start(extra);
    await Playback.flush();
    const first = Playback.getSessionId();
    failing = true;
    tap();
    later(31);
    tap();
    await Playback.flush();
    return { first, second: Playback.getSessionId() };
  }
  function setVisibility(state: 'visible' | 'hidden'): void {
    Object.defineProperty(document, 'visibilityState', { value: state, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  }

  it('keeps one session while the visitor keeps going', async () => {
    start();
    tap();
    later(20);
    tap();
    later(20);
    tap();
    await Playback.flush();
    expect(sessions()).toHaveLength(1);
    expect(events().filter((e) => e.type === 'tap')).toHaveLength(3);
  });

  it('starts a new session, on the same page, with the first tap after the pause', async () => {
    start();
    tap();
    await Playback.flush();
    const first = Playback.getSessionId();
    later(31);
    tap();
    await Playback.flush();

    expect(sessions()).toHaveLength(2);
    expect(Playback.getSessionId()).not.toBe(first);
    const second = events().filter((e) => e.session !== first);
    expect(second.map((e) => e.type)).toEqual(['screen', 'tap']);
    expect(second[0]!.screen).toBe(events()[0]!.screen);
    expect(Date.parse(second[0]!.startedAt)).toBe(Date.parse('2026-11-29T08:31:00Z'));
  });

  it("doesn't stretch a quiet session when the tab is switched or closed", async () => {
    start();
    tap();
    later(10);
    setVisibility('hidden');
    setVisibility('visible');
    await Playback.flush();
    const before = events().filter((e) => e.type === 'app_state');
    expect(before).toHaveLength(2); // while the session is live, tab switches are kept

    later(240);
    setVisibility('hidden');
    setVisibility('visible');
    window.dispatchEvent(new Event('pagehide'));
    await Playback.flush();
    expect(events().filter((e) => e.type === 'app_state')).toHaveLength(2);
    const last = Math.max(...events().map((e) => Date.parse(e.at)));
    expect(last).toBeLessThanOrEqual(Date.parse('2026-11-29T08:10:00Z'));
  });

  it('starts a new session when a page loads after the pause', async () => {
    start();
    await Playback.flush();
    const first = Playback.getSessionId();
    Playback.destroy(); // the page is reloaded: what this tab keeps in sessionStorage stays

    later(5);
    start();
    expect(Playback.getSessionId()).toBe(first);
    Playback.destroy();

    later(40);
    start();
    await Playback.flush();
    expect(Playback.getSessionId()).not.toBe(first);
    expect(sessions()).toHaveLength(2);
  });

  it('starts a new session with a custom event after the pause', async () => {
    start();
    await Playback.flush();
    const first = Playback.getSessionId();
    later(31);
    Playback.track('workout_finished');
    await Playback.flush();
    const second = events().filter((e) => e.session !== first);
    expect(second.map((e) => e.type)).toEqual(['screen', 'custom']);
  });

  it('can wait longer, for pages people watch without touching', async () => {
    start({ sessionTimeoutMs: 90 * 60_000 });
    tap();
    later(60);
    tap();
    await Playback.flush();
    expect(sessions()).toHaveLength(1);
    later(91);
    tap();
    await Playback.flush();
    expect(sessions()).toHaveLength(2);
  });

  it('records the new session from a fresh snapshot', async () => {
    const stops: ReturnType<typeof vi.fn>[] = [];
    const record = vi.fn(() => {
      const stop = vi.fn();
      stops.push(stop);
      return stop;
    });
    start({ recordings: { record } });
    tap();
    await Playback.flush();
    expect(record).toHaveBeenCalledTimes(1);
    later(31);
    tap();
    await Playback.flush();
    expect(record).toHaveBeenCalledTimes(2);
    expect(stops[0]).toHaveBeenCalled();
    expect(stops[1]).not.toHaveBeenCalled();
  });

  it("keeps sending the ended session's events if the network was down as it ended", async () => {
    withTimers();
    const { first } = await endWhileOffline();
    expect(events().some((e) => e.session === first && e.type === 'tap')).toBe(false);

    failing = false;
    await vi.advanceTimersByTimeAsync(5_000);
    expect(events().filter((e) => e.session === first).map((e) => e.type)).toEqual(['screen', 'tap']);
    expect(Date.parse(events().find((e) => e.session === first && e.type === 'tap')!.at)).toBe(
      Date.parse('2026-11-29T08:00:00Z'),
    );

    // Everything sent: it stops trying.
    const calls = fetchMock.mock.calls.length;
    await vi.advanceTimersByTimeAsync(60_000);
    expect(fetchMock.mock.calls.length).toBe(calls);
  });

  it("keeps sending the ended session's recording too", async () => {
    withTimers();
    let emit: ((e: unknown) => void) | null = null;
    const record = vi.fn((opts: { emit: (e: unknown) => void }) => {
      emit = opts.emit;
      return vi.fn();
    });
    start({ recordings: { record } });
    await Playback.flush();
    const first = Playback.getSessionId();
    failing = true;
    emit!({ type: 2, timestamp: Date.now(), data: { node: {} } });
    later(31);
    tap();
    await Playback.flush();

    failing = false;
    await vi.advanceTimersByTimeAsync(5_000);
    const chunks = bodies.filter((b) => b.url.endsWith('/rpc/recap_dom') && b.payload.sessionId === first);
    expect(chunks).toHaveLength(1);
  });

  it("deletes what an ended session still holds when the visitor opts out", async () => {
    withTimers();
    const { first } = await endWhileOffline();
    Playback.optOut();
    failing = false;
    const sent = bodies.length;
    await vi.advanceTimersByTimeAsync(60_000);
    await Playback.flush();
    expect(bodies.length).toBe(sent);
    expect(events().some((e) => e.session === first && e.type === 'tap')).toBe(false);
  });

  it("leaves the tab's storage to the new session while the ended one is still sending", async () => {
    withTimers();
    failing = true; // its first upload fails too, so it's stored only after it ended
    const sink = new RemoteSink({ appId: 'site', supabase: { url: 'https://x.supabase.co', anonKey: 'sb_publishable_abc' } });
    sink.start();
    sink.handle({ type: 'navigation', to: '/', method: 'load' } as AnyEvent);
    await sink.flush();
    later(31);
    sink.retire();
    // The new session's sink writes these as it starts.
    sessionStorage.setItem('playback-remote-active', 'new');
    sessionStorage.setItem('playback-remote-uploaded', 'new');

    setVisibility('hidden');
    window.dispatchEvent(new Event('pagehide'));
    failing = false;
    await vi.advanceTimersByTimeAsync(5_000);
    expect(events().filter((e) => e.session === sink.getSessionId()).map((e) => e.type)).toEqual(['screen']);
    expect(sessionStorage.getItem('playback-remote-active')).toBe('new');
    expect(sessionStorage.getItem('playback-remote-uploaded')).toBe('new');
    expect(sink.draining()).toBe(false);
  });

  it('reads the timeout from the script tag, in minutes', () => {
    const el = document.createElement('script');
    el.dataset['sessionTimeoutMinutes'] = '90';
    expect(readScriptConfig(el).sessionTimeoutMs).toBe(90 * 60_000);
    el.dataset['sessionTimeoutMinutes'] = 'soon';
    expect(readScriptConfig(el).sessionTimeoutMs).toBeUndefined();
  });
});
