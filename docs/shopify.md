# Playback on a Shopify store

Playback counts a Shopify store's own pages with the usual script tag, and its checkout with a small custom
pixel. Both send to the same database and dashboard as everything else. The dashboard's **Install** page
writes both for you: tick **Shopify store**.

| Pages | What Playback sees | From |
| --- | --- | --- |
| Home, collections, products, cart, search, blog and other pages | Page views, taps, scroll depth, replays and heatmaps | The tag in your theme |
| Checkout, thank-you and order status pages | Page views and each checkout step as an event | The checkout pixel |

There are no taps, replays or heatmaps of the checkout. Shopify doesn't let any outside script run there,
and pixels run in a sandboxed frame that can't see the page. The pixel's events are enough for a funnel from
a product page to an order, though: a product page, then `checkout_started`, then `checkout_completed`.

## 1. The tag, in your theme

1. On the Install page, tick **Shopify store** and enter your store's addresses: your own domain and your
   `.myshopify.com` address. Keep `/account` in **Pages to skip**.
2. In Shopify, **Online Store → Themes → ⋯ → Edit code**, open `layout/theme.liquid` and paste the tag just
   before `</head>`.

The tag carries `data-shopify-consent="true"`, so Playback follows your store's cookie banner through Shopify's
[Customer Privacy API](https://shopify.dev/docs/api/customer-privacy). Nothing is recorded or kept in the
browser until Shopify allows analytics for the visitor. Where no consent is needed, Shopify allows it at
once. Where it is, Playback starts when the visitor accepts in the banner, on the page they're on. If they
decline, or change their mind later, Playback stops and deletes anything it hasn't sent. Playback asks Shopify's
API, never its cookies, as Shopify requires. `Playback.optOut()` still works on top.

With a bundler (a Hydrogen or other headless store), pass `shopifyConsent: true` to `Playback.init()`. It needs
`window.Shopify` with the Customer Privacy API on the page; without it, Playback waits and records nothing.

Don't paste the tag into **Customer events**: the tag needs the page itself, which pixels can't see.

## 2. The checkout pixel

1. In Shopify, **Settings → Customer events → Add custom pixel**. Name it Playback.
2. Under **Customer privacy**, set **Permission** to **Required** with only **Analytics** ticked (new pixels
   also tick Marketing: untick it). Under **Data sale**, choose the option that says the data doesn't qualify
   as a data sale: it goes to your own database.
3. Copy the pixel from the Install page, replace the code box's contents with it, then **Save** and
   **Connect**.

What it sends, all under the session's `/checkout`, `/checkout/thank-you` or `/order-status` screen:

| Event | When |
| --- | --- |
| A page view | The checkout, thank-you or order status page opens. Their addresses hold checkout tokens, so they're sent under these fixed names |
| `checkout_started` | The visitor reaches checkout |
| `checkout_contact_info_submitted`, `checkout_address_info_submitted`, `checkout_shipping_info_submitted` | Each step is completed |
| `payment_info_submitted` | Payment details are submitted |
| `checkout_completed` | The order is placed (once per checkout, usually on the thank-you page) |

Each step has `items` (lines in the checkout), `quantity` (items in all), `value` (the total), `currency` and
`source: "shopify"`. Never the customer's name, email, phone, address, discount codes, the order number or
the checkout's address.

The pixel follows the same choices as the tag: it sends nothing without analytics consent, after
`Playback.optOut()`, with Global Privacy Control on, or for a session the tag's sample rate left out.

**One visit, storefront to order.** The pixel reads the tab's Playback session through Shopify's
`browser.sessionStorage`. When the checkout is on the same domain as the pages before it, in the same tab,
it continues that session. Otherwise (the visitor shopped on the `.myshopify.com` address, say, or came
back after more than 30 minutes) it starts a new one, which the visitor's next store pages continue. The two
still share the browser's anonymous visitor id.

## 3. Check it

1. Open your store with `?playback=on` and the console open. Playback logs whether it's running and, if not, why
   (`Playback.status()` says the same). In a region where consent is needed, it waits for the banner.
2. Place a test order: a development store's test gateway, or Shopify Payments in test mode. The visit
   should show `/checkout`, the checkout steps and `checkout_completed` in the dashboard.
3. To see what the pixel sends, set `"debug": true` in its settings at the top of the code, save, and watch
   the browser console during a test checkout. Set it back afterwards.

Then update your privacy policy: the wording in [privacy and store labels](privacy-and-store-labels.md)
covers it.
