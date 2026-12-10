// Starting Playback from its <script> tag: finds the tag and reads its data-* attributes.
// Used only by the script-tag build (src/browser.ts → dist/playback.min.js). Importing playback-ux as a
// module never starts anything on its own.

import type { PlaybackConfig, RemoteRecordingOptions } from './types.js';
import { Playback, setScriptDefaults } from './index.js';
import { setDefaultRrwebSrc } from './remote/remote.js';
import { PACKAGES, RRWEB_FILE, SCRIPT_ATTRS, SLUGS, escapeRegExp } from './names.js';

/** Playback's own built file names: playback.js, playback.min.js, playback.umd.js (and the earlier names'). */
const OWN_FILE = new RegExp(`(^|/)(${SLUGS.map(escapeRegExp).join('|')})(\\.min|\\.umd)?\\.js$`, 'i');
/** The package itself on a CDN, e.g. https://unpkg.com/playback-ux@1.2.0 (and the earlier names'). */
const OWN_PACKAGE = new RegExp(`(^|/)(${PACKAGES.map(escapeRegExp).join('|')})(@[^/]*)?/?$`, 'i');
/** A selector for the script tag's own marker attribute under every name: script[data-playback]. */
const TAGGED = SCRIPT_ATTRS.map((a) => `script[${a}]`).join(', ');

/** Set by the script-tag build (vite.config.ts): the sha384 hash of the playback-rrweb.min.js built with it. */
declare const __PLAYBACK_RRWEB_INTEGRITY__: string | undefined;

/**
 * Subresource integrity for Playback's own playback-rrweb.min.js, so a changed file next to playback.min.js
 * is refused instead of run. Empty outside the script-tag build (tests, module builds).
 */
export const RRWEB_INTEGRITY: string =
  typeof __PLAYBACK_RRWEB_INTEGRITY__ === 'string' ? __PLAYBACK_RRWEB_INTEGRITY__ : '';

/**
 * Whether a script tag loads Playback: it has a data-playback attribute, or its file is one of Playback's
 * own. Other scripts with "playback" in their address (Google's recaptcha__en.js) don't count, and
 * neither do the privacy markers (data-playback-private, data-playback-mask): they are other attributes.
 * The attribute, file and package names are also recognised under the product's earlier names.
 */
