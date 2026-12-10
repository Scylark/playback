// Following a Shopify store's cookie banner, for the `shopifyConsent` setting. Shopify keeps the
// visitor's choice and says whether analytics may run through its Customer Privacy API:
// https://shopify.dev/docs/api/customer-privacy. Shopify asks that its cookies are never read
// directly, so this only uses the API.

interface CustomerPrivacy {
  analyticsProcessingAllowed?: () => unknown;
}

interface ShopifyGlobal {
  customerPrivacy?: CustomerPrivacy;
  loadFeatures?: (features: Array<{ name: string; version: string }>, done: (error?: unknown) => void) => void;
}

/** The API's name and versions for loadFeatures: the current one first, then the one before it. */
const FEATURE = 'consent-tracking-api';
const VERSIONS = ['1.0', '0.1'];

function shopify(): ShopifyGlobal | undefined {
  try {
    return typeof window !== 'undefined' ? (window as unknown as { Shopify?: ShopifyGlobal }).Shopify : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Whether the store allows analytics for this visitor now: true or false, or null while the
 * Customer Privacy API isn't loaded. Where no consent is needed Shopify allows it by default; where
 * it is, it says no until the visitor accepts in the store's banner.
 */
export function shopifyAnalyticsAllowed(): boolean | null {
  const privacy = shopify()?.customerPrivacy;
  const check = privacy?.analyticsProcessingAllowed;
  if (typeof check !== 'function') return null;
  try {
    return check.call(privacy) === true;
  } catch {
    return null;
  }
}

/**
 * Follow the store's choice: `onChange` gets true or false once the API is ready (loading it if the
 * theme hasn't), and again whenever the visitor changes it in the banner. Returns a function that
 * stops listening.
 */
export function watchShopifyConsent(onChange: (allowed: boolean) => void, log: (message: string) => void = () => {}): () => void {
  let stopped = false;
  let last: boolean | null = null;
  const report = (allowed: boolean | null): void => {
    if (stopped || allowed === null || allowed === last) return;
    last = allowed;
    onChange(allowed);
  };

  // Shopify sends this on the document when the visitor makes or changes their choice. The API is
  // asked again rather than trusting the event's fields, which Shopify's pages name differently.
  const onCollected = (e: Event): void => {
    const detail = (e as CustomEvent<{ analyticsAllowed?: unknown } | null>).detail;
    report(shopifyAnalyticsAllowed() ?? (typeof detail?.analyticsAllowed === 'boolean' ? detail.analyticsAllowed : null));
  };
  document.addEventListener('visitorConsentCollected', onCollected);

  const now = shopifyAnalyticsAllowed();
  if (now !== null) {
    report(now);
  } else {
    const s = shopify();
    if (typeof s?.loadFeatures !== 'function') {
      log("shopifyConsent is on, but this page has no Shopify Customer Privacy API (window.Shopify), so Playback waits");
    } else {
      const load = (i: number): void => {
        const version = VERSIONS[i];
        if (version === undefined || stopped) return;
        try {
          s.loadFeatures!([{ name: FEATURE, version }], (error) => {
            if (error && shopifyAnalyticsAllowed() === null) {
              if (i + 1 < VERSIONS.length) return load(i + 1);
              log(`could not load Shopify's Customer Privacy API, so Playback waits: ${String(error)}`);
              return;
            }
            report(shopifyAnalyticsAllowed());
          });
        } catch (err) {
          log(`could not load Shopify's Customer Privacy API, so Playback waits: ${String(err)}`);
        }
      };
      load(0);
    }
  }

  return () => {
    stopped = true;
    document.removeEventListener('visitorConsentCollected', onCollected);
  };
}
