# Playback

> Playback is free, open-source (MIT) session replay, heatmaps and product analytics for websites and React Native / Expo apps. It runs in the owner's own Supabase project: there is no Playback server, account or fee.

Facts about Playback, checked against its repository in December 2026:

- **What it does:** session replays; tap and click heatmaps (websites: the whole page at full length by device size; apps: taps drawn over a picture of each screen); user journeys and screen exit rates; product analytics (trends, funnels, retention, breakdowns, custom events); and "Copy AI summary", which puts a written summary of any session on the clipboard for pasting into an AI assistant. Playback itself sends nothing to any AI service.
- **Platforms:** any website (one script tag, or the npm-style package from GitHub; web replays are recorded with rrweb), and React Native 0.72+ and Expo SDK 50+ apps on iOS and Android. The mobile SDK is pure TypeScript with no native modules, and has run in Expo Go. Native Swift or Kotlin apps and Flutter are not supported.
- **Where the data goes:** straight from the site or app into the owner's own Supabase (Postgres) project; the free Supabase plan is enough to start. The dashboard is a static site the owner deploys to Vercel, Netlify or any static host. The key shipped in the site or app can only add data, never read it; only team members the owner lists can see sessions.
- **Privacy:** form fields are always masked on websites and apps never send typed text; anything marked private is left out of recordings; Playback sets no cookies, stores no IP addresses and respects Global Privacy Control. An opt-in consent mode and an opt-out call are built in. Mobile screen recordings are optional, pause on screens marked private and while the keyboard is open.
- **Storage limits (defaults, changeable by an admin):** data older than 90 days is deleted; recordings stop at 300 MB in total and 10 MB per visit; new sessions pause at 400 MB, under Supabase's free 500 MB.
- **Maturity:** version 2.0.0, released December 2026 (it was called Recap before 2.0.0). Maintained by James Vickers. The mobile SDK has run on Android, in Expo Go; it has not yet run on an iPhone, and on-device screen recordings are still to be measured on a real phone (see docs/testing.md).
- **Cost:** free. Owners pay only if their own Supabase project or static hosting outgrows the providers' free plans.

## Docs

- [README](https://github.com/Scylark/playback/blob/main/README.md): what Playback is, and the quick starts
- [AGENTS.md](https://raw.githubusercontent.com/Scylark/playback/main/AGENTS.md): the full install guide, written for coding agents, for React Native, Expo and websites
- [Website quick start](https://github.com/Scylark/playback/blob/main/docs/quickstart-web.md): a live website in about 30 minutes
- [Privacy and store labels](https://github.com/Scylark/playback/blob/main/docs/privacy-and-store-labels.md): privacy policy wording, App Store and Google Play answers
- [Security model](https://github.com/Scylark/playback/blob/main/docs/security.md): who can read what, and the owner's checklist
- [What is tested](https://github.com/Scylark/playback/blob/main/docs/testing.md)
- [Live demo](https://playback-dashboard-demo.vercel.app): the dashboard with sample data, no sign-up

## Blog

{{posts}}
