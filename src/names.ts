// Names built from src/brand.ts: the current one first, then the older ones that are still read.
// Nothing here needs editing for a rename.

import { BRAND, LEGACY } from './brand.js';

/** The console prefix, e.g. "[Playback]". */
export const LOG = `[${BRAND.name}]`;

/** Every lower-case name, current first: the markers, test switch and storage keys are read under each. */
export const SLUGS: readonly string[] = [BRAND.slug, ...LEGACY.slugs.filter((s) => s !== BRAND.slug)];

/** Every browser global, current first. The script tag sets them all to the same API. */
export const GLOBALS: readonly string[] = [BRAND.global, ...LEGACY.globals.filter((g) => g !== BRAND.global)];

/** Every npm package name, current first, as recognised in a script tag's address. */
export const PACKAGES: readonly string[] = [BRAND.package, ...LEGACY.packages.filter((p) => p !== BRAND.package)];

/** The script tag's own marker attribute under every name: data-playback. */
export const SCRIPT_ATTRS: readonly string[] = SLUGS.map((s) => `data-${s}`);

/**
 * A privacy marker under every name: `[data-playback-private]` and `.playback-private` (and the older
 * names' equivalents), as CSS selectors.
 */
export function markerSelectors(kind: 'private' | 'mask'): string[] {
  return SLUGS.flatMap((s) => [`[data-${s}-${kind}]`, `.${s}-${kind}`]);
}

/** The built script's file name, playback.min.js. */
export const SCRIPT_FILE = `${BRAND.slug}.min.js`;

/** The page recorder built next to it, playback-rrweb.min.js. */
export const RRWEB_FILE = `${BRAND.slug}-rrweb.min.js`;

/** The global the recorder sets, window.PlaybackRrweb. */
export const RRWEB_GLOBAL = `${BRAND.global}Rrweb`;

/** The recorder's global under every name, current first (a recordings.src may point to an older build). */
export const RRWEB_GLOBALS: readonly string[] = GLOBALS.map((g) => `${g}Rrweb`);

/** Escape a name for a regular expression. */
export function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
