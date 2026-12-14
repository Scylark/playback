---
title: Open-source and self-hosted session replay: what you actually have to run
seo_title: Open-source and self-hosted session replay compared
description: Open-source and self-hosted session replay compared on licence, the servers each needs, mobile support and support status: PostHog, OpenReplay, rrweb and more.
date: 2026-12-14
summary: The main open-source options are PostHog (MIT, but self-hosting is unsupported and wants a 16 GB server), OpenReplay (mostly AGPLv3, from an 8 GB server), the rrweb library (MIT, but you build storage and the dashboard yourself) and Playback (MIT, runs in a free Supabase project with no server of your own). Sentry is source-available rather than open source, and Matomo's session recording is a paid plugin.
keywords: open source session replay, self-hosted session replay, self hosted session recording, rrweb session replay, open source hotjar alternative
related: what-is-session-replay, free-hotjar-alternatives, react-native-session-replay
---

Search for open-source session replay and almost every result is a vendor's list with the vendor at number one. What those lists leave out is the part that decides whether self-hosting works for you: what you'll have to run, who fixes it when it breaks, and whether it covers your mobile app.

This comparison covers that. I maintain [Playback](/), which is in the table; I've given it the same columns as everyone else and listed its limits. Facts were checked against each project's own docs, licence and repository on 14 December 2026.

## What counts as open source here

"Open source" gets stretched in this market, and the licence changes what you're allowed to do:

- **Permissive (MIT, Apache 2.0):** use, change and host it however you like, including in a commercial product. PostHog's self-hosted deploy, rrweb, Umami and Playback are MIT.
- **Copyleft (AGPLv3):** free to use and self-host. If you change the code and offer it to others over a network, you must publish your changes. OpenReplay's core is AGPLv3, and its enterprise features are under a separate commercial licence.
- **Source-available (FSL):** you can read and self-host the code, but it isn't an open-source licence. Each release becomes Apache 2.0 two years later. That's Sentry.
- **Open core with paid plugins:** Matomo is GPL, but its heatmap and session recording feature is a paid plugin.

## The comparison

