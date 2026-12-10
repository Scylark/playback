// Playback core: session handling, consent, sampling, the offline queue and uploads.
// Pure TypeScript with no React Native imports, so it runs (and is tested) anywhere.

import { endpointTransport, secretKeyKind, secretKeyMessage, supabaseTransport } from './transports';
import { BRAND, LEGACY } from './brand';
import type {
  DeviceInfo,
  FramesPayload,
  IngestBatch,
  PlaybackConfig,
  PlaybackEvent,
  PlaybackEventType,
  RecordingOptions,
  ScreenCapture,
  SessionInfo,
  StorageAdapter,
  TapInput,
  Transport,
} from './types';

export const SDK_VERSION = '0.4.0';

/** The console prefix, e.g. "[Playback]". */
const LOG = `[${BRAND.name}]`;

/** Every lower-case name, current first (src/brand.ts). Storage is read under each. */
const SLUGS: readonly string[] = [BRAND.slug, ...LEGACY.slugs.filter((s) => s !== BRAND.slug)];

/** A storage key under every name, current first: keysFor('consent') is ["playback:consent", …]. */
function keysFor(suffix: string): string[] {
  return SLUGS.map((s) => `${s}:${suffix}`);
}

// Storage keys, as suffixes of the name: 'queue' is playback:queue.
const KEY_QUEUE = 'queue';
const KEY_CONSENT = 'consent';
const KEY_INSTALL = 'install';
const KEY_SHOTS = 'shots';

/** A label arriving this close to a tap (either side) is attached to that tap. */
const LABEL_WINDOW_MS = 600;
const SCROLL_MILESTONES = [25, 50, 75, 100];
/** Recording keeps following a scroll until it has been still for this long. */
const SCROLL_SETTLE_MS = 400;
/** How long a new screen takes to slide in; no frames are taken until it has. */
const SCREEN_SETTLE_MS = 450;

type ConsentState = 'granted' | 'denied' | 'unknown';

interface QueuedEvent extends PlaybackEvent {
  sessionId: string;
}

export interface CoreDeps {
  now?: () => number;
  random?: () => number;
  setInterval?: (fn: () => void, ms: number) => unknown;
  clearInterval?: (handle: unknown) => void;
  setTimeout?: (fn: () => void, ms: number) => unknown;
}

const DEFAULT_DEVICE: DeviceInfo = {
  platform: 'other',
  osVersion: null,
  model: null,
  appVersion: null,
  screenWidth: 0,
  screenHeight: 0,
  locale: null,
};

type CryptoLike = { randomUUID?: () => string; getRandomValues?: (bytes: Uint8Array) => unknown };

/**
 * A random v4 UUID for session and install ids. Uses crypto.randomUUID, else crypto.getRandomValues
 * (Hermes has neither by default; react-native-get-random-values adds the second). Only when both
 * are missing does it fall back to `random` (Math.random, which is predictable) and call `onWeak`.
 */
