// A dashboard session ends after a pause, so a tab left open doesn't make one session of a whole day.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Recap } from '../../src/index';
import { readScriptConfig } from '../../src/script-tag';

interface Sent {
  url: string;
  payload: { session: { id: string; startedAt: string }; events: { type: string; at: string; screen: string | null }[] };
}

describe('sessions end after 30 minutes without activity', () => {
  let bodies: Sent[];

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    document.body.innerHTML = '<button id="b" aria-label="Go">Go</button>';
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-11-29T08:00:00Z'));
    bodies = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init: RequestInit) => {
        bodies.push({ url, ...JSON.parse(String(init.body)) });
        return { ok: true, status: 200 } as Response;
      }),
    );
    Recap.destroy(); // undo the auto-start from importing the module
  });

  afterEach(() => {
    Recap.destroy();
    setVisibility('visible');
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  const start = (extra: Record<string, unknown> = {}) =>
    Recap.init({ appId: 'site', supabase: { url: 'https://x.supabase.co', anonKey: 'sb_publishable_abc' }, touchTrigger: false, ...extra });
  const tap = () => (document.getElementById('b') as HTMLElement).click();
  const later = (minutes: number) => vi.setSystemTime(Date.now() + minutes * 60_000);
  const events = () =>
    bodies
      .filter((b) => b.url.endsWith('/rpc/recap_ingest'))
      .flatMap((b) => b.payload.events.map((e) => ({ session: b.payload.session.id, startedAt: b.payload.session.startedAt, ...e })));
  const sessions = () => [...new Set(events().map((e) => e.session))];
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
    await Recap.flush();
    expect(sessions()).toHaveLength(1);
    expect(events().filter((e) => e.type === 'tap')).toHaveLength(3);
  });

  it('starts a new session, on the same page, with the first tap after the pause', async () => {
    start();
    tap();
    await Recap.flush();
    const first = Recap.getSessionId();
    later(31);
    tap();
    await Recap.flush();

    expect(sessions()).toHaveLength(2);
    expect(Recap.getSessionId()).not.toBe(first);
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
    await Recap.flush();
    const before = events().filter((e) => e.type === 'app_state');
    expect(before).toHaveLength(2); // while the session is live, tab switches are kept

    later(240);
    setVisibility('hidden');
    setVisibility('visible');
    window.dispatchEvent(new Event('pagehide'));
    await Recap.flush();
    expect(events().filter((e) => e.type === 'app_state')).toHaveLength(2);
    const last = Math.max(...events().map((e) => Date.parse(e.at)));
    expect(last).toBeLessThanOrEqual(Date.parse('2026-11-29T08:10:00Z'));
  });

  it('starts a new session when a page loads after the pause', async () => {
    start();
    await Recap.flush();
    const first = Recap.getSessionId();
    Recap.destroy(); // the page is reloaded: what this tab keeps in sessionStorage stays

    later(5);
    start();
    expect(Recap.getSessionId()).toBe(first);
    Recap.destroy();

    later(40);
    start();
    await Recap.flush();
    expect(Recap.getSessionId()).not.toBe(first);
    expect(sessions()).toHaveLength(2);
  });

  it('starts a new session with a custom event after the pause', async () => {
    start();
    await Recap.flush();
    const first = Recap.getSessionId();
    later(31);
    Recap.track('workout_finished');
    await Recap.flush();
    const second = events().filter((e) => e.session !== first);
    expect(second.map((e) => e.type)).toEqual(['screen', 'custom']);
  });

  it('can wait longer, for pages people watch without touching', async () => {
    start({ sessionTimeoutMs: 90 * 60_000 });
    tap();
    later(60);
    tap();
    await Recap.flush();
    expect(sessions()).toHaveLength(1);
    later(91);
    tap();
    await Recap.flush();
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
    await Recap.flush();
    expect(record).toHaveBeenCalledTimes(1);
    later(31);
    tap();
    await Recap.flush();
    expect(record).toHaveBeenCalledTimes(2);
    expect(stops[0]).toHaveBeenCalled();
    expect(stops[1]).not.toHaveBeenCalled();
  });

  it('reads the timeout from the script tag, in minutes', () => {
    const el = document.createElement('script');
    el.dataset['sessionTimeoutMinutes'] = '90';
    expect(readScriptConfig(el).sessionTimeoutMs).toBe(90 * 60_000);
    el.dataset['sessionTimeoutMinutes'] = 'soon';
    expect(readScriptConfig(el).sessionTimeoutMs).toBeUndefined();
  });
});
