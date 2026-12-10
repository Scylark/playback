import type { PlaybackConfig } from './types.js';
/**
 * Subresource integrity for Playback's own playback-rrweb.min.js, so a changed file next to playback.min.js
 * is refused instead of run. Empty outside the script-tag build (tests, module builds).
 */
export declare const RRWEB_INTEGRITY: string;
/**
 * Whether a script tag loads Playback: it has a data-playback attribute, or its file is one of Playback's
 * own. Other scripts with "playback" in their address (Google's recaptcha__en.js) don't count, and
 * neither do the privacy markers (data-playback-private, data-playback-mask): they are other attributes.
 * The attribute, file and package names are also recognised under the product's earlier names.
 */
export declare function isPlaybackScript(s: HTMLScriptElement): boolean;
/** The tag that loaded Playback: the one running now, or else a tag that is clearly Playback's. */
export declare function findPlaybackScript(doc?: Document): HTMLScriptElement | null;
/**
 * Where playback-rrweb.min.js is, next to the Playback script: the same folder
 * (…/dist/playback.min.js → …/dist/playback-rrweb.min.js), or the package's dist folder when the tag
 * loads the package root (https://unpkg.com/playback-ux@1.3.0). A copy kept under one of the earlier
 * file names looks for the recorder under that name too (…/vendor/<old>.min.js → <old>-rrweb.min.js).
 */
export declare function rrwebNextTo(script: HTMLScriptElement | null): string | null;
/** Settings from a script tag's data-* attributes. */
export declare function readScriptConfig(el: HTMLScriptElement): PlaybackConfig;
/**
 * Start Playback from its script tag. With data-auto-init="false" it only remembers the tag's settings,
 * and starts when the page calls Playback.init() (to pass a screenName function, for example).
 */
export declare function autoInit(doc?: Document): void;
