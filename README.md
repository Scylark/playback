<p align="center"><a href="README.md">English</a> | <a href="README.ar.md">العربية</a></p>

<div align="center">
  <img src="./assets/playback-logo.png" alt="Playback: a striped popcorn bucket walking and waving, above the word Playback" width="280" />
  <h1>Playback</h1>
  <p><strong>Open-source session replay, heatmaps and product analytics for websites and React Native apps, running in your own Supabase.</strong></p>
  <p><a href="https://playbackux.com"><strong>playbackux.com</strong></a> · Maintained by <a href="https://manual-focus.co.uk">James Vickers</a>.</p>

  <p>
    <a href="https://github.com/Scylark/playback/tags"><img src="https://img.shields.io/github/v/tag/Scylark/playback?color=131313&label=release" alt="latest release" /></a>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-131313" alt="MIT license" /></a>
  </p>
  <p>
    <a href="https://www.producthunt.com/products/recap-10?embed=true&amp;utm_source=badge-featured&amp;utm_medium=badge&amp;utm_campaign=badge-recap-10"><img src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1352288&amp;theme=light" alt="Playback on Product Hunt" width="200" height="43" /></a>
  </p>

  <br />
  <img src="./assets/playback-demo.gif" alt="The Playback dashboard: a phone session replaying with each tap listed beside it, then a tap heatmap and a funnel" width="800" />
  <p><a href="https://playback-dashboard-demo.vercel.app"><strong>Open the live demo</strong></a> · sample data, no sign-up</p>
</div>

<!-- rename:keep-start -->
> **Playback was called Recap until 2.0.0.** Sites and apps set up under the old name keep working: the
> `Recap` global, the `data-recap-private` and `data-recap-mask` markers, the `?recap=` switch and
> what browsers and apps saved under the old name (an opt-out above all) are still read. The database keeps its
> `recap_` table names. See [docs/rename-plan.md](./docs/rename-plan.md).
<!-- rename:keep-end -->

## Try the live demo

