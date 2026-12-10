<!-- rename:keep-file: this plan describes the old and new names, so the rename script leaves it alone. -->

# Renaming Recap to Playback

Playback was called Recap until 2.0.0. The web script started as the MIT-licensed `recap-ux`, whose author
keeps the Recap name, and his copyright line stays in `LICENSE`.

This note records how the rename was done and what still works under the old names. Applying a name is one
command and a review. Playback 2.0.0 used
`node scripts/rename.mjs Playback --package playback-ux --rn-package @playback-ux/react-native --repo Scylark/playback --demo-host playback-dashboard-demo.vercel.app --release 2.0.0 --rn-release 0.4.0`. Below,
`NEWNAME` is the name as people write it (also the browser global) and `newname` is the lower-case slug.

```bash
node scripts/rename.mjs NEWNAME --release 2.0.0 --rn-release 0.4.0
```

Options: `--slug` (default: the name in lower case), `--package` (npm name of the web script, default the
slug), `--rn-package` (default `@newname/react-native`), `--repo owner/name` (once the GitHub repository is
renamed), `--demo-host` (once the demo's Vercel project is renamed), `--home-url` (where the researcher
panel's help button points, default the repository's README), `--dry-run`. `node scripts/rename.mjs --help`
lists them all.

## How it works

Every name a site, an app or a visitor's browser sees is now built from one place:

| File | Holds |
| --- | --- |
| `src/brand.ts` | `BRAND` (name, global, slug, npm package, home URL) and `LEGACY` (the names used before) |
| `src/names.ts` | Names derived from those: console prefix, script attributes, privacy-marker selectors, file names, rrweb's global |
| `src/storage/keys.ts` | Reading and writing browser storage under the current and earlier names |
| `sdk-react-native/src/brand.ts` | The same for the React Native SDK (a test checks it agrees with `src/brand.ts`) |
| `dashboard/src/lib/brand.ts` | Re-exports `src/brand.ts` for the dashboard, the Install page and the Shopify pixel |

The rename script:

1. Sets `BRAND` to the new values and moves the old ones to the front of `LEGACY`, so everything listed
   there keeps being recognised.
2. Renames the name everywhere else in code, docs, examples, tests and package names, in one pass, so
   nothing is renamed twice. `Recap` → `NEWNAME`, `recap` → `newname`, `RECAP` → `NEWNAME` in upper case,
   `Recap UX` → `NEWNAME`, `recap-ux` → the new package, `@recap-ux/react-native` → the new SDK package.
3. Leaves alone: the database (`recap_*` tables and functions, migration files, `supabase/tests/`),
   `LICENSE` files, artwork in `assets/`, the IndexedDB name `recap-sessions`, links to earlier releases,
   Google's reCAPTCHA, Tony's recap-ux.com, the Product Hunt listing (`recap-10`), the demo's host and Vercel
   project (until `--demo-host`), and the repository (until `--repo`; GitHub redirects the old one).
4. Honours markers in files: `rename:keep-file` (first lines), `rename:keep-start` … `rename:keep-end`,
   `rename:drop-start` … `rename:drop-end`, and inline `<!-- rename:keep -->…<!-- /rename:keep -->` and
   `<!-- rename:drop -->…<!-- /rename:drop -->`. `<!-- rename:note -->` (README, AGENTS.md) becomes a
   short "NEWNAME was called Recap" note, and `<!-- rename:upgrade -->` (README) becomes the
   "Upgrading to 2.0.0" section.
5. Keeps the old export names as deprecated aliases at the end of each public entry point (`src/index.ts`,
   `src/react.tsx`, `sdk-react-native/src/index.ts`), read with the TypeScript compiler before renaming.
6. Rebuilds `supabase/setup.sql` (only its header text changes) and `dist/` under the new file names.
7. With `--release`, bumps the versions and points every copy of the script tag (README, AGENTS.md,
   docs, the Install page) at the new tag with the new file's `sha384` hash. `--release` is required
   (or `--no-release` to try the script out), because the docs' tags use the new attribute names, which
   only the new release reads.

It refuses to run on a checkout with uncommitted changes (`--force` overrides), so the result is one diff
to review.

## Inventory

Risk is what goes wrong for an existing install if the compatibility layer fails: **high** means
privacy (an opt-out lost, private content recorded), **medium** means an install stops sending data,
**low** means cosmetic or developer-only.

### Web script: what sites see

