// rename:keep-file
// The product's name, in one place, for the React Native SDK. The web script has the same values in
// src/brand.ts (a test checks they agree). scripts/rename.mjs rewrites BRAND and moves the values it
// replaces into LEGACY, so apps that saved state under an earlier name keep it: above all an
// opt-out. The database's recap_* functions keep their names and are not named from here.

export const BRAND = {
  /** Shown to developers: console messages and errors. */
  name: 'Playback',
  /** Lower case, letters and digits only: the storage keys, playback:consent. */
  slug: 'playback',
} as const;

/**
 * Names used before, newest first. Storage under them is still read (and moved to the new key),
 * and an opt-out saved under any of them is honoured and also written under them. Keep them: an
 * opt-out saved under a name that is no longer listed is forgotten.
 */
export const LEGACY: { readonly slugs: readonly string[] } = {
  slugs: ['recap'],
};
