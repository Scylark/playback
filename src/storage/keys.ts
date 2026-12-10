// Browser storage keys (localStorage and sessionStorage), under the current name and the older
// ones in src/brand.ts. A key is written under the current name and read under every name, so a
// session, the browser's random id or a tester's switch saved before a rename carries over.
//
// The visitor's consent choice is stricter, because an opt-out must never be lost: it is written
// under every name (so a checkout pixel pasted before the rename, a site that rolls back, or code
// that reads the key itself still sees it), and "denied" under any name wins over everything else.

import { SLUGS } from '../names.js';

export type StorageArea = 'local' | 'session';

function area(kind: StorageArea): Storage | null {
  try {
    return kind === 'local' ? localStorage : sessionStorage;
  } catch {
    return null; // storage blocked
  }
}

/** A key under the current name: keyName('consent') is "playback-consent". */
export function keyName(suffix: string): string {
  return `${SLUGS[0]}-${suffix}`;
}

/** A key under every name, current first. */
export function keyNames(suffix: string): string[] {
  return SLUGS.map((s) => `${s}-${suffix}`);
}

/**
 * The value under the current name, or else under an older one. A value found only under an older
 * name is copied to the current one, so it survives once the older names stop being read.
 */
export function readKey(kind: StorageArea, suffix: string): string | null {
  const s = area(kind);
  if (!s) return null;
  const [current, ...older] = keyNames(suffix);
  try {
    const v = s.getItem(current!);
    if (v !== null) return v;
    for (const k of older) {
      const old = s.getItem(k);
      if (old !== null) {
        try {
          s.setItem(current!, old);
        } catch {
          // full or blocked: it is still read under the older name
        }
        return old;
      }
    }
  } catch {
    // storage blocked
  }
  return null;
}

/** Write under the current name. Returns false if storage is blocked or full. */
export function writeKey(kind: StorageArea, suffix: string, value: string): boolean {
  const s = area(kind);
  if (!s) return false;
  try {
    s.setItem(keyName(suffix), value);
    return true;
  } catch {
    return false;
  }
}

/** Remove under every name, so nothing saved under an older one comes back. */
export function removeKey(kind: StorageArea, suffix: string): void {
  const s = area(kind);
  if (!s) return;
  for (const k of keyNames(suffix)) {
    try {
      s.removeItem(k);
    } catch {
      // storage blocked: nothing was kept
    }
  }
}

// --- Consent ---

export type ConsentChoice = 'granted' | 'denied' | 'unknown';

const CONSENT = 'consent';

/** The consent key under every name ("playback-consent"), for the storage event from other tabs. */
export function consentKeys(): string[] {
  return keyNames(CONSENT);
}

/**
 * The visitor's saved choice. "denied" under any name wins, so an opt-out saved under an older name
 * (or written there by older code still on the page) is never overridden by a later "granted".
 */
export function readConsent(): ConsentChoice {
  const s = area('local');
  if (!s) return 'unknown';
  let granted = false;
  for (const k of consentKeys()) {
    let v: string | null = null;
    try {
      v = s.getItem(k);
    } catch {
      return 'unknown';
    }
    if (v === 'denied') return 'denied';
    if (v === 'granted') granted = true;
  }
  return granted ? 'granted' : 'unknown';
}

/** Save the visitor's choice under every name. Returns false if storage is blocked. */
export function writeConsent(value: 'granted' | 'denied'): boolean {
  const s = area('local');
  if (!s) return false;
  let ok = true;
  for (const k of consentKeys()) {
    try {
      s.setItem(k, value);
    } catch {
      ok = false;
    }
  }
  return ok;
}
