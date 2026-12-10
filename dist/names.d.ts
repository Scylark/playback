/** The console prefix, e.g. "[Playback]". */
export declare const LOG: string;
/** Every lower-case name, current first: the markers, test switch and storage keys are read under each. */
export declare const SLUGS: readonly string[];
/** Every browser global, current first. The script tag sets them all to the same API. */
export declare const GLOBALS: readonly string[];
/** Every npm package name, current first, as recognised in a script tag's address. */
export declare const PACKAGES: readonly string[];
/** The script tag's own marker attribute under every name: data-playback. */
export declare const SCRIPT_ATTRS: readonly string[];
/**
 * A privacy marker under every name: `[data-playback-private]` and `.playback-private` (and the older
 * names' equivalents), as CSS selectors.
 */
export declare function markerSelectors(kind: 'private' | 'mask'): string[];
/** The built script's file name, playback.min.js. */
export declare const SCRIPT_FILE: string;
/** The page recorder built next to it, playback-rrweb.min.js. */
export declare const RRWEB_FILE: string;
/** The global the recorder sets, window.PlaybackRrweb. */
export declare const RRWEB_GLOBAL: string;
/** The recorder's global under every name, current first (a recordings.src may point to an older build). */
export declare const RRWEB_GLOBALS: readonly string[];
/** Escape a name for a regular expression. */
export declare function escapeRegExp(s: string): string;