export function uuid(random: () => number = Math.random, onWeak?: () => void): string {
  const c = (globalThis as { crypto?: CryptoLike }).crypto;
  try {
    if (typeof c?.randomUUID === 'function') return c.randomUUID();
  } catch {
    // fall through to getRandomValues
  }
  if (typeof c?.getRandomValues === 'function') {
    try {
      const b = new Uint8Array(16);
      c.getRandomValues(b);
      b[6] = (b[6]! & 0x0f) | 0x40; // version 4
      b[8] = (b[8]! & 0x3f) | 0x80; // RFC 4122 variant
      const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
      return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
    } catch {
      // fall through to the weak fallback
    }
  }
  onWeak?.();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const r = Math.floor(random() * 16);
    return (ch === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export class PlaybackCore {
  private config: PlaybackConfig | null = null;
  private transport: Transport | null = null;
  private storage: StorageAdapter | null = null;
  private device: DeviceInfo = DEFAULT_DEVICE;

  private session: SessionInfo | null = null;
  private sessionStartMs = 0;
  private sampled = true;
  private consent: ConsentState = 'unknown';
  /** Counts optIn/optOut calls, so saved settings loading at start-up can't undo a newer choice. */
  private consentChoices = 0;
  /** Set when the config holds a secret Supabase key: nothing is recorded or sent. */
  private blocked = false;
  private weakIdsWarned = false;
  private userId: string | null = null;
  /** The last signed-in user id seen in the current session, kept through sign-out. */
  private sessionUser: string | null = null;
  /** Random id kept on this install so returning users can be counted. Not tied to any device or ad id. */
  private anonymousId = '';

  private queue: QueuedEvent[] = [];
  /** Events recorded while saved state is still loading. */
  private early: QueuedEvent[] | null = null;
  /** Resolves once saved state has loaded; null when it has. */
  private loading: Promise<void> | null = null;
  private sessions = new Map<string, SessionInfo>();
  private inFlight: Promise<void> | null = null;
  private timer: unknown = null;
  private backgroundedAt: number | null = null;

  private currentScreen: string | null = null;
  private scrollMax = new Map<string, number>();
  private pendingLabel: { label: string; at: number } | null = null;
  private capture: ScreenCapture | null = null;
  /** Counts screen views, so a pending screen picture can tell the person has moved on (and maybe back). */
  private screenVisit = 0;
  /** Screens already photographed on this install, as "screen|appVersion". */
  private shots = new Set<string>();
  /** Screen pictures waiting or in progress: key to the screen visit they belong to. */
  private shooting = new Map<string, number>();

  // Recording (session replay frames)
  private recTimer: unknown = null;
  private recSampled = false;
  private recFrames = 0;
  private recBusy = false;
  private recLast: string | null | undefined = undefined;
  private recNudgedAt = -Infinity;
  private recScrollAt = -Infinity;
  /** No frames until this time: a new screen is still sliding in. */
  private recSettleUntil = -Infinity;
  private recFollowing = false;
  private recBuffer: { sessionId: string; t: number; image: string | null }[] = [];
  private recSending = false;
  private privacyHolds = 0;
  private keyboardOpen = false;
  /** Sessions the server already knows about, so their frames have somewhere to go. */
  private uploadedSessions = new Set<string>();

  private readonly now: () => number;
  private readonly random: () => number;
  private readonly setIntervalFn: (fn: () => void, ms: number) => unknown;
  private readonly clearIntervalFn: (handle: unknown) => void;
  private readonly setTimeoutFn: (fn: () => void, ms: number) => unknown;

  constructor(deps: CoreDeps = {}) {
    this.now = deps.now ?? (() => Date.now());
    this.random = deps.random ?? Math.random;
    this.setIntervalFn = deps.setInterval ?? ((fn, ms) => setInterval(fn, ms));
    this.clearIntervalFn =
      deps.clearInterval ?? ((h) => clearInterval(h as ReturnType<typeof setInterval>));
    this.setTimeoutFn = deps.setTimeout ?? ((fn, ms) => setTimeout(fn, ms));
  }

  // ---------------------------------------------------------------- setup

  async init(config: PlaybackConfig, device: Partial<DeviceInfo> = {}): Promise<void> {
    if (!config.appId) throw new Error(`${BRAND.name}: appId is required`);
    this.config = config;
    this.storage = config.storage ?? null;
    this.device = {
      ...DEFAULT_DEVICE,
      ...device,
      appVersion: config.appVersion ?? device.appVersion ?? null,
    };
    // A secret key in the app would give anyone who has it full access to the database.
    const secret =
      secretKeyKind(config.supabase?.anonKey) ??
      Object.values(config.endpoint?.headers ?? {}).map(secretKeyKind).find(Boolean) ??
      null;
    this.blocked = secret !== null;
    if (secret) console.error(secretKeyMessage(secret));
    this.transport = secret
      ? null
      : (config.transport ??
        (config.supabase?.url && config.supabase.anonKey
          ? supabaseTransport(config.supabase)
          : config.endpoint
            ? endpointTransport(config.endpoint)
            : null));
    if (!this.transport && !secret) this.log('no transport configured; events stay on the device');

    this.anonymousId = this.newId();

    // Start recording straight away; events captured while saved state loads are held back
    // until we know the user's stored consent choice.
    this.startSession();
    this.early = [];
    let loaded!: () => void;
    this.loading = new Promise<void>((resolve) => (loaded = resolve));

    if (this.storage) {
      try {
        const choices = this.consentChoices;
        const saved = await this.readConsent();
        const install = await this.readKey(KEY_INSTALL);
        // An optIn() or optOut() made while this loaded is newer than what was saved.
        if (this.consentChoices === choices) {
          if (saved === 'granted' || saved === 'denied') this.consent = saved;
          if (install) this.anonymousId = install;
          else await this.writeKey(KEY_INSTALL, this.anonymousId);
        }
        if (this.session) this.session = { ...this.session, anonymousId: this.anonymousId };
        const shots = await this.readKey(KEY_SHOTS);
        if (shots) for (const k of JSON.parse(shots) as string[]) this.shots.add(k);
        // A queue saved under an earlier name is moved to the current one.
        const raw = await this.readKey(KEY_QUEUE, true);
        // After an opt-out nothing unsent is kept, even if it was read before the opt-out saved.
        if (raw && this.consent !== 'denied') {
          const parsed = JSON.parse(raw) as { queue?: QueuedEvent[]; sessions?: SessionInfo[] };
          for (const s of parsed.sessions ?? []) this.sessions.set(s.id, s);
          this.queue = (parsed.queue ?? []).filter((e) => this.sessions.has(e.sessionId));
        } else if (raw && this.consent === 'denied') {
          await this.removeKey(KEY_QUEUE);
        }
      } catch (err) {
        this.log('could not restore saved state', err);
      }
    }

    const early = this.early;
    this.early = null;
    this.loading = null;
    loaded();
    if (this.session) this.sessions.set(this.session.id, this.session);
    if (this.isRecording()) for (const e of early) this.enqueue(e);

    if (this.timer) this.clearIntervalFn(this.timer);
    this.timer = this.setIntervalFn(
      () => void this.flush().then(() => this.sendFrames()),
      config.flushIntervalMs ?? 10_000,
    );
    this.startRecordingTimer();
  }

  async shutdown(): Promise<void> {
    if (this.timer) this.clearIntervalFn(this.timer);
    this.timer = null;
    if (this.recTimer) this.clearIntervalFn(this.recTimer);
    this.recTimer = null;
    await this.flush();
    await this.sendFrames();
  }

  // ---------------------------------------------------------------- consent

  /** Whether events are currently being recorded. */
  isRecording(): boolean {
    if (!this.config || !this.sampled || this.blocked) return false;
    if (this.consent === 'denied') return false;
    if (this.config.requireConsent && this.consent !== 'granted') return false;
    return true;
  }

  /**
   * Starts (or restarts) recording. After an optOut() this begins a new session, so nothing from
   * before the opt-out can be joined to what comes after it.
   */
  async optIn(): Promise<void> {
    const wasDenied = this.consent === 'denied';
    this.consentChoices++;
    this.consent = 'granted';
    if (wasDenied && this.session) this.restartSession();
    await this.writeKey(KEY_INSTALL, this.anonymousId);
    await this.writeConsent('granted');
  }

  /** Stops recording and deletes anything not yet uploaded. */
  async optOut(): Promise<void> {
    this.consentChoices++;
    this.consent = 'denied';
    this.queue = [];
    this.recBuffer = [];
    if (this.early) this.early = [];
    // Forget the install id too, so a later opt-in can't be linked to earlier sessions.
    this.anonymousId = this.newId();
    if (this.session) this.session = { ...this.session, anonymousId: this.anonymousId };
    await this.removeKey(KEY_INSTALL); // under every name, so an earlier one doesn't bring it back
    await this.writeConsent('denied');
    await this.persist();
  }

  /**
   * Attach your own user id (or null to clear it). Use an internal id, never an email address.
   * Signing in (null to an id) and signing out (an id to null) keep the current session, so a
   * visit through sign-in stays one journey. A different user signing in starts a new session,
   * so one person's session is never attributed to another.
   */
  setUserId(id: string | null): void {
    this.userId = id;
    if (!this.session) return;
    if (id !== null && this.sessionUser !== null && id !== this.sessionUser) {
      this.restartSession(); // takes the new user id
      return;
    }
    if (id !== null) this.sessionUser = id;
    this.session = { ...this.session, userId: id };
    this.sessions.set(this.session.id, this.session);
  }

  /** The random install id sent with each session (see `anonymousId` in the docs). */
  getAnonymousId(): string {
    return this.anonymousId;
  }

  getSessionId(): string | null {
    return this.session?.id ?? null;
  }

  // ---------------------------------------------------------------- capture

  screen(name: string, props: Record<string, unknown> = {}): void {
    if (!name || name === this.currentScreen) return;
    const from = this.currentScreen;
    this.currentScreen = name;
    this.screenVisit++;
    this.record('screen', { from, ...props });
    // The first screen appears without sliding in, so record it straight away.
    if (from) this.settleAfterScreenChange();
    else this.nudgeRecording();
    this.maybeScreenshot(name);
  }

  /** Used by PlaybackProvider to plug in react-native-view-shot. */
  setScreenCapture(capture: ScreenCapture | null): void {
    this.capture = capture;
    if (capture && this.currentScreen) this.maybeScreenshot(this.currentScreen);
  }

  // ---------------------------------------------------------------- recordings

  private get recOptions(): RecordingOptions | null {
    const r = this.config?.recordings;
    if (!r) return null;
    return r === true ? {} : r;
  }

  private startRecordingTimer(): void {
    const opt = this.recOptions;
    if (this.recTimer) this.clearIntervalFn(this.recTimer);
    this.recTimer = null;
    if (!opt) return;
    this.recTimer = this.setIntervalFn(() => void this.recordFrame(), Math.max(250, opt.intervalMs ?? 1000));
  }

  /**
   * Pause recording frames while something private is on screen. Returns a function that ends
   * the pause. <PlaybackPrivate> does this for you.
   */
  holdPrivacy(): () => void {
    this.privacyHolds++;
    let done = false;
    return () => {
      if (done) return;
      done = true;
      this.privacyHolds = Math.max(0, this.privacyHolds - 1);
    };
  }

  /** PlaybackProvider calls this as the keyboard opens and closes; recording pauses while typing. */
  setKeyboardOpen(open: boolean): void {
    this.keyboardOpen = open;
  }

  /** Why recording is paused right now, or null if it isn't. */
  private recordingPausedFor(): string | null {
    const opt = this.recOptions;
    if (this.keyboardOpen) return 'keyboard';
    if (this.privacyHolds > 0) return 'private';
    if (opt?.exclude && this.currentScreen && opt.exclude.includes(this.currentScreen)) return 'excluded';
    return null;
  }

  /**
   * Something changed on screen (a tap or a new screen), so take a couple of quick extra frames.
   * Without these a tap's result can fall between the once-a-second pictures. Scrolls use
   * followScroll instead.
   */
  private nudgeRecording(): void {
    if (!this.recOptions || !this.recSampled) return;
    const now = this.now();
    if (now - this.recNudgedAt < 300) return;
    this.recNudgedAt = now;
    for (const ms of [120, 450]) this.setTimeoutFn(() => void this.recordFrame(), ms);
  }

  /**
   * The person is scrolling. Keep taking frames every `scrollIntervalMs` until the scrolling has
   * stopped for a moment, so the replay shows the page moving instead of jumping to where it ended.
   */
  private followScroll(): void {
    const opt = this.recOptions;
    if (!opt || !this.recSampled) return;
    this.recScrollAt = this.now();
    // Someone scrolling the new screen means it has finished sliding in.
    this.recSettleUntil = -Infinity;
    if (this.recFollowing) return;
    this.recFollowing = true;
    const every = Math.max(80, opt.scrollIntervalMs ?? 150);
    const step = () => {
      void this.recordFrame().finally(() => {
        if (this.now() - this.recScrollAt < SCROLL_SETTLE_MS) {
          this.setTimeoutFn(step, every);
        } else {
          this.recFollowing = false;
        }
      });
    };
    this.setTimeoutFn(step, 0);
  }

  /**
   * A new screen slides in over about a third of a second. Frames taken during that show half of
   * each screen on top of each other, so hold off until it has landed, then take two frames.
   */
  private settleAfterScreenChange(): void {
    if (!this.recOptions || !this.recSampled) return;
    const now = this.now();
    this.recSettleUntil = now + SCREEN_SETTLE_MS;
    this.recNudgedAt = now; // a tap that opened this screen doesn't get its own burst
    for (const ms of [SCREEN_SETTLE_MS + 20, SCREEN_SETTLE_MS + 350]) this.setTimeoutFn(() => void this.recordFrame(), ms);
  }

  /** Takes one frame. Runs on a timer; exposed for tests. */
  async recordFrame(): Promise<void> {
    const opt = this.recOptions;
    if (!opt || !this.capture || !this.transport?.sendFrames || !this.session) return;
    if (!this.isRecording() || !this.recSampled || this.backgroundedAt !== null || this.recBusy) return;
    if (this.recFrames >= (opt.maxFrames ?? 600)) return;
    if (this.now() < this.recSettleUntil) return;
    const sessionId = this.session.id;
    const t = Math.max(0, this.now() - this.sessionStartMs);
    if (this.recordingPausedFor()) {
      // One marker per pause, so the replay can say "Hidden for privacy".
      if (this.recLast !== null) this.pushFrame(sessionId, t, null);
      return;
    }
    this.recBusy = true;
    try {
      const raw = await this.capture({ width: opt.width ?? 280, quality: opt.quality ?? 0.4, recording: true });
      // Something private may have appeared (or the person opted out) while the picture was taken.
      if (!raw || this.recordingPausedFor() || !this.isRecording() || this.session?.id !== sessionId) return;
      const image = raw.startsWith('data:') ? raw : `data:image/jpeg;base64,${raw}`;
      if (image === this.recLast) return; // nothing changed on screen
      this.pushFrame(sessionId, t, image);
    } catch (err) {
      this.log('recording frame failed', err);
    } finally {
      this.recBusy = false;
    }
  }

  private pushFrame(sessionId: string, t: number, image: string | null): void {
    this.recLast = image;
    this.recFrames++;
    this.recBuffer.push({ sessionId, t, image });
    // Frames are big, so they are never saved to the phone; keep only a short backlog while offline.
    if (this.recBuffer.length > 30) this.recBuffer.splice(0, this.recBuffer.length - 30);
    if (this.recBuffer.length >= 5) void this.sendFrames();
  }

  private async sendFrames(): Promise<void> {
    const transport = this.transport;
    if (this.recSending || !transport?.sendFrames || this.recBuffer.length === 0 || this.consent === 'denied') return;
    this.recSending = true;
    try {
      // The session has to reach the database before its frames can.
      if (this.recBuffer.some((f) => !this.uploadedSessions.has(f.sessionId))) await this.flush();
      while (this.recBuffer.length) {
        const sessionId = this.recBuffer[0]!.sessionId;
        if (!this.uploadedSessions.has(sessionId)) break;
        const batch = this.recBuffer.filter((f) => f.sessionId === sessionId).slice(0, 10);
        const payload: FramesPayload = {
          appId: this.config!.appId,
          sessionId,
          frames: batch.map(({ t, image }) => ({ t, image })),
        };
        await transport.sendFrames(payload);
        const sent = new Set(batch);
        this.recBuffer = this.recBuffer.filter((f) => !sent.has(f));
        this.log(`uploaded ${batch.length} recording frames`);
      }
    } catch (err) {
      this.log('frame upload failed; will retry', err);
    } finally {
      this.recSending = false;
    }
  }

  private maybeScreenshot(name: string): void {
    const opt = this.config?.screenshots;
    if (!opt || !this.capture || !this.transport?.sendScreenshot) return;
    if (typeof opt === 'object' && opt.exclude?.includes(name)) return;
    const key = `${name}|${this.device.appVersion ?? ''}`;
    const visit = this.screenVisit;
    if (this.shots.has(key) || this.shooting.get(key) === visit) return;
    if (this.screenshotBlockedFor(name, visit)) return;
    this.shooting.set(key, visit);
    const delay = typeof opt === 'object' && opt.delayMs != null ? opt.delayMs : 1200;
    // Wait for the screen to finish drawing, then check again that it is still safe to take.
    this.setTimeoutFn(() => void this.takeScreenshot(name, key, visit), delay);
  }

  /**
   * Why a screen picture can't be taken or sent right now, or null if it can. Checked when it is
   * planned, before the picture is taken and again before it is sent.
   */
  private screenshotBlockedFor(name: string, visit: number): string | null {
    if (!this.isRecording()) return 'not recording';
    if (this.currentScreen !== name || this.screenVisit !== visit) return 'moved on';
    if (this.backgroundedAt !== null) return 'app in background';
    if (this.keyboardOpen) return 'keyboard open';
    if (this.privacyHolds > 0) return 'private view on screen';
    return null;
  }

  private async takeScreenshot(name: string, key: string, visit: number): Promise<void> {
    // A later visit to the same screen has planned its own picture.
    if (this.shooting.get(key) !== visit) return;
    try {
      // The consent choice saved on the phone may still be loading.
      if (this.loading) await this.loading;
      const capture = this.capture;
      const transport = this.transport;
      if (this.shots.has(key) || !capture || !transport?.sendScreenshot) return;
      // Skipped pictures aren't marked as done, so a later visit can take one when it is safe.
      const before = this.screenshotBlockedFor(name, visit);
      if (before) return this.log(`screenshot of ${name} skipped: ${before}`);
      const base64 = await capture();
      if (!base64) return;
      const after = this.screenshotBlockedFor(name, visit);
      if (after) return this.log(`screenshot of ${name} skipped: ${after}`);
      await transport.sendScreenshot({
        appId: this.config!.appId,
        screen: name,
        platform: this.device.platform,
        appVersion: this.device.appVersion,
        width: this.device.screenWidth,
        height: this.device.screenHeight,
        image: base64.startsWith('data:') ? base64 : `data:image/jpeg;base64,${base64}`,
      });
      this.shots.add(key);
      this.log(`screenshot of ${name} saved`);
      await this.writeKey(KEY_SHOTS, JSON.stringify([...this.shots].slice(-500)));
    } catch (err) {
      this.log(`screenshot of ${name} failed`, err);
    } finally {
      if (this.shooting.get(key) === visit) this.shooting.delete(key);
    }
  }

  tap(input: TapInput): void {
    const w = this.device.screenWidth || 1;
    const h = this.device.screenHeight || 1;
    let label = input.label ?? null;
    const t = this.now();
    if (!label && this.pendingLabel && t - this.pendingLabel.at <= LABEL_WINDOW_MS) {
      label = this.pendingLabel.label;
    }
    this.pendingLabel = null;
    this.nudgeRecording();
    this.record('tap', {
      x: Math.round(input.x),
      y: Math.round(input.y),
      nx: clamp01(input.x / w),
      ny: clamp01(input.y / h),
      label,
    });
  }

  /**
   * Name the thing the user just pressed. Call it from onPress, or use playbackPress().
   * It labels the tap recorded just before or just after it.
   */
  labelTap(label: string): void {
    const t = this.now();
    for (let i = this.queue.length - 1; i >= 0; i--) {
      const e = this.queue[i]!;
      if (e.type !== 'tap') continue;
      const tapAt = this.sessionStartMs + e.t;
      if (t - tapAt <= LABEL_WINDOW_MS && e.data.label == null && e.sessionId === this.session?.id) {
        e.data.label = label;
        return;
      }
      break;
    }
    this.pendingLabel = { label, at: t };
  }

  /** Report scroll depth (0 to 100) for the current screen. Only milestones and new maximums are kept. */
  scroll(depth: number, screen: string | null = this.currentScreen): void {
    this.followScroll();
    const key = screen ?? '';
    const d = Math.max(0, Math.min(100, Math.round(depth)));
    const prev = this.scrollMax.get(key) ?? 0;
    if (d <= prev) return;
    this.scrollMax.set(key, d);
    const crossed = SCROLL_MILESTONES.filter((m) => prev < m && d >= m);
    if (crossed.length === 0) return;
    this.record('scroll', { depth: crossed[crossed.length - 1], maxDepth: d });
  }

  track(name: string, props: Record<string, unknown> = {}): void {
    this.record('custom', { name, ...props });
  }

  /** Call with the React Native AppState value. Starts a fresh session after a long time away. */
  appState(state: string): void {
    const t = this.now();
    if (state === 'background' || state === 'inactive') {
      if (this.backgroundedAt !== null) return;
      this.backgroundedAt = t;
      this.record('app_state', { state: 'background' });
      void this.flush().then(() => this.sendFrames());
      return;
    }
    if (state === 'active' && this.backgroundedAt !== null) {
      const away = t - this.backgroundedAt;
      this.backgroundedAt = null;
      const timeout = this.config?.sessionTimeoutMs ?? 30 * 60_000;
      if (away >= timeout) {
        this.restartSession();
      } else {
        this.record('app_state', { state: 'active', awayMs: away });
      }
    }
  }

  // ---------------------------------------------------------------- upload

  /** Upload everything queued. Safe to call at any time; overlapping calls wait for each other. */
  async flush(): Promise<void> {
    while (this.inFlight) await this.inFlight;
    if (!this.transport || this.queue.length === 0 || this.consent === 'denied') return;
    this.inFlight = this.upload();
    try {
      await this.inFlight;
    } finally {
      this.inFlight = null;
    }
  }

  private async upload(): Promise<void> {
    const transport = this.transport!;
    try {
      const max = this.config?.maxBatchSize ?? 50;
      // Uploads go one session at a time, oldest first.
      while (this.queue.length > 0) {
        const sessionId = this.queue[0]!.sessionId;
        const session = this.sessions.get(sessionId);
        const batch: QueuedEvent[] = [];
        for (const e of this.queue) {
          if (e.sessionId !== sessionId) continue;
          batch.push(e);
          if (batch.length >= max) break;
        }
        if (!session) {
          this.queue = this.queue.filter((e) => e.sessionId !== sessionId);
          continue;
        }
        const payload: IngestBatch = {
          appId: this.config!.appId,
          sdkVersion: SDK_VERSION,
          session,
          events: batch.map(({ sessionId: _s, ...e }) => e),
        };
        await transport.send(payload);
        this.uploadedSessions.add(sessionId);
        const sent = new Set(batch);
        this.queue = this.queue.filter((e) => !sent.has(e));
        this.log(`uploaded ${batch.length} events`);
      }
      this.pruneSessions();
    } catch (err) {
      this.log('upload failed; will retry', err);
    } finally {
      await this.persist();
    }
  }

  /** Events waiting to be uploaded. Useful for tests and an in-app debug view. */
  pending(): readonly PlaybackEvent[] {
    return this.queue;
  }

  // ---------------------------------------------------------------- internals

  private startSession(): void {
    this.sessionStartMs = this.now();
    const rate = this.config?.sampleRate ?? 1;
    this.sampled = rate >= 1 || this.random() < rate;
    const recRate = this.recOptions?.sampleRate ?? 1;
    this.recSampled = recRate >= 1 || this.random() < recRate;
    this.recFrames = 0;
    this.recLast = undefined;
    this.currentScreen = null;
    this.scrollMax.clear();
    this.pendingLabel = null;
    this.sessionUser = this.userId;
    this.session = {
      id: this.newId(),
      startedAt: new Date(this.sessionStartMs).toISOString(),
      userId: this.userId,
      anonymousId: this.anonymousId,
      device: this.device,
    };
    this.sessions.set(this.session.id, this.session);
    this.log(`session ${this.session.id} started${this.sampled ? '' : ' (not sampled)'}`);
  }

  /** Ends the current session and starts a new one on the same screen. */
  private restartSession(): void {
    const screen = this.currentScreen;
    this.startSession();
    if (screen) this.screen(screen, { resumed: true });
  }

  private newId(): string {
    return uuid(this.random, () => {
      if (this.weakIdsWarned || !this.config?.debug) return;
      this.weakIdsWarned = true;
      console.warn(
        `${LOG} This JavaScript engine has no crypto.randomUUID or crypto.getRandomValues, so session ` +
          'ids fall back to Math.random, which is predictable. Install react-native-get-random-values ' +
          "and add `import 'react-native-get-random-values';` as the first line of your app's entry file.",
      );
    });
  }

  private record(type: PlaybackEventType, data: Record<string, unknown>): void {
    if (!this.session || this.blocked) return;
    const t = this.now();
    const event: QueuedEvent = {
      sessionId: this.session.id,
      type,
      t: Math.max(0, t - this.sessionStartMs),
      at: new Date(t).toISOString(),
      screen: this.currentScreen,
      data,
    };
    if (this.early) {
      // Still loading: keep it unless consent is clearly off, decide once loaded.
      if (this.sampled && this.consent !== 'denied' && this.early.length < 200) this.early.push(event);
      return;
    }
    if (!this.isRecording()) return;
    this.enqueue(event);
  }

  private enqueue(event: QueuedEvent): void {
    this.queue.push(event);
    const max = this.config?.maxQueueSize ?? 1000;
    if (this.queue.length > max) this.queue.splice(0, this.queue.length - max);
    if (this.queue.length >= (this.config?.maxBatchSize ?? 50)) void this.flush();
  }

  private pruneSessions(): void {
    const live = new Set(this.queue.map((e) => e.sessionId));
    if (this.session) live.add(this.session.id);
    for (const id of this.sessions.keys()) if (!live.has(id)) this.sessions.delete(id);
  }

  private async persist(): Promise<void> {
    if (!this.storage) return;
    try {
      this.pruneSessions();
      await this.writeKey(KEY_QUEUE, JSON.stringify({ queue: this.queue, sessions: [...this.sessions.values()] }));
    } catch (err) {
      this.log('could not save queue', err);
    }
  }

  private log(...args: unknown[]): void {
    if (this.config?.debug) console.log(LOG, ...args);
  }

  // ---------------------------------------------------------------- storage keys

  /**
   * A saved value under the current name, or else under an earlier one, which is then copied to the
   * current name (and, with `move`, removed from the earlier one).
   */
  private async readKey(suffix: string, move = false): Promise<string | null> {
    if (!this.storage) return null;
    const [current, ...older] = keysFor(suffix);
    const v = await this.storage.getItem(current!);
    if (v !== null) return v;
    for (const k of older) {
      const old = await this.storage.getItem(k);
      if (old === null) continue;
      await this.storage.setItem(current!, old);
      if (move) await this.storage.removeItem(k);
      return old;
    }
    return null;
  }

  private async writeKey(suffix: string, value: string): Promise<void> {
    await this.storage?.setItem(keysFor(suffix)[0]!, value);
  }

  /** Remove under every name, so nothing saved under an earlier one comes back. */
  private async removeKey(suffix: string): Promise<void> {
    if (!this.storage) return;
    for (const k of keysFor(suffix)) await this.storage.removeItem(k);
  }

  /** The saved consent choice. "denied" under any name wins, so an opt-out is never lost to a rename. */
  private async readConsent(): Promise<ConsentState> {
    if (!this.storage) return 'unknown';
    let granted = false;
    for (const k of keysFor(KEY_CONSENT)) {
      const v = await this.storage.getItem(k);
      if (v === 'denied') return 'denied';
      if (v === 'granted') granted = true;
    }
    return granted ? 'granted' : 'unknown';
  }

  /** Save the consent choice under every name, so an app that goes back to an older SDK still sees it. */
  private async writeConsent(value: 'granted' | 'denied'): Promise<void> {
    if (!this.storage) return;
    for (const k of keysFor(KEY_CONSENT)) await this.storage.setItem(k, value);
  }
}

function clamp01(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, Math.round(n * 1000) / 1000));
}