| Old | New | Compatibility | Risk |
| --- | --- | --- | --- |
| `window.Recap` | `window.NEWNAME` | Old global is set to the same object. `NEWNAME.Recap` and `NEWNAME.default` also work, so `Recap.Recap.connect()` (WattPlan) still works. Checked on the built file. | Medium |
| `Recap.init / track / optIn / optOut / status / connect` | Same methods | Reached through either global | Medium |
| Module exports `Recap`, `RecapConfig`, `RecapStatus`, `RecapStatusReason`; React `Recap`, `RecapComponent`, `RecapProps` | `NEWNAME`, `NEWNAMEConfig` … | `export { NEWNAME as Recap }` and type aliases at the end of `src/index.ts` and `src/react.tsx` | Low |
| `<script data-recap …>` marker attribute | `data-newname` | Both found. The script also finds itself by its old file name (`recap.min.js`) or package (`recap-ux`) in the address. | Medium |
| `data-recap-private`, `class="recap-private"` | `data-newname-private`, `newname-private` | Both are excluded from taps and recordings (selectors built for every name). `data-ut-no-track` and `ut-block` still work. | **High** (tested) |
| `data-recap-mask`, `class="recap-mask"` | `data-newname-mask`, `newname-mask` | Both masked; `ut-mask` still works | **High** (tested) |
| `?recap=on / record / off / auto` | `?newname=…` | Both read; the new one wins if both are in the address. A saved `recap-switch` is still read. | Low |
| `[Recap]` console prefix, `Recap:` errors | `[NEWNAME]` | None: only the text changes | Low |
| Researcher panel ids and classes `recap-panel-*`, `data-recap-panel`, scroll sentinel `data-recap-sentinel` | `newname-…` | None: internal DOM. A site that styled the panel by these names would need to update. | Low |
| `recap:participant-guidance` DOM event | `newname:participant-guidance` | Dispatched under every name | Low |
| Export downloads `recap-export-…`, `recap-session-…`, `recap-ai-summary-…`, `recap-flow-…` | `newname-…` | None: file names only | Low |
| Panel help button and journey-diagram footer: www.recap-ux.com (Tony's site) | `BRAND.homeUrl`, default the repository README | None needed | Low |

### Built files and CDN

| Old | New | Compatibility | Risk |
| --- | --- | --- | --- |
| `dist/recap.min.js`, `recap-rrweb.min.js`, `recap.esm.js`, `recap.cjs.js` | `dist/newname.*` | Files at earlier tags stay where they are. A copy of the new build kept under the old name looks for `recap-rrweb.min.js` next to it, so either keep both old names or use both new ones. | Medium |
| rrweb bundle's global `RecapRrweb` | `NEWNAMERrweb` | Both looked for | Low |
| `https://cdn.jsdelivr.net/gh/Scylark/recap@v1.x.y/dist/recap.min.js` | `…@v2.0.0/dist/newname.min.js` | Pinned old URLs keep serving, also after a repository rename (see jsDelivr below) | Medium |
| `RECAP_WEB` in `dashboard/src/lib/install.ts` | `NEWNAME_WEB` | Moved to the new tag and hash by `--release` | Low |

### Packages

| Old | New | Compatibility | Risk |
| --- | --- | --- | --- |
| `recap-ux` (web; Tony's npm name) | `newname` (`--package`) | Not automatic: `import Recap from 'recap-ux'` needs the package installed under its old name, `npm install recap-ux@github:Scylark/recap#v2.0.0` (tested: npm puts it in `node_modules/recap-ux`). Old export names are aliased. | Medium |
| `@recap-ux/react-native` | `@newname/react-native` (`--rn-package`) | Same: keep the old name as the dependency key, `npm install @recap-ux/react-native@file:./vendor/recap-react-native`. Old exports (`RecapProvider`, `recap`, `useRecapScreen`, `useRecapScroll`, `recapPress`, `RecapPrivate`, `RecapModal`, `RecapCore`, types) are aliased. | Medium |
| Version 1.4.0 (web), 0.3.1 (SDK) | 2.0.0, 0.4.0 suggested | Major (minor for the 0.x SDK) because package and file names change | Low |

### Browser storage (web script)

| Old | New | Compatibility | Risk |
| --- | --- | --- | --- |
| localStorage `recap-consent` | `newname-consent` | Read under every name: `denied` under any name wins over `granted` under another. Written under every name, so an older script or pixel on the same site sees the same choice. A storage event under any name is followed. | **High** (tested) |
| localStorage `recap-remote-anon` | `newname-remote-anon` | Read new, then old (and copied to the new name). `optOut()` removes it under every name. | **High** (tested) |
| sessionStorage `recap-session-id`, `recap-session-name`, `recap-switch`, `recap-remote-start`, `-uploaded`, `-sampled`, `-rec`, `-active` | `newname-…` | Read new, then old (and copied). Removals clear every name. A visit that spans the upgrade stays one session. | Medium |
| localStorage `recap-participant-guidance-metrics` | `newname-…` | Read new, then old | Low |
| IndexedDB `recap-sessions` | **Kept** | Not renamed: it holds the browser's local copy of sessions, and renaming would need a data migration. WattPlan deletes it by this name. | — |

### Browser storage (React Native SDK, AsyncStorage)

| Old | New | Compatibility | Risk |
| --- | --- | --- | --- |
| `recap:consent` | `newname:consent` | `denied` under any name wins; written under every name | **High** (tested) |
| `recap:queue` | `newname:queue` | Read old if the new one is empty, then moved (old removed). Dropped if consent is denied. | Medium |
| `recap:install`, `recap:shots` | `newname:…` | Read new, then old. `optOut()` removes the install id under every name. | Low |

### Dashboard and Shopify

| Old | New | Compatibility | Risk |
| --- | --- | --- | --- |
| Dashboard prefs `recap:app`, `recap:days` …, `recap-sessions-order` | `newname:…` | Read old if new is missing; written new | Low |
| Install page tag `<script defer data-recap …>` | `data-newname` | Generated from `BRAND` | Low |
| Shopify checkout pixel reading `recap-consent`, `recap-session-id`, `recap-remote-*` | Reads and writes under every name | The new pixel works with old or new storefront scripts. An **old** pixel already pasted into Shopify still honours opt-outs (consent is written under every name), but checkout steps can show as a separate session until the new pixel is pasted. | Medium |
| Page title, headings, login text | NEWNAME | Renamed by the script | Low |

### Docs, examples, scripts, environment

| Old | New | Compatibility | Risk |
| --- | --- | --- | --- |
| README, AGENTS.md, `docs/`, CONTRIBUTING, ARCHITECTURE, BACKLOG, examples | NEWNAME | Earlier "Upgrading to 1.x" sections kept as written. The recap-ux.com paragraph and the note about Tony's npm releases are dropped. A note says what the product was called and what still works. | Low |
| `EXPO_PUBLIC_RECAP_SUPABASE_URL / _ANON_KEY` (docs, Expo example) | `EXPO_PUBLIC_NEWNAME_…` | None needed for installs (the names are in each app's own code). Local `.env` files of the example apps need the new names. | Low |
| `VITE_RECAP_SUPABASE_*` (web test shop), `VITE_RECAP_DEMO` (set in `dashboard/package.json`), `RECAP_TEST_PG` (tests and CI, set inline) | `…NEWNAME…` | Renamed everywhere they're set | Low |
| Dashboard `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Unchanged | Deployed dashboards need no new settings | — |
| `scripts/rrweb-integrity.mjs`, `scripts/build-setup-sql.mjs` | Renamed paths and header | Internal | Low |
| GitHub `Scylark/recap` | `--repo` | GitHub redirects the old address (web, git, tags) | Medium |
| Demo `recap-dashboard-demo.vercel.app`, Vercel project `recap-demo` | `--demo-host` | Kept until James renames them in Vercel | Low |
| Product Hunt `recap-10` | Kept | James updates the listing | — |
| Artwork `assets/recap-*.png`, demo GIF, launch images | Kept | Show the old name until redrawn | Low |

### Database: kept

`recap_*` tables, functions (`recap_ingest`, `recap_members`, …), policies, storage settings and the
migration file names keep their names. Renaming them would break every install: the SDK and web script
call `recap_ingest`, and each owner's database already has these objects. Only the comments at the top of
`supabase/setup.sql` and its closing "… is set up" row change. No SQL message mentions the product name.

## Compatibility design

- **New names first, old names still accepted.** Everything listed in `LEGACY` keeps working for at least
  one major release. The old global and export aliases can go in a later major; the storage names should
  stay (reading a few more keys costs nothing, and dropping a name forgets the opt-outs saved under it).
- **An opt-out is never lost.** Consent is read under every name and `denied` anywhere wins; it is
  written under every name; `optOut()` removes the anonymous id under every name. Tests cover each case
  in `tests/rename-compat.test.ts`, `sdk-react-native/tests/rename-compat.test.ts` and
  `dashboard/tests/rename-compat.test.ts`. They run against a dummy brand (`Dummy`, with `recap` as the
  legacy name), so they test the compatibility layer today, and check after the real rename that the
  old names are listed in `LEGACY`.
- **Other storage moves on read.** A value found only under an old name is copied to the new name (the
  React Native queue is moved), so sessions, anonymous ids and saved settings carry over without a
  migration step.
- **Generated code moves with it.** The Install page's tag and the Shopify pixel are built from `BRAND`.
  The pixel reads and writes under every name, because a store may run an older storefront script.
- **The database doesn't move.**

## jsDelivr after a repository rename

Checked on 10 December 2026, read-only, with a repository that was renamed (zeit → vercel):

- `cdn.jsdelivr.net/gh/zeit/next.js@v9.0.0/package.json` serves the file (200, cache miss, so fetched
  fresh through GitHub's redirect), the same as `gh/vercel/next.js@v9.0.0/…`.
- `cdn.jsdelivr.net/gh/zeit/swr/package.json` (no version) serves the latest release of `vercel/swr`.

So after `Scylark/recap` is renamed, every pinned `…/gh/Scylark/recap@v1.x.y/dist/recap.min.js` keeps
loading the same bytes, and its `integrity` hash still matches. This holds only while GitHub's redirect
does: **never create a new repository at `Scylark/recap` after the rename**, or old URLs start serving
from it. Unversioned URLs (`gh/Scylark/recap/dist/recap.min.js`) would follow the latest tag and find no
`recap.min.js` there; the docs have always pinned a version, but anyone who dropped it would break.

## Not backward compatible

- Importing the package by its old name (`recap-ux`, `@recap-ux/react-native`) after upgrading, unless
  it is installed under the old name (see Packages).
- A self-hosted copy that mixes names or releases (new `newname.min.js` with an old
  `recap-rrweb.min.js`): the recorder's hash check refuses it and recordings stop. Copy both files.
- Unversioned jsDelivr URLs (above).
- The console prefix, researcher panel DOM names and export file names change.
- Code outside Recap that reads or deletes Recap's storage by name. WattPlan's analytics switch calls
  `optOut()` (which clears every name) and reads `recap-consent` (still written), so it keeps working,
  but its direct delete of `recap-remote-anon` should also delete `newname-remote-anon` when it next changes.
- Privacy policies and store labels that list storage names (`recap-consent`, `recap-remote-anon`) should
  list the new names too. `docs/privacy-and-store-labels.md` is updated by the script.
- An old Shopify pixel already in a store: opt-outs honoured, sessions may split until it's re-pasted.
- Local `.env` files of the example apps (`EXPO_PUBLIC_RECAP_*`, `VITE_RECAP_*`).
- Artwork, the demo GIF and launch images still show "Recap".

## Steps that need James

1. **Choose the name** and check it: `npm view <name>` (web package), an npm organisation for
   `@<name>/react-native`, the GitHub repository name, a domain if wanted, and a trademark search.
2. **Run the rename** on a clean, up-to-date checkout:
   `node scripts/rename.mjs NEWNAME --release 2.0.0 --rn-release 0.4.0 [--repo Scylark/<name>]`.
   Review the diff (look for prose that reads oddly with the new name, such as "a"/"an"), run the checks,
   add a CHANGELOG/release note if wanted, commit.
3. **Rename the GitHub repository** (Settings → General), if the name changes. Don't reuse the old name
   afterwards.
4. **Tag and push** `v2.0.0`. Then check jsDelivr serves the tag's file with the hash in the README:
   `curl -s https://cdn.jsdelivr.net/gh/<owner>/<repo>@v2.0.0/dist/<newname>.min.js | openssl dgst -sha384 -binary | base64`.
5. **npm**, when publishing: claim the web package name and create the organisation for the SDK.
6. **Vercel:** rename the demo project and domain if wanted (then update links with `--demo-host` or by
   hand), and redeploy the demo (`scripts/deploy-demo.sh`). Owners' own dashboards, WattPlan's
   included, pick up the new Install page and pixel when they redeploy from 2.0.0; their environment
   variables don't change.
7. **Shopify stores:** tell owners to paste the new checkout pixel.
8. **Product Hunt and other listings:** update the name and links.
9. **Artwork:** new logo, demo GIF, favicons and launch images.
10. **WattPlan:** when it moves to 2.0.0, vendor both new files (or both under the old names), update its
    vendored hashes, and add `<newname>-remote-anon` to the switch's clean-up. `window.Recap` and
    `Recap.Recap.connect()` keep working.

## Tried on a dummy name

On a throwaway copy of this branch (its own git repository), `node scripts/rename.mjs Dummy --release
2.0.0 --rn-release 1.0.0` changed 123 files and rebuilt `dist/` as `dummy.min.js` and
`dummy-rrweb.min.js`. Then: root `npm test` (481 passed, 13 skipped), `npm run typecheck`, `npm run build`;
`dashboard/` `npm test` (90 passed, 13 skipped) and `npm run build`; `sdk-react-native/` `npm test` (42
passed) and `npm run typecheck` all passed. Loading the built `dummy.min.js` in jsdom set `window.Dummy`
and `window.Recap` to the same object, with `Recap.Recap`, `init`, `optOut` and `status`.