**[playback-dashboard-demo.vercel.app](https://playback-dashboard-demo.vercel.app)** is the whole dashboard with sample
data from a made-up shop app and website: replays, heatmaps, funnels and the Install page. Nothing you do there
is saved. To run it yourself, run `npm run demo` in `dashboard/`.


## Get started

| You have | Start here | Time |
| --- | --- | --- |
| A live website, and no developer to hand | [Playback on a live website in 30 minutes](./docs/quickstart-web.md): a free database, a dashboard, then one tag. The dashboard's **Install** page writes the tag for you and says where to paste it in Google Tag Manager, WordPress, Webflow, Shopify, Framer, Squarespace or Wix. | 30 min |
| A coding agent (Claude Code, Cursor, Codex) | Steps 1 to 3 of the same guide, then copy the prompt from the dashboard's **Install → With a coding agent** tab into your agent. | 20 min |
| A React Native or Expo app | Ask your coding agent to follow [AGENTS.md](./AGENTS.md). | 30 min |
| A prototype to test with people, no backend | [Quick start](#quick-start): one script tag, data stays in the browser. | 1 min |

**Heatmaps for websites:** the whole page at its full length for phone, tablet and desktop, drawn from a
recorded visit, with scroll depth, the fold, rage and dead taps, and segments by your own events. See
[docs/heatmaps.md](./docs/heatmaps.md).

Putting Playback on a real product? Read [what we learned doing it](./docs/learnings.md) first: where personal
data hides in recordings, storage sizes, opt-out, Capacitor apps and store labels.

## Why Playback

**Your data stays in your database.** There's no Playback server, account or fee. Sessions go from your site or
app straight to your own Supabase project, where the free plan is enough, and only the people you add to the
dashboard can see them.

**Websites and phone apps in one place.** One script tag for a website, and an SDK for React Native and Expo
apps on iOS and Android. Both send to the same dashboard, with replays, heatmaps and the same analytics.

**Private by default.** Form fields are always masked, typed text is never sent, and anything you mark private
is left out of recordings. Playback sets no cookies, stores no IP addresses and respects Global Privacy Control.
Storage limits keep it inside Supabase's free 500 MB, and old data is deleted after 90 days.

**AI-ready.** **Copy AI summary** turns any session into notes that Claude or ChatGPT can reason about: where
people hesitated, tapped repeatedly or went back and forth, not just raw coordinates. Playback itself sends
nothing to any AI service.

**Your coding agent can install it.** [AGENTS.md](./AGENTS.md) walks Claude Code, Cursor, Codex or Copilot
through every step, including the privacy questions, and the dashboard's Install page writes the prompt for you.

**Still one line for prototypes.** Leave the database out and Playback works the original way: one script tag in a
Claude artefact, Vercel preview, Framer site or plain HTML, with nothing leaving the browser until you export it.

## What Playback captures

- **Click positions** with auto-generated CSS selectors and semantic element labels
- **Scroll depth** per page, with milestone and continuous tracking
- **Navigation flow** — which pages users visited, in what order, for how long
- **Interaction patterns** — hesitation, rapid clicks, backtracking

Everything is processed in the browser. No cookies. No IP addresses. Data stays on the device where the test runs unless you export it or set up a `data-endpoint` (see [Advanced](#advanced)).

## Mobile apps (beta)

Playback now works in production React Native and Expo apps too. Developers add the SDK once; app owners
review real user sessions in a dashboard they host themselves.

- **SDK** in [`sdk-react-native/`](./sdk-react-native): taps, screens, scroll depth, custom events, offline
  queue, consent and sampling. Never records typed text. Can optionally take one picture of each screen
  from your test phone, so heatmaps show what was tapped, and opt-in screen recordings for session replay
  that pause on private screens and while typing.
- **Your own database**: a few SQL files in [`supabase/`](./supabase) set up tables and locked-down access in
  a free Supabase project.
- **Dashboard** in [`dashboard/`](./dashboard): session replay, journeys, tap heatmaps over real screens, screen exit rates,
  one-click AI session summaries and Mixpanel-style analytics (trends, funnels, retention, breakdowns,
  custom events), deployed to your own Vercel or Netlify.

There is no Playback server, account or fee. Point your coding agent at [AGENTS.md](./AGENTS.md) and ask it to
install Playback: the guide walks it through every step, including Apple and Google privacy disclosures
([docs/mobile-privacy.md](./docs/mobile-privacy.md)). To look around first, open the [live demo](https://playback-dashboard-demo.vercel.app) or run
`npm run demo` in `dashboard/`. How it's tested: [docs/testing.md](./docs/testing.md). Try it on
your own phone in about 20 minutes: [docs/try-it-on-your-phone.md](./docs/try-it-on-your-phone.md).

![Playback dashboard: a phone session replayed, paused on a tap, with every step listed beside it](./docs/images/dashboard-session.png)

<p>
  <img src="./docs/images/dashboard-overview.png" alt="Overview: sessions, average length, and how often each screen ends a session" width="49%" />
  <img src="./docs/images/dashboard-heatmap.png" alt="Heatmap of a web page at full length, with the most tapped elements and dead taps" width="49%" />
</p>

## Add Playback to a live website

The web script can send sessions to the same Supabase project and dashboard as your mobile apps, so web,
iOS and Android sit side by side in one set of analytics. It takes about 30 minutes, and the defaults are
made for a public site: you don't need any code of your own around it. Leave `supabase` out and Playback
keeps working the original way, with nothing leaving the browser.

**Step by step, with timings and one-click dashboard deploys: [Playback on a live website in 30
minutes](./docs/quickstart-web.md).** Privacy policy wording and the App Store and Google Play answers are in
[docs/privacy-and-store-labels.md](./docs/privacy-and-store-labels.md).

**1. Database.** Paste [`supabase/setup.sql`](./supabase/setup.sql) into your Supabase project's SQL editor and
press Run (it is every migration in one file, safe to run again), then add yourself as a dashboard admin
([AGENTS.md](./AGENTS.md), Step 1, has the details). Copy the project URL
and the **anon or publishable** key. Never use the `service_role` or `sb_secret_…` key: Playback refuses it,
logs an error and sends nothing.

**2. Paste the script tag** into every page, and change the values:

```html
<script defer
  src="https://cdn.jsdelivr.net/gh/Scylark/playback@v2.0.1/dist/playback.min.js"
  integrity="sha384-uNs8nT2do5tAh/tuPMK6BlvNeLdUt4jEYROolHqEGPzBFkl8cOMbVeiiFMVC5DSB" crossorigin="anonymous"
  data-app-id="my-site"
  data-supabase-url="https://your-project.supabase.co"
  data-supabase-key="sb_publishable_…"
  data-hosts="example.com,*.example.com"
  data-exclude-paths="/account,/admin"
  data-recordings="true"></script>
```

With that tag Playback:

- runs only on `example.com` and its subdomains, and does nothing on `localhost` or preview deploys;
- does nothing on pages whose path starts `/account` or `/admin`;
- shows visitors no researcher panel, shortcut or three-finger hold;
- labels taps only from `aria-label`, `title`, `alt` and similar, never from on-screen text;
- captures nothing when the browser sends [Global Privacy Control](https://globalprivacycontrol.org/);
- does nothing inside an iframe, so a page embedded on another site isn't counted;
- records every visit for replay, with every form field masked, until recordings reach their limit on the
  dashboard's Storage page (300 MB in all and 10 MB per visit to start; visits are still counted after that).
  On a busy site, add `data-record-sample="0.2"` to record one tab in five; only recorded tabs load the recorder.
  Pages left open a long time that change every second (a video or workout player, a game, a live dashboard)
  fill storage with replays nobody watches: list them in `data-record-exclude-paths="/player,/watch"` and
  they're counted but not recorded.

**3. Mark what's private** with the one privacy marker:

```html
<section data-playback-private>Order history, messages, account details</section>
<p>Signed in as <span data-playback-mask>Jo Bloggs</span></p>
```

| Marker | What it does |
| --- | --- |
| `data-playback-private` (or `class="playback-private"`) | Taps on it and everything inside it aren't counted, and it is left out of recordings. On `<html>` or `<body>` it also stops scroll depth for the page |
| `data-playback-mask` (or `class="playback-mask"`) | Its text is never used to label a tap or a heading, and shows as `*` in recordings. Only your own `data-ut-label` can still label a tap inside it |

Form fields are always masked. The older names `data-ut-no-track`, `ut-block` and `ut-mask` keep working.

**4. Consent.** If your visitors must opt in first, add `data-require-consent="true"` and call `Playback.optIn()`
from your cookie banner. On a Shopify store, add `data-shopify-consent="true"` instead: Playback follows the
store's own cookie banner (see [Playback on a Shopify store](./docs/shopify.md)). Either way, give them a way out:

```js
Playback.optIn();   // remembered in this browser
Playback.optOut();  // stops at once, deletes anything not yet sent and the copy kept in this browser; other open tabs follow it
```

**5. Check it.** Open your site with `?playback=on` and the browser console open. Playback logs why it is or isn't
running, what it sends and the size of each recording. Then find the session in the dashboard.

### Test switches

Add one to any address. It is remembered for the tab until the tab closes.

| Address | In this tab |
| --- | --- |
| `?playback=on` | Runs even where `hosts` says no (`localhost`, a preview deploy), logs to the console, and sends the session whatever the sample rate |
| `?playback=record` | The same, and records the page for replay whatever `data-record-sample` says |
| `?playback=off` | Nothing runs: keeps your own visits out of the numbers |
| `?playback=auto` | Clears the switch |

### `Playback.status()`

```js
Playback.status(); // { running: false, recording: false, reason: 'host-not-listed' }
```

`running` says whether Playback is capturing on this page, `recording` whether this tab's page is being
recorded for replay, and `reason` why:

| `reason` | Meaning |
| --- | --- |
| `running` | Capturing |
| `not-started` | `Playback.init()` hasn't run yet |
| `host-not-listed` | This hostname isn't in `hosts` |
| `excluded-path` | This page matches `excludePaths` |
| `gpc` | The browser sends Global Privacy Control |
| `opted-out` | The visitor called `Playback.optOut()` |
| `consent-needed` | `requireConsent` is on and `Playback.optIn()` hasn't been called, or `shopifyConsent` is on and the store's cookie banner doesn't allow analytics (yet) |
| `in-frame` | The page is inside an iframe |
| `secret-key` | The Supabase key is a secret key |
| `switched-off` | `?playback=off` was opened in this tab |

With `debug` on (or `?playback=on`), the reason is also logged once in the console.

### Options

Each script-tag attribute has a matching `Playback.init()` option. "When sending" means sessions go to a
dashboard (`supabase`, `remote` or `Playback.connect()`); without one, the old prototype defaults apply.

| Script tag | `Playback.init()` | Default | What it does |
| --- | --- | --- | --- |
| `data-app-id` | `appId` | the hostname | Name for this site in the dashboard, e.g. `my-shop-web` |
| `data-supabase-url`, `data-supabase-key` | `supabase: { url, anonKey }` | none | Your project URL and anon or publishable key |
| `data-hosts` | `hosts` | everywhere | Hostnames to run on: `example.com` exactly, or `*.example.com` for its subdomains (list both for both). An empty list runs nowhere |
| `data-exclude-paths` | `excludePaths` | none | Path prefixes where nothing runs (`/admin` also covers `/admin/users` and `/admin.html`). `Playback.init()` also takes RegExps |
| `data-recordings="true"` | `recordings` | off | Record pages for replay (see [Recordings](#recordings)) |
| `data-record-sample` | `recordings.sampleRate` | `1` | Share of tabs recorded, `0` to `1` |
| `data-record-canvas` | `recordings.canvas` | off | Record `<canvas>` charts as pictures: `true` for 2 frames a second, or a number |
| `data-session-timeout-minutes` | `sessionTimeoutMs` | 30 minutes | A session ends after this long without activity (page changes, taps, scrolling, custom events), and the next activity starts a new one. Switching tabs and closing the page don't count. Raise it for pages people watch without touching, such as a workout player |
| `data-record-exclude-paths` | `recordings.excludePaths` | none | Path prefixes counted but not recorded: players, games, live dashboards. In a single-page app, recording pauses there and starts again (from a fresh snapshot) when the app leaves. `Playback.init()` also takes RegExps |
| `data-recordings-src` | `recordings.src` | next to `playback.min.js` | Where to load `playback-rrweb.min.js` from |
| `data-recordings-integrity` | `recordings.integrity` | none | Subresource integrity hash for that file |
| `data-mask-text` | `recordings.maskText` | the mask marker | `"true"` replaces all text in replays with `*`, or a CSS selector for the parts to mask |
| `data-require-consent="true"` | `requireConsent` | `false` | Record nothing until `Playback.optIn()` |
| `data-shopify-consent="true"` | `shopifyConsent` | `false` | On a Shopify store: record nothing until the store's cookie banner allows analytics, and stop if the visitor withdraws (see [Playback on a Shopify store](./docs/shopify.md)) |
| `data-panel="true"` | `panel` | off when sending, on otherwise | The researcher panel, its shortcut and touch-hold. `"false"` turns them off everywhere |
| `data-labels` | `labels` | `'attributes'` when sending, `'text'` otherwise | Where tap labels come from (see [Element labelling](#element-labelling)) |
| `data-respect-gpc="false"` | `respectGPC` | `true` when sending | Whether Global Privacy Control stops capture |
| `data-allow-in-frames` | `allowInFrames` | `false` when sending | Run inside iframes |
| `data-debug="true"` | `debug` | `false` | Log to the console. `?playback=on` does it for one tab |
| `data-strip-query-params="false"` | `stripQueryParams` | `true` | Keep query strings in recorded addresses (the hash is always dropped) |
| | `screenName(path)` | the path | The name to count a page under, e.g. `(path) => path.replace(/\.html$/, '')` to count `/plan` and `/plan.html` as one screen. Return nothing to keep the path |

`screenName` (and RegExps in `excludePaths`) need code: add `data-auto-init="false"` to the tag and call
`Playback.init({ screenName })` from your own script once the tag has run (see
[In a Capacitor app](#in-a-capacitor-app) for the pattern). The tag's other settings still apply.

### Recordings

Page recordings use [rrweb](https://github.com/rrweb-io/rrweb) 2.2.2, the version the dashboard plays them
back with. They capture the page's structure and changes rather than pictures, so replays are sharp and
smooth, scrolling and open menus included. What a recording never keeps:

- **Anything typed.** Every form field is masked, hidden and file fields included, and so is every editable
  area (`contenteditable`, `role="textbox"`: chat boxes and rich-text editors).
- **Secrets in addresses.** The page address keeps only its origin and path, and every link, image and CSS
  address on your own site loses its query string and hash too, so a reset or sign-in token in the address
  bar can't reach the database through a `#main` skip link. Addresses on other sites are left as they are.
  (Next.js `/_next/image` and Astro `/_image` addresses keep their size parameters, so images still show.)
- **Token meta tags** (`csrf-token` and similar) lose their content.
- **`data-playback-private` parts**, which are left out entirely.

If one of your own `data-mask-text` or `blockSelector` selectors is invalid, Playback logs an error and doesn't
record that page, rather than recording without your privacy markers. The recorder file is checked against
the hash built into `playback.min.js`, so a changed `playback-rrweb.min.js` next to it is refused. A module build
ignores any `window.rrweb` already on the page unless you set `recordings: { useGlobalRrweb: true }`.

With the script tag, `data-recordings="true"` is all it takes: a tab that is sampled in loads
`playback-rrweb.min.js` (rrweb's recorder, about 23 kB gzipped) from the same folder as `playback.min.js`, and
other tabs never load it. If you host `playback.min.js` yourself, put `playback-rrweb.min.js` from `dist/` next
to it. If the recorder can't load (a Content-Security-Policy that doesn't allow the folder, for example),
Playback carries on without replays and says why in debug mode.

In debug mode Playback logs the size of each full page snapshot and warns above 2 MB: above 2.5 MB recordings
stop for that session, so mark large parts `data-playback-private`. Recordings need
`supabase/migrations/*_recap_dom.sql`. Try them with the test shop in
[`examples/web-test-shop/`](./examples/web-test-shop).

### With a bundler

`npm install playback-ux` (which installs rrweb 2.2.2 with it). Importing the module starts nothing until you call
`Playback.init()`:

```js
import Playback from 'playback-ux';
import { record } from 'rrweb'; // or recordings: { src: '/playback-rrweb.min.js' }, copied from playback-ux/dist, to load it only in sampled tabs

Playback.init({
  appId: 'my-site',
  supabase: { url: 'https://your-project.supabase.co', anonKey: 'sb_publishable_…' },
  hosts: ['example.com', '*.example.com'],
  excludePaths: ['/account', /^\/orders\/\d+/],
  recordings: { record }, // every visit; add sampleRate: 0.2 to record one tab in five
  screenName: (path) => path.replace(/\.html$/, ''),
});
Playback.track('signed_up', { plan: 'pro' }); // custom events for funnels
```

Without `record` or `src`, a module build can't find the recorder, and debug mode says so.

### On a Shopify store

Paste the tag into your theme's `layout/theme.liquid` with `data-shopify-consent="true"`, and add the
checkout pixel to Shopify's Customer events, so checkout steps and orders are counted too. The dashboard's
Install page writes both: tick **Shopify store**. [Playback on a Shopify store](./docs/shopify.md) has the
steps, what the pixel sends and how to test it.

### In a Capacitor app

Inside a Capacitor app the page's hostname is `localhost` by default, so `hosts` leaves the app out, like
your own development server. To count the app as well, add `data-auto-init="false"` to the tag and decide
in your own script:

```html
<script>
  // After the deferred Playback tag has run.
  document.addEventListener('DOMContentLoaded', () => {
    const inApp = window.Capacitor?.isNativePlatform?.() === true;
    Playback.init({ hosts: inApp ? ['localhost'] : ['example.com', '*.example.com'] });
  });
</script>
```

The same pattern passes `screenName` or RegExp `excludePaths`.

<!-- rename:keep-start -->
### Upgrading to 2.0.1

Update the tag's version and its `integrity` hash (above); self-hosted, copy `playback.min.js` from the release
(`playback-rrweb.min.js` is unchanged). Playback is on npm from this release: `npm install playback-ux`.

- Fixed: importing `playback-ux` where there is no browser, such as server rendering in Next.js, threw
  `history is not defined`. It now loads anywhere, and nothing runs until `init()`.
- Fixed: `require('playback-ux')` failed, because Node read the CommonJS build as an ES module. The builds are
  now `dist/playback.cjs` and `dist/react.cjs`.
- Fixed: `playback-ux/react` imported a file the package doesn't have. It now imports `playback-ux`.

### Upgrading to 2.0.0: Recap is now Playback

Update the tag's address, version and `integrity` hash (above): the files are now `playback.min.js` and
`playback-rrweb.min.js`. Self-hosted, copy **both** from the release. A copy kept as `recap.min.js` looks for
`recap-rrweb.min.js` next to it, so either keep both old file names or use both new ones.

- Nothing else has to change. The `Recap` global (and `Recap.Recap`), the `data-recap` attribute, the
  `data-recap-private` and `data-recap-mask` markers, `class="recap-private"`, `?recap=on` and what browsers saved
  under the old names (the session, the anonymous id and above all an opt-out) all still work. Use the new names
  in new code.
- With a bundler the package is now `playback-ux`: `npm install playback-ux`, then
  `import Playback from 'playback-ux'`. To keep `import Recap from 'recap-ux'` for now, install it under the old name:
  `npm install recap-ux@npm:playback-ux`. The old export names are still there.
- React Native: the package is now `@playback-ux/react-native`, with `PlaybackProvider`, `playback.track()` and so on. The old
  names are still exported, and the queue, install id and opt-out saved under the old name carry over. To keep
  importing from `@recap-ux/react-native`, keep that as the dependency's name:
  `npm install @recap-ux/react-native@npm:@playback-ux/react-native`.
- Shopify: paste the new checkout pixel from the dashboard's Install page. The old one still honours opt-outs,
  but its checkout steps show as a separate session.
- The database is unchanged: its `recap_` tables and functions keep their names, and there is no SQL to run.
<!-- rename:keep-end -->

<!-- rename:keep-start: earlier releases, under the old names -->
### Upgrading to 1.4.0

Update the tag's version and its `integrity` hash (above); self-hosted, copy `recap.min.js` from the release
(`recap-rrweb.min.js` is unchanged).

- New: Shopify stores. `data-shopify-consent="true"` (or `shopifyConsent: true`) follows the store's own
  cookie banner through Shopify's Customer Privacy API, and a checkout pixel from the dashboard's Install
  page counts checkout steps and orders. See [Recap on a Shopify store](./docs/shopify.md).
- Nothing changes for sites that don't set it.

### Upgrading to 1.3.4

Update the tag's version and its `integrity` hash (above); self-hosted, copy `recap.min.js` from the release
(`recap-rrweb.min.js` is unchanged).

- Fixed: when a session ended after a pause while uploads were failing (offline, say), the events and
  recording it hadn't sent yet were lost. Its sender now keeps trying, under that session's id, until they
  have gone, and `Recap.optOut()` deletes them too. Found by Codex reviewing a real install.

### Upgrading to 1.3.3

Update the tag's version and its `integrity` hash (above); self-hosted, copy `recap.min.js` from the release
(`recap-rrweb.min.js` is unchanged).

- Fixed: a session now ends after 30 minutes without activity, and the next tap, scroll, page change or
  custom event starts a new one on the page the visitor is on. Before, a website session lasted as long as
  the tab was open: a tab left open overnight made a 28-hour session, and closing it hours later stretched
  the session to then. `data-session-timeout-minutes` (`sessionTimeoutMs`) changes the 30 minutes.

### Upgrading to 1.3.2

Update the tag's version and both `integrity` hashes (above); self-hosted, copy both files from the release.

- New: `data-record-exclude-paths` (`recordings.excludePaths`) counts pages but doesn't record them, for
  pages left open a long time that change every second. One real workout player filled its 10 MB visit
  limit in 15 minutes.

### Upgrading to 1.3.1

A privacy and security release. Update the tag's version and both `integrity` hashes (above), and if you
host the files yourself, copy **both** `recap.min.js` and `recap-rrweb.min.js` from the same release: the
recorder is now checked against a hash built into `recap.min.js`, and an older or newer one is refused.

- Recordings mask editable areas (chat boxes, rich-text editors), hidden and file fields, and token meta
  tags, and strip query strings and hashes from addresses on your own site, not just the page address.
- An invalid `data-mask-text` or `blockSelector` stops recording that page (with a console error).
- `labels: 'attributes'` no longer follows `aria-labelledby`, and tap selectors skip element ids that look
  like personal data (an `@`, or three digits in a row).
- `track()` drops events whose properties can't be sent or are over 8 KB, instead of stalling the queue.
- Opting out ends the session in this tab; opting back in starts a new one.
- A module build ignores a `window.rrweb` already on the page unless `recordings.useGlobalRrweb` is true.

### Upgrading from 1.2

- **Breaking:** once sessions go to a dashboard, the researcher panel, its shortcut and its touch-hold are
  off unless you set `panel: true` (`data-panel="true"`). `panel: false` still turns them off everywhere.
- Also once sending, Global Privacy Control stops capture (`respectGPC: false` to change that), nothing
  runs inside an iframe (`allowInFrames: true`), and a secret Supabase key is refused.
- Recordings load rrweb on their own: you can drop the rrweb `<script>` you added before Recap's.
- With the script tag, `window.Recap` is now the API itself, so `Recap.init()`, `Recap.optIn()` and
  `Recap.status()` work as written here. `Recap.Recap` and `Recap.default` still work too.
- Recorded page addresses no longer include the query string (unless `stripQueryParams: false`) or the hash.
<!-- rename:keep-end -->

## Quick start

Add one line to any prototype:

```html
<script defer src="https://cdn.jsdelivr.net/gh/Scylark/playback@v2.0.1/dist/playback.min.js"
  integrity="sha384-uNs8nT2do5tAh/tuPMK6BlvNeLdUt4jEYROolHqEGPzBFkl8cOMbVeiiFMVC5DSB" crossorigin="anonymous"></script>
```

That's it. Playback starts recording silently. When you're ready to review, press `Alt+Shift+Y` to open the researcher panel.

## AI analysis export

Click **"Export for AI"** in the researcher panel to get a structured JSON summary optimised for LLM analysis. Paste it into Claude with the included prompt template to get a full UX analysis covering friction points, navigation patterns, accessibility observations, and specific recommendations.

The summary is a human-readable narrative of the session, not raw coordinates — an AI can reason about *"Participant hesitated for 12 seconds, then clicked an unlabelled element three times in rapid succession before backtracking"* in a way it never could with a dump of `pageX`/`pageY` values.

## In-person moderated tests

When you're testing in person and need to add another participant, open the same prototype in a new browser tab. Playback creates a new session per tab, so each participant is captured separately.

On a phone or tablet there's no keyboard for `Alt+Shift+Y` — hold **three fingers** on the screen for about **1.5 seconds** instead. It's a deliberately "hidden" gesture (no on-screen button), so it never shows up as something for the participant to notice or tap.

The researcher panel now includes:

- A `Session` help icon directly beside the label
- A hover/focus tooltip with: "To add another participant, open this prototype in a new tab."
- An `Open in new tab` shortcut inside the tooltip

A ready-to-run moderated validation script lives at [`examples/in-person-usability-validation.md`](./examples/in-person-usability-validation.md).

## Configuration

All options are `data-*` attributes on the script tag. The settings for sending to a dashboard, and the
live-site gate, are under [Add Playback to a live website](#options).

| Attribute | Default | Description |
|-----------|---------|-------------|
| `data-session-name` | auto | Label for this session, e.g. `"participant-04"` |
| `data-show-panel` | `"false"` | Show researcher panel on load |
| `data-panel` | `"true"`, or `"false"` with Supabase | The researcher panel, its shortcut and the touch-hold. `"false"` turns them off; `"true"` keeps them on when sessions also go to a dashboard |
| `data-shortcut` | `"alt+shift+y"` | Keyboard shortcut for the researcher panel. Format: modifiers and one key joined by `+`, e.g. `"ctrl+shift+y"`. `"false"` for none |
| `data-labels` | `"text"`, or `"attributes"` with Supabase | Where tap labels come from: `"text"`, `"attributes"` or `"none"` (see [Element labelling](#element-labelling)) |
| `data-require-consent` | `"false"` | Record nothing until the page calls `Playback.optIn()` |
| `data-shopify-consent` | `"false"` | On a Shopify store: follow the store's cookie banner (see [Playback on a Shopify store](./docs/shopify.md)) |
| `data-auto-init` | `"true"` | `"false"` waits for the page to call `Playback.init()`, with the tag's settings underneath |
| `data-playback` | none | Marks this tag as Playback's, if you renamed the file. It marks nothing on the page: the privacy markers are `data-playback-private` and `data-playback-mask` |
| `data-supabase-url` | none | Your Supabase project URL. With `data-supabase-key`, sessions also go to the Playback dashboard (see [Add Playback to a live website](#add-playback-to-a-live-website)) |
| `data-supabase-key` | none | Your Supabase **public anon or publishable key**. A `service_role` or `sb_secret_` key is refused |
| `data-app-id` | page hostname | Name for this site in the dashboard, e.g. `my-shop-web` |
| `data-app-version` | none | Your site's version, shown in the dashboard |
| `data-recordings` | `"false"` | With Supabase set: record pages for replay in the dashboard. Tabs sampled in load `playback-rrweb.min.js` from next to `playback.min.js` |
| `data-mask-text` | none | With recordings: `"true"` replaces all text in replays with `*`, or a CSS selector for the parts to mask |
| `data-hosts`, `data-exclude-paths`, `data-respect-gpc`, `data-allow-in-frames`, `data-record-sample`, `data-record-canvas`, `data-record-exclude-paths`, `data-session-timeout-minutes`, `data-recordings-src`, `data-recordings-integrity`, `data-debug` | | See [Options](#options) |
| `data-endpoint` | none | URL to POST captured events to in batches (see [Advanced](#advanced)) |
| `data-strip-query-params` | `"true"` | Remove query strings from recorded URLs. Set to `"false"` to keep them |
| `data-touch-trigger` | `"true"` | Hold 3 fingers on screen to open/close the panel on touch devices |
| `data-touch-trigger-fingers` | `3` | Number of simultaneous touch points required |
| `data-touch-trigger-hold-ms` | `1500` | Hold duration (ms) before the panel toggles |

### Keyboard shortcut not working

The shortcut is matched on the physical key, but another app can still claim the key combination before the browser sees it. If `Alt+Shift+Y` does nothing:

- **Browser extensions:** open `chrome://extensions/shortcuts` in Chrome and look for the same combination. Clear it or change it there.
- **Other apps:** check any global hotkey tools, such as dictation, screen recording or launcher apps.
- **Windows:** `Alt+Shift` is the default keyboard-language switch. If your system uses it, pick a different shortcut.

To use a different key, set `data-shortcut` on the script tag, for example `data-shortcut="ctrl+shift+y"`.

## Element labelling

A tap is counted on the element it was aimed at: the closest button, link, form control, element with a
clickable role, or element with `data-ut-label`. A tap on an icon inside a button is a tap on the button.

Playback labels it from, in order: `data-ut-label`, `aria-label`, `aria-labelledby`, `title`, `alt`, the visible text
(first 50 characters) and `placeholder`. The `labels` setting limits that: `'text'` uses them all,
`'attributes'` everything except the visible text and `aria-labelledby` (which points at visible text), and
`'none'` only `data-ut-label`. It defaults to `'text'`
while data stays in the browser and `'attributes'` once sessions go to a dashboard. For ambiguous elements,
add explicit labels:

```html
<button data-ut-label="Submit assessment">Save</button>
<div data-ut-label="Filter panel">...</div>
```

To keep sensitive things out, use the privacy marker and the mask marker:

```html
<section data-playback-private>No taps counted, and left out of recordings</section>
<span data-playback-mask>Never used in labels, and masked in recordings</span>
```

`data-playback-private` (or `class="playback-private"`) covers everything inside it; on `<html>` or `<body>` it also
stops scroll depth. Inside `data-playback-mask` (or `class="playback-mask"`), only `data-ut-label` can label a tap:
never `aria-label`, `title`, `alt`, `aria-labelledby`, `placeholder` or text. The older names keep working:
`data-ut-no-track` and `ut-block` mean the same as `data-playback-private`, and `ut-mask` the same as
`data-playback-mask`.

## Advanced

### Sending events to your own server

Set `data-endpoint` on the script tag to a URL you control. Playback then posts captured events to that URL in batches, using `navigator.sendBeacon` with a `fetch` fallback. Nothing is sent unless this option is set, and the endpoint receives the same data the panel shows.

### Web sessions in the dashboard

If you use the Playback dashboard for a mobile app (see [Mobile apps](#mobile-apps-beta)), the web library can send to the same Supabase project: see [Add Playback to a live website](#add-playback-to-a-live-website). Pages, clicks, scroll depth and tab switches appear in the dashboard with platform `web`. Typed text is never captured. Without Supabase settings nothing changes: the panel and local storage work as they always have.

## Development

```bash
git clone https://github.com/Scylark/playback.git
cd playback
npm install
npm run dev          # Watch mode with example page
npm test             # Run unit tests
npm run build        # Build dist/ bundles
```

Project structure and architecture details are in [`ARCHITECTURE.md`](./ARCHITECTURE.md).

## Security

How Playback is protected, the settings every owner should check, and what someone holding your public key can
and can't do: [docs/security.md](./docs/security.md). Report problems privately through a
[security advisory](https://github.com/Scylark/playback/security/advisories/new).

## Contributing

Contributions welcome. Please read [`CONTRIBUTING.md`](./CONTRIBUTING.md) before opening a pull request. For significant changes, open an issue first to discuss what you'd like to change.

## Licence

The code is MIT. See [LICENSE](./LICENSE). The popcorn mascot isn't covered by that licence: it's stock artwork licensed
from Vecteezy for Playback's own use, so please don't reuse it in other projects.

---

<div align="center">
  <sub>Built with care for designers who want to ship better prototypes.</sub>
</div>
