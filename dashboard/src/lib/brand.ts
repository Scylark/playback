// The product's name, from the web script's src/brand.ts, so the dashboard, the script tag it hands
// out and the Shopify pixel it generates move together when the product is renamed.

import { BRAND, LEGACY } from '../../../src/brand';

export { BRAND, LEGACY };

/** Every lower-case name, current first: storage written by the web script is read under each. */
export const SLUGS: readonly string[] = [BRAND.slug, ...LEGACY.slugs.filter((s) => s !== BRAND.slug)];
