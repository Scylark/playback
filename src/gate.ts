// The live-site gate: the checks that decide whether Playback runs on a page at all. Playback.init()
// puts them together (src/index.ts); this file only holds the pieces, so each can be tested alone.

import { LOG, SLUGS } from './names.js';
import { readKey, removeKey, writeKey } from './storage/keys.js';

/** Why Playback is or isn't running on this page. See Playback.status(). */
export type PlaybackStatusReason =
  /** Started and capturing. */
  | 'running'
  /** Playback.init() hasn't been called yet. */
  | 'not-started'
  /** `?playback=off` was opened in this tab. `?playback=auto` clears it. */
  | 'switched-off'
  /** The page is inside an iframe and Playback sends to a dashboard. `allowInFrames: true` allows it. */
  | 'in-frame'
  /** The Supabase key is a secret key (service_role or sb_secret_…), so nothing is sent. */
  | 'secret-key'
  /** `hosts` is set and this page's hostname isn't in it. `?playback=on` runs here anyway. */
  | 'host-not-listed'
  /** This page's path matches `excludePaths`. */
  | 'excluded-path'
  /** The browser sends Global Privacy Control and `respectGPC` is on (the default when sending). */
  | 'gpc'
  /** The visitor called Playback.optOut() in this browser. */
  | 'opted-out'
  /**
   * `requireConsent` is on and Playback.optIn() hasn't been called, or `shopifyConsent` is on and the
   * store's cookie banner doesn't allow analytics (or hasn't answered yet).
   */
  | 'consent-needed';

export interface PlaybackStatus {
  /** Playback is capturing on this page. */
  running: boolean;
  /** This tab's page is being recorded for replay (rrweb is loaded and recording). */
  recording: boolean;
  /** Why: `'running'`, or what stops it, e.g. `'host-not-listed'`. */
  reason: PlaybackStatusReason;
}

// --- Test switches: ?playback=on | record | off | auto ---

/**
 * A tester's switch for this tab, from `?playback=` in the address and remembered in sessionStorage:
 * `'on'` runs here whatever `hosts` says, with debug logging; `'record'` is the same and also
 * records this tab's page; `'off'` stops Playback in this tab; `?playback=auto` clears the switch.
 * The parameter is read under every name the product has had (src/brand.ts), current first.
 */
export type TabSwitch = 'on' | 'record' | 'off' | null;

/** sessionStorage key, as a suffix of the name: playback-switch. */
const KEY_SWITCH = 'switch';

function isSwitch(v: unknown): v is 'on' | 'record' | 'off' {
  return v === 'on' || v === 'record' || v === 'off';
}

/** Read `?playback=` from a query string, remember it for the tab, and return the tab's switch. */
export function readTabSwitch(search: string): TabSwitch {
  let asked: string | null = null;
  try {
    const params = new URLSearchParams(search);
    for (const name of SLUGS) {
      asked = params.get(name);
      if (asked !== null) break;
    }
  } catch {
    asked = null;
  }
  const v = asked?.trim().toLowerCase();
  if (isSwitch(v)) {
    writeKey('session', KEY_SWITCH, v); // if storage is blocked, the switch holds for this page only
    return v;
  }
  if (v === 'auto') {
    removeKey('session', KEY_SWITCH);
    return null;
  }
  const saved = readKey('session', KEY_SWITCH);
  return isSwitch(saved) ? saved : null;
}

// --- hosts ---

/** A `hosts` entry as a bare lower-case hostname, also when written as an address ("https://x.com/"). */
function hostOf(entry: string): string {
  let h = entry.trim().toLowerCase();
  if (h.includes('://')) {
    try {
      h = new URL(h).hostname;
    } catch {
      // keep it as written
    }
  }
  return h.replace(/\/.*$/, '').replace(/:\d+$/, '').replace(/\.$/, '');
}

/**
 * Whether a hostname is in a `hosts` list. Entries match exactly (`example.com`), or `*.example.com`
 * matches every subdomain of example.com (not example.com itself: list both for both). An empty
 * list matches nothing.
 */
export function hostAllowed(hostname: string, hosts: readonly string[]): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, '');
  return hosts.some((entry) => {
    if (typeof entry !== 'string') return false;
    const h = hostOf(entry);
    if (!h) return false;
    if (h.startsWith('*.')) return host.endsWith(h.slice(1)) && host.length > h.length - 1;
    return host === h;
  });
}

// --- excludePaths ---

/**
 * Whether a page path matches `excludePaths`. A string is a path prefix (`'/admin'` covers
 * `/admin`, `/admin/users` and `/admin.html`); a RegExp is tested against the path.
 */
export function pathExcluded(path: string, excludes: ReadonlyArray<string | RegExp> | undefined): boolean {
  if (!excludes || excludes.length === 0) return false;
  return excludes.some((x) => {
    if (x instanceof RegExp) {
      x.lastIndex = 0;
      return x.test(path);
    }
    if (typeof x !== 'string') return false;
    const prefix = x.trim();
    if (!prefix) return false;
    return path.startsWith(prefix.startsWith('/') ? prefix : `/${prefix}`);
  });
}

// --- Frames and Global Privacy Control ---

/** Whether this page is inside an iframe (a cross-origin parent counts too). */
export function inFrame(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

/** Whether the browser sends Global Privacy Control (navigator.globalPrivacyControl). */
export function gpcOn(): boolean {
  try {
    return typeof navigator !== 'undefined' && (navigator as { globalPrivacyControl?: unknown }).globalPrivacyControl === true;
  } catch {
    return false;
  }
}

// --- Secret keys ---

/**
 * Whether a Supabase key is a secret one that must never be in a web page: a JWT whose payload
 * role is `service_role`, or a new-style `sb_secret_…` key. Returns which, or null for a public
 * (anon or publishable) key.
 */
export function secretKeyKind(key: unknown): 'service_role' | 'sb_secret' | null {
  if (typeof key !== 'string') return null;
  const k = key.trim();
  if (k.startsWith('sb_secret_')) return 'sb_secret';
  const parts = k.split('.');
  if (parts.length !== 3 || !parts[1]) return null;
  try {
    const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4))) as { role?: unknown };
    return payload && payload.role === 'service_role' ? 'service_role' : null;
  } catch {
    return null;
  }
}

/** The console message for a refused secret key. */
export function secretKeyMessage(kind: 'service_role' | 'sb_secret'): string {
  const name = kind === 'service_role' ? 'the service_role key' : 'a secret key (sb_secret_…)';
  return (
    `${LOG} Not starting: the Supabase key given is ${name}. It gives full access to your database ` +
    'and must never be in a web page, so Playback sends nothing. Use the anon or publishable key ' +
    '(Supabase: Project Settings, API keys), and rotate this secret key now: anyone who loaded the page can read it.'
  );
}
