/**
 * Whether the store allows analytics for this visitor now: true or false, or null while the
 * Customer Privacy API isn't loaded. Where no consent is needed Shopify allows it by default; where
 * it is, it says no until the visitor accepts in the store's banner.
 */
export declare function shopifyAnalyticsAllowed(): boolean | null;
/**
 * Follow the store's choice: `onChange` gets true or false once the API is ready (loading it if the
 * theme hasn't), and again whenever the visitor changes it in the banner. Returns a function that
 * stops listening.
 */
export declare function watchShopifyConsent(onChange: (allowed: boolean) => void, log?: (message: string) => void): () => void;
