export declare const BRAND: {
    /** Shown to people: console messages, the researcher panel. */
    readonly name: "Playback";
    /** The script tag's browser global, window.Playback. A JavaScript identifier. */
    readonly global: "Playback";
    /**
     * Lower case, letters and digits only: data-playback-private, ?playback=on, playback-consent,
     * playback.min.js, playback-rrweb.min.js.
     */
    readonly slug: "playback";
    /** The npm package name, also recognised in a script tag's address (unpkg.com/playback-ux@1). */
    readonly package: "playback-ux";
    /** Where the researcher panel's help button and the journey diagram's footer point. */
    readonly homeUrl: "https://github.com/Scylark/playback#readme";
};
/**
 * Names used before, newest first. Pages, browsers and checkout pixels set up under them keep
 * working: the old global is still set, the old markers, script attribute and test switch are still
 * read, storage under the old keys is still read (and moved to the new key), and an opt-out saved
 * under any of them is honoured, and also written under them, for as long as they are listed.
 * A global can go in a major release. Keep the slugs: dropping one forgets every opt-out saved
 * under it, and reading a few more storage keys costs nothing.
 */
export declare const LEGACY: {
    readonly globals: readonly string[];
    readonly slugs: readonly string[];
    readonly packages: readonly string[];
};