export function isPlaybackScript(s: HTMLScriptElement): boolean {
  if (SCRIPT_ATTRS.some((a) => s.hasAttribute(a))) return true;
  const src = s.getAttribute('src');
  if (!src) return false;
  let path: string;
  try {
    path = new URL(src, typeof location !== 'undefined' ? location.href : 'https://localhost').pathname;
  } catch {
    path = src.split(/[?#]/)[0] ?? src;
  }
  return OWN_FILE.test(path) || OWN_PACKAGE.test(path);
}

/** The tag that loaded Playback: the one running now, or else a tag that is clearly Playback's. */
export function findPlaybackScript(doc: Document = document): HTMLScriptElement | null {
  const current = doc.currentScript;
  if (current && current.tagName === 'SCRIPT') return current as HTMLScriptElement;
  const tagged = doc.querySelector<HTMLScriptElement>(TAGGED);
  if (tagged) return tagged;
  for (const s of Array.from(doc.querySelectorAll<HTMLScriptElement>('script[src]'))) {
    if (isPlaybackScript(s)) return s;
  }
  return null;
}

/**
 * Where playback-rrweb.min.js is, next to the Playback script: the same folder
 * (…/dist/playback.min.js → …/dist/playback-rrweb.min.js), or the package's dist folder when the tag
 * loads the package root (https://unpkg.com/playback-ux@1.3.0). A copy kept under one of the earlier
 * file names looks for the recorder under that name too (…/vendor/<old>.min.js → <old>-rrweb.min.js).
 */
export function rrwebNextTo(script: HTMLScriptElement | null): string | null {
  const src = script?.getAttribute('src');
  if (!src) return null;
  try {
    const url = new URL(src, typeof location !== 'undefined' ? location.href : undefined);
    if (OWN_PACKAGE.test(url.pathname)) {
      return `${url.origin}${url.pathname.replace(/\/?$/, '')}/dist/${RRWEB_FILE}`;
    }
    const own = OWN_FILE.exec(url.pathname)?.[2];
    return new URL(own ? `${own}-rrweb.min.js` : RRWEB_FILE, url).href;
  } catch {
    return null;
  }
}

/** A comma-separated attribute as a list, without blanks. */
function list(value: string | undefined): string[] | undefined {
  if (value === undefined) return undefined;
  return value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

/** An on/off attribute: present, "" or "true" is on, "false" is off. */
function flag(value: string | undefined): boolean | undefined {
  if (value === undefined) return undefined;
  if (value === '' || value === 'true') return true;
  if (value === 'false') return false;
  return undefined;
}

/** Recording settings from data-recordings="true" and the data-record-* attributes. */
function recordingsFrom(d: DOMStringMap): true | RemoteRecordingOptions {
  const rec: RemoteRecordingOptions = {};
  const mask = d['maskText'];
  if (mask === 'true') rec.maskText = true;
  else if (mask) rec.maskText = mask;
  const sample = d['recordSample']?.trim();
  if (sample) {
    const n = Number(sample);
    if (Number.isFinite(n)) rec.sampleRate = Math.min(1, Math.max(0, n));
  }
  const canvas = d['recordCanvas'];
  if (canvas !== undefined && canvas !== 'false') {
    const n = Number(canvas);
    if (canvas === '' || canvas === 'true') rec.canvas = true;
    else if (Number.isFinite(n) && n > 0) rec.canvas = n;
  }
  const unrecorded = list(d['recordExcludePaths']);
  if (unrecorded?.length) rec.excludePaths = unrecorded;
  if (d['recordingsSrc']) rec.src = d['recordingsSrc'];
  if (d['recordingsIntegrity']) rec.integrity = d['recordingsIntegrity'];
  return Object.keys(rec).length ? rec : true;
}

/** Settings from a script tag's data-* attributes. */
export function readScriptConfig(el: HTMLScriptElement): PlaybackConfig {
  const d = el.dataset;
  const config: PlaybackConfig = {};

  if (d['sessionName']) config.sessionName = d['sessionName'];
  if (d['showPanel'] === 'true') config.showPanel = true;
  if (d['panel'] === 'false') config.panel = false;
  else if (d['panel'] === 'true') config.panel = true;
  if (d['endpoint']) config.endpoint = d['endpoint'];
  if (d['supabaseUrl'] && d['supabaseKey']) {
    config.supabase = { url: d['supabaseUrl'], anonKey: d['supabaseKey'] };
  }
  if (d['appId']) config.appId = d['appId'];
  if (d['appVersion']) config.appVersion = d['appVersion'];
  const timeout = Number(d['sessionTimeoutMinutes']?.trim() || NaN);
  if (Number.isFinite(timeout) && timeout > 0) config.sessionTimeoutMs = Math.round(timeout * 60_000);
  // Page recordings: tabs sampled in load rrweb's recorder from next to this script.
  if (d['recordings'] === 'true') config.recordings = recordingsFrom(d);
  if (d['labels'] === 'none' || d['labels'] === 'attributes' || d['labels'] === 'text') config.labels = d['labels'];
  if (d['requireConsent'] === 'true') config.requireConsent = true;
  if (d['shopifyConsent'] === 'true') config.shopifyConsent = true;
  if (d['debug'] === 'true') config.debug = true;
  if (d['shortcut']) config.shortcut = d['shortcut'] === 'false' ? false : d['shortcut'];
  if (d['stripQueryParams'] === 'false') config.stripQueryParams = false;
  if (d['touchTrigger'] === 'false') config.touchTrigger = false;
  if (d['touchTriggerFingers']) config.touchTriggerFingers = parseInt(d['touchTriggerFingers'], 10);
  if (d['touchTriggerHoldMs']) config.touchTriggerHoldMs = parseInt(d['touchTriggerHoldMs'], 10);
  // The live-site gate.
  const hosts = list(d['hosts']);
  if (hosts) config.hosts = hosts;
  const excludePaths = list(d['excludePaths']);
  if (excludePaths?.length) config.excludePaths = excludePaths;
  if (d['respectGpc'] === 'false') config.respectGPC = false;
  else if (d['respectGpc'] === 'true') config.respectGPC = true;
  const frames = flag(d['allowInFrames']);
  if (frames !== undefined) config.allowInFrames = frames;

  return config;
}

/**
 * Start Playback from its script tag. With data-auto-init="false" it only remembers the tag's settings,
 * and starts when the page calls Playback.init() (to pass a screenName function, for example).
 */
export function autoInit(doc: Document = document): void {
  const script = findPlaybackScript(doc);
  const config = script ? readScriptConfig(script) : {};
  setScriptDefaults(config);
  // Captured now: document.currentScript is only set while this script first runs.
  setDefaultRrwebSrc(rrwebNextTo(script), RRWEB_INTEGRITY || null);
  if (script?.dataset['autoInit'] === 'false') return;
  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', () => Playback.init(), { once: true });
  } else {
    Playback.init();
  }
}
