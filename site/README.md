# The Playback website

A one-page site for Playback: plain HTML, CSS and a few lines of JavaScript, with no build step and
nothing loaded from other sites. Fonts, pictures and the demo video are all served from here.

| File | What it is |
| --- | --- |
| `index.html` | The page. Its copy follows `README.md` and the launch kit's checked facts |
| `styles.css`, `main.js` | Styles, and the video pause button and the copy button (the page works without it) |
| `vercel.json` | Security headers (a strict Content-Security-Policy: everything comes from this site) and caching |
| `404.html`, `robots.txt`, `sitemap.xml` | The rest of a small site |
| `img/` | Mascot and icons from `dashboard/public/`, the social image from `assets/launch/`, the demo loop made from `assets/playback-demo.gif`, and screenshots of the live demo |
| `fonts/` | Young Serif, Inter and IBM Plex Mono (SIL Open Font Licence, files alongside), the same faces as the dashboard |

The script tag on the page must match the current release. When the tag changes in the README, change it
here too: `dashboard/tests/install.test.ts` fails until they match.

## Preview and deploy

Any static server works, for example `python3 -m http.server -d site`. (That won't send the headers in
`vercel.json`.)

```bash
scripts/deploy-site.sh          # a preview address
scripts/deploy-site.sh --prod   # the live site
```

The site lives at https://playbackux.com (registered at IONOS, DNS there: `A` records for `@` and `www`
to Vercel's 76.76.21.21). `vercel.json` sends www and playback-ux.vercel.app to it. The address also
appears in `index.html` (canonical and social tags), `robots.txt`, `sitemap.xml`, the README and
`package.json`.

## Remaking the pictures

- **Demo loop:** `ffmpeg -i assets/playback-demo.gif -movflags +faststart -pix_fmt yuv420p -c:v libx264 -crf 22 -preset slow -an site/img/demo.mp4`
- **Screenshots:** taken from https://playback-dashboard-demo.vercel.app at 1280 wide, twice the pixel density,
  cropped, then `cwebp -q 82 -resize 1400 0`. The replay is a phone session part-way through playing, the
  heatmap is the Heatmaps page and the funnel is Analytics, Funnels.

The popcorn mascot is Vecteezy stock under a Pro licence. It isn't covered by the MIT licence; see the
main README.
