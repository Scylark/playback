export type StorageArea = 'local' | 'session';
/** A key under the current name: keyName('consent') is "playback-consent". */
export declare function keyName(suffix: string): string;
/** A key under every name, current first. */
export declare function keyNames(suffix: string): string[];
/**
 * The value under the current name, or else under an older one. A value found only under an older
 * name is copied to the current one, so it survives once the older names stop being read.
 */
export declare function readKey(kind: StorageArea, suffix: string): string | null;
/** Write under the current name. Returns false if storage is blocked or full. */
export declare function writeKey(kind: StorageArea, suffix: string, value: string): boolean;
/** Remove under every name, so nothing saved under an older one comes back. */
export declare function removeKey(kind: StorageArea, suffix: string): void;
export type ConsentChoice = 'granted' | 'denied' | 'unknown';
/** The consent key under every name ("playback-consent"), for the storage event from other tabs. */
export declare function consentKeys(): string[];
/**
 * The visitor's saved choice. "denied" under any name wins, so an opt-out saved under an older name
 * (or written there by older code still on the page) is never overridden by a later "granted".
 */
export declare function readConsent(): ConsentChoice;
/** Save the visitor's choice under every name. Returns false if storage is blocked. */
export declare function writeConsent(value: 'granted' | 'denied'): boolean;