| Tool | Licence | What you have to run | Minimum server | Mobile app replay | Support when self-hosted |
| --- | --- | --- | --- | --- | --- |
| [PostHog](https://posthog.com/docs/self-host) | MIT (Docker Compose deploy) | ClickHouse, Postgres, Redis, a Kafka-style queue and object storage | 4 vCPU, 16 GB RAM, 30 GB+ disk | Yes on PostHog Cloud | Officially unsupported |
| [OpenReplay](https://github.com/openreplay/openreplay) | AGPLv3 (enterprise parts commercial) | Its own stack, on your servers or cloud | 2 vCPU, 8 GB RAM, 50 GB disk | iOS, Android and React Native, in beta | Community, or paid editions |
| [rrweb](https://github.com/rrweb-io/rrweb) | MIT | A recorder and a player; you build upload, storage, search and a dashboard | Whatever you build | No | Community |
| [Sentry](https://develop.sentry.dev/self-hosted/) | FSL (source-available) | Sentry's self-hosted stack | See Sentry's docs | Yes | Community |
| [Umami](https://github.com/umami-software/umami) | MIT | The Umami server and a database | Not checked | No | Community |
| [Matomo](https://plugins.matomo.org/HeatmapSessionRecording) | GPL; recordings are a paid plugin | Matomo (PHP and MySQL) plus the plugin | Not checked | Not mentioned | Paid plugin |
| [Playback](https://github.com/Scylark/playback) | MIT | No server of your own: a Supabase project and a static dashboard | Supabase's free plan | React Native and Expo, including Expo Go | Community (GitHub issues) |

## Tool by tool

### PostHog

PostHog is the most complete product here: product analytics, session replay, feature flags, experiments and surveys. The [self-hosting docs](https://posthog.com/docs/self-host) describe a free Docker Compose deploy under MIT. They also say it's officially unsupported, recommend a 4 vCPU, 16 GB machine, and suggest self-hosting only up to about 300,000 events and 1,000 recordings a month.

**Suits:** teams that want PostHog's features and are happy to run ClickHouse. **Awkward:** above those volumes PostHog itself points you to its cloud, which has a generous free tier (5,000 web and 2,500 mobile recordings a month, per its [pricing page](https://posthog.com/pricing)).

### OpenReplay

OpenReplay is built for self-hosting and centres on session replay for developers and product teams. The [repository](https://github.com/openreplay/openreplay) gives a single-VM baseline of 2 vCPU, 8 GB RAM and 50 GB of storage, and it runs on AWS, GCP, Azure and other clouds. Mobile support is marked as beta.

**Suits:** engineering teams who want replay for debugging on their own infrastructure. **Awkward:** the AGPL and the separate enterprise licence need reading before you build on it.

### rrweb

[rrweb](https://github.com/rrweb-io/rrweb) is the MIT-licensed library most web replay tools are built on, Playback's web recordings included. It records the page and its changes, and ships a replayer and a player widget. It has no upload service, no storage, no search and no dashboard.

**Suits:** developers building replay into their own product. **Awkward:** you're signing up to build everything around the recording.

### Sentry

Sentry's session replay is designed around errors: you watch what led up to an exception. Self-hosted Sentry is under the [Functional Source License](https://develop.sentry.dev/self-hosted/), which is source-available rather than open source. Its docs don't list replay among the features missing from self-hosted.

**Suits:** teams already using Sentry for errors. **Awkward:** it's an error tool first, not a UX tool, and the licence isn't open source.

### Umami

Umami is a privacy-friendly web analytics tool under MIT. It added session replay in version 3.1.0, [according to its docs](https://docs.umami.is/docs/replays). Its [pricing page](https://umami.is/pricing) lists replays and heatmaps on its paid cloud plans and doesn't say whether self-hosted installs include them, so check before you plan around it.

### Matomo

Matomo is a long-standing open-source alternative to Google Analytics. [Heatmaps and session recordings](https://plugins.matomo.org/HeatmapSessionRecording) are a paid plugin, even on your own server, with a 30-day trial. The plugin's page describes it for websites and doesn't mention apps.

### Highlight.io

Highlight was an open-source replay and monitoring tool. LaunchDarkly [announced it had acquired Highlight](https://launchdarkly.com/blog/welcome-highlight-to-launchdarkly/) on 21 April 2025, and highlight.io now redirects to LaunchDarkly. Treat older lists that recommend it as out of date.

### Playback

[Playback](https://github.com/Scylark/playback) is replay, heatmaps, journeys and product analytics (trends, funnels, retention) for websites and React Native apps. Instead of a server, the site or app writes straight into your own Supabase project, a managed Postgres with a free plan, through a key that can only add data. The dashboard is a static site you deploy to Vercel, Netlify or any static host. There's nothing to patch except the dashboard, which you redeploy when you update.

**Suits:** small teams who want the data in their own database, and React Native or Expo apps. **Awkward:** it's new (version 2.0.0, December 2026); it's built for small and medium volumes on Postgres, not millions of sessions; and there's no paid support.

## Running costs: what self-hosting actually takes

Session replay produces more data than ordinary analytics, which is why the bigger tools use ClickHouse and object storage. That's the right design at scale, but it means a server with 8–16 GB of memory, backups and upgrades to plan, and someone on call when a disk fills up.

For small and medium apps there's a lighter option: ordinary Postgres with strict limits on recording size. Playback takes that route. By default it deletes data after 90 days, stops new recordings at 300 MB in total and 10 MB per visit, and pauses new sessions at 400 MB, which keeps a project under Supabase's free 500 MB. An admin can change every limit, and the share of sessions recorded, on the dashboard's Storage page. Busier apps move to a paid Supabase plan rather than a bigger server they have to run themselves.

## Web, React Native and Expo

Most self-hosted tools are web-first. If you have a mobile app:

- **PostHog Cloud** supports React Native replay, but it needs an Expo development build, not Expo Go ([docs](https://posthog.com/docs/session-replay/installation/react-native)).
- **OpenReplay** has iOS, Android and React Native SDKs, marked beta.
- **Sentry** supports React Native and Expo replay.
- **Playback** supports React Native 0.72+ and Expo SDK 50+, and its SDK has no native modules, so it runs in Expo Go. It has run on Android but not yet on an iPhone.
- **rrweb, Umami and Matomo** are for websites.

[Session replay for React Native and Expo](/blog/react-native-session-replay) compares the mobile options in detail, including hosted ones.

## Privacy and data ownership

Self-hosting changes who holds the recordings, not whether you need consent. In the EU you still need consent before recording, masking, and a retention limit. [Is session replay GDPR compliant?](/blog/is-session-replay-gdpr-compliant) covers the rules. What self-hosting does give you:

- no replay vendor with access to your users' sessions, or rights to reuse them
- data in the region you choose
- deletion and retention you control, down to a single session
- no surprise bill when a campaign brings in more traffic

## How to choose

| If you… | Look at |
| --- | --- |
| want the most features and can run ClickHouse | PostHog (or PostHog Cloud) |
| want replay for debugging on your own servers | OpenReplay |
| already use Sentry for errors | Sentry's replay |
| are building replay into your own product | rrweb |
| want web analytics first, with some replay | Umami or Matomo |
| want replay, heatmaps and funnels with no server, or have a React Native app | Playback |

## Questions

### Is PostHog self-hosting still supported?

You can still self-host PostHog with its MIT Docker Compose deploy, but PostHog says it's officially unsupported and offers no paid support for it. It recommends a 4 vCPU, 16 GB server and suggests self-hosting only below about 300,000 events and 1,000 recordings a month.

### What happened to Highlight.io?

LaunchDarkly announced it had acquired Highlight on 21 April 2025, and highlight.io now redirects to LaunchDarkly. Lists that still recommend Highlight as a self-hosted option are out of date.

### Can I self-host rrweb?

rrweb is a library, so there's nothing to host until you build it: it records and replays, and you provide the upload endpoint, storage, search and dashboard. If you want those ready-made, use a tool built on rrweb, such as Playback for websites.

### Is Sentry open source?

Not in the strict sense. Sentry's self-hosted edition uses the Functional Source License, which is source-available. Each release becomes Apache 2.0 two years after it's published.

### What's the cheapest way to self-host session replay?

The cheapest setup needs no server at all. Playback writes to a free Supabase project and its dashboard runs on a free static host, so for small apps it costs nothing. If you want a server-based tool, OpenReplay's documented minimum (2 vCPU, 8 GB RAM) is lower than PostHog's (4 vCPU, 16 GB).
