# The Playback website

A small site for Playback, a home page and a blog: plain HTML, CSS and a few lines of JavaScript, with
no build step on the host and nothing loaded from other sites. Fonts, pictures and the demo video are
all served from here.

| File | What it is |
| --- | --- |
| `index.html` | The page. Its copy follows `README.md` and the launch kit's checked facts |
| `styles.css`, `main.js` | Styles, and the video pause button, the copy button and the mascot's moonwalk and popcorn (the page works without it). Every animation is off for people who ask for reduced motion |
| `vercel.json` | Security headers (a strict Content-Security-Policy: everything comes from this site) and caching |
| `posts/` | The blog's sources: one Markdown file per post, and `_llms.md` for `llms.txt`. Not deployed |
| `blog/`, `feed.xml`, `sitemap.xml`, `llms.txt`, `llms-full.txt` | Written from `posts/` by `scripts/build-site.mjs`; don't edit them by hand |
| `404.html`, `robots.txt` | The rest of a small site |
| `58b7456da904620c38c3ea4f00c66ec4.txt` | The IndexNow key (`scripts/indexnow.mjs`) |
| `img/` | Mascot and icons from `dashboard/public/`; the mascot again in seven layers so he can moonwalk (`mascot-shadow.png`, `mascot-edge.png`, a shin and a shoe for each leg in `mascot-shin-l.png`, `mascot-shin-r.png`, `mascot-foot-l.png` and `mascot-foot-r.png`, and `mascot-body.png`, cut from the licensed artwork, which stays out of the repo, so they're the stock mascot too); the popcorn kernel and film sprocket (`kernel.svg`, `sprocket.svg`, drawn for the site and not part of the stock mascot), the social image from `assets/launch/`, the demo loop made from `assets/playback-demo.gif`, and screenshots of the live demo |
| `fonts/` | Young Serif, Inter and IBM Plex Mono (SIL Open Font Licence, files alongside), the same faces as the dashboard |

The script tag on the page must match the current release. When the tag changes in the README, change it
here too: `dashboard/tests/install.test.ts` fails until they match.

## The blog

Write a post as `posts/<slug>.md`, then run `node scripts/build-site.mjs` and commit what it writes.
CI runs `node scripts/build-site.mjs --check`, which fails if a written page is out of date.

```markdown
---
title: The heading on the page
seo_title: Optional, at most 60 characters, for search results (the title is used if it's missing)
description: At most 165 characters, for search results and link previews
date: 2026-12-14
updated: Optional, the date it last changed
summary: Two or three sentences that answer the question. Shown as "Short answer" and given to AI tools
keywords: comma, separated
related: other-post-slug, another-post-slug
---
```

- An `## Questions` section whose questions are `###` headings becomes FAQ structured data.
- Each post gets a contents list (three or more `##` sections), Article and breadcrumb structured data,
  a plain Markdown copy at `/blog/<slug>.md`, and a place in the feed, the sitemap and `llms.txt`.
- The build fails on a link to a post or file that doesn't exist, and on a `related` slug that doesn't.
- Posts compare Playback with other tools, under James's name. Check every figure against the vendor's
  own page, link to it, say when it was checked, write "not stated" rather than guess, and keep a
  "when not to use Playback" section. Change `updated` when you recheck a post.

## Preview and deploy

Any static server works, for example `python3 -m http.server -d site`. (That won't send the headers in
`vercel.json`, and blog addresses need `.html` on the end, because only Vercel drops it.)

```bash
scripts/deploy-site.sh          # a preview address
scripts/deploy-site.sh --prod   # the live site
```

After a production deploy that adds or changes pages, run `node scripts/indexnow.mjs` to tell Bing and the
other IndexNow search engines (`<key>.txt` at the root is its public key; keep it). Google finds changes
through the sitemap in Search Console.

The site lives at https://playbackux.com (registered at IONOS, DNS there: `A` records for `@` and `www`
to Vercel's 76.76.21.21, and a `TXT` record `google-site-verification=…` that keeps the Search Console
domain property verified; don't delete it). `vercel.json` sends www and playback-ux.vercel.app to it. The address also
appears in `index.html` (canonical and social tags), `robots.txt`, `sitemap.xml`, the README and
`package.json`.

## Remaking the pictures

- **Demo loop:** `ffmpeg -i assets/playback-demo.gif -movflags +faststart -pix_fmt yuv420p -c:v libx264 -crf 22 -preset slow -an site/img/demo.mp4`
- **Screenshots:** taken from https://playback-dashboard-demo.vercel.app at 1280 wide, twice the pixel density,
  cropped, then `cwebp -q 82 -resize 1400 0`. The replay is a phone session part-way through playing, the
  heatmap is the Heatmaps page and the funnel is Analytics, Funnels.

The popcorn mascot is Vecteezy stock under a Pro licence. It isn't covered by the MIT licence; see the
main README.
