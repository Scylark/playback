// rename:keep-file
// The product's name, in one place. Everything a site or a visitor's browser sees is built from
// these values: the script tag's global (window.Playback), the privacy markers (data-playback-private),
// the test switch (?playback=on), the browser storage keys (playback-consent), the console prefix
// ([Playback]) and the built file names (playback.min.js).
//
// scripts/rename.mjs rewrites BRAND and moves the values it replaces into LEGACY, so sites set up
// under an earlier name keep working. Edit by hand only to fix a value; to rename, run the script.
// The database's recap_* tables and functions are not named from here: they keep their names.

export const BRAND = {
  /** Shown to people: console messages, the researcher panel. */
  name: 'Playback',
  /** The script tag's browser global, window.Playback. A JavaScript identifier. */
  global: 'Playback',
  /**
   * Lower case, letters and digits only: data-playback-private, ?playback=on, playback-consent,
   * playback.min.js, playback-rrweb.min.js.
   */
  slug: 'playback',
  /** The npm package name, also recognised in a script tag's address (unpkg.com/playback-ux@1). */
  package: 'playback-ux',
  /** Where the researcher panel's help button and the journey diagram's footer point. */
  homeUrl: 'https://github.com/Scylark/playback#readme',
} as const;

/**
 * Names used before, newest first. Pages, browsers and checkout pixels set up under them keep
 * working: the old global is still set, the old markers, script attribute and test switch are still
 * read, storage under the old keys is still read (and moved to the new key), and an opt-out saved
 * under any of them is honoured, and also written under them, for as long as they are listed.
 * A global can go in a major release. Keep the slugs: dropping one forgets every opt-out saved
 * under it, and reading a few more storage keys costs nothing.
 */
export const LEGACY: {
  readonly globals: readonly string[];
  readonly slugs: readonly string[];
  readonly packages: readonly string[];
} = {
  globals: ['Recap'],
  slugs: ['recap'],
  packages: ['recap-ux'],
};
