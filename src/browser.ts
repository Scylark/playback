// The script-tag build (dist/playback.min.js): the same API as the module, on window.Playback, and it
// starts itself from the tag's data-* attributes. The ES and CommonJS builds come from index.ts and
// start nothing until Playback.init().

import { Playback, summarize } from './index.js';
import { autoInit } from './script-tag.js';
import { GLOBALS } from './names.js';

/**
 * window.Playback: the API itself, so a page can call Playback.init(), Playback.optIn(), Playback.status() and
 * the rest. The module's named exports are on it too (Playback.Playback, Playback.default, Playback.summarize),
 * as they were when window.Playback was the module namespace. The methods don't use `this`, so these
 * copies are the same functions.
 */
const api = { ...Playback, Playback, default: Playback, summarize };

/**
 * The product's earlier names (src/brand.ts) point to the same API, so pages written for them keep
 * working: window.<old name> is set, and window.<name>.<old name> works as the module export did.
 * A global another script already set is left alone.
 */
for (const name of GLOBALS) if (!(name in api)) (api as Record<string, unknown>)[name] = Playback;
if (typeof window !== 'undefined') {
  const w = window as unknown as Record<string, unknown>;
  for (const name of GLOBALS.slice(1)) if (w[name] === undefined) w[name] = api;
}

export default api;

if (typeof window !== 'undefined' && typeof document !== 'undefined') autoInit();
