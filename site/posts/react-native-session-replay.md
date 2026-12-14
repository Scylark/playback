---
title: Session replay for React Native and Expo: how it works and which tool to use
seo_title: React Native and Expo session replay: tools compared
description: How React Native and Expo session replay works without a DOM, which tools need a development build, what they cost and mask, and where your data goes.
date: 2026-12-14
summary: React Native session replay records pictures of the screen or the app's native layout, because an app has no web page to copy. Most replay SDKs include native code, so they need an Expo development build and won't run in Expo Go. Free options include Microsoft Clarity, the free tiers of PostHog, Sentry and LogRocket, and open-source Playback, which stores everything in your own Supabase.
keywords: react native session replay, expo session replay, react native session recording, react native heatmap, mobile app session replay
related: what-is-session-replay, expo-analytics, is-session-replay-gdpr-compliant
---

Session replay on a website is a solved problem: record the page's structure and its changes, then rebuild it in a player. React Native apps have no page structure to record, so every mobile tool makes trade-offs. They differ in how they capture the screen, whether they run in Expo Go, what they mask, and where the recordings end up.

This guide compares the main options as they stand in December 2026. I maintain [Playback](/), one of the tools in the table. It's listed with the same columns as the others, and there's a section on when not to use it.

## How React Native session replay works

A React Native app draws native views, not HTML, so there's nothing for a web-style recorder to copy. Mobile replay SDKs use one of three methods:

- **Screenshots.** The SDK takes small pictures of the screen at intervals and after interactions. The replay looks exactly like the app, but masking has to cover the right pixels.
- **Layout (wireframes).** The SDK reads the native view tree and redraws it as shapes and text. Recordings are small, but they look like a sketch of the app. [Datadog's mobile replay](https://docs.datadoghq.com/session_replay/mobile/) works this way.
- **Hybrid.** Screenshots, with the view tree used to find sensitive views and black them out. [Sentry's React Native replay](https://docs.sentry.io/platforms/react-native/session-replay/) works this way.

Three problems are specific to React Native:

1. **Modals.** A React Native `<Modal>` opens a separate native window, which a capture of the app's main view can't see. Replays show the screen underneath, and taps inside the modal can go missing.
2. **Custom drawing.** Text drawn with SVG, Skia or a canvas isn't a native text view, so masking that looks for text views can miss it.
3. **Screen names.** A heatmap or replay is only as useful as the screen names behind it. Tools need to know that `/orders/8812` and `/orders/9120` are the same screen.

For the general picture, including how website replay works, see [What is session replay?](/blog/what-is-session-replay).

## Does session replay work in Expo Go?

Usually not. Expo Go is a ready-made app that contains a fixed set of native libraries. An SDK with its own native code can't run in it. You need a [development build](https://docs.expo.dev/develop/development-builds/introduction/) (made with EAS Build or `npx expo run:ios` and `run:android`) or a store build.

That rules out almost every replay SDK in Expo Go. Their own docs say so:

- [PostHog](https://posthog.com/docs/session-replay/installation/react-native) lists Expo Go as unsupported for replay.
- [LogRocket](https://docs.logrocket.com/reference/expo) needs its config plugin and a build.
- [Microsoft Clarity](https://learn.microsoft.com/en-us/clarity/mobile-sdk/react-native-sdk) points you to EAS Build.
- [UXCam](https://uxcam.com/blog/react-native-session-recording-replay-tool/) and [Amplitude](https://amplitude.com/build/react-native-session-replay) also say it won't run in Expo Go.
- Sentry's docs don't say either way.

The exception is an SDK written entirely in JavaScript or TypeScript. Playback's SDK has no native modules. It takes its screen pictures with `react-native-view-shot`, which Expo Go already includes, so it runs in Expo Go.

## React Native session replay tools compared

Checked against each vendor's own pricing pages and docs on 14 December 2026. "Not stated" means the vendor's docs didn't say. Prices change, so follow the links before you decide.

| Tool | Runs in Expo Go | How it captures | Free allowance | Paid from | Open source / self-host |
| --- | --- | --- | --- | --- | --- |
| [Sentry](https://sentry.io/pricing/) | Not stated | Screenshots, view tree used for masks | 50 replays a month (Developer plan) | $0.00375 per extra replay | Source-available ([FSL](https://develop.sentry.dev/self-hosted/)), self-hostable |
| [PostHog](https://posthog.com/pricing) | No, needs a development build | Not described in the install guide | 2,500 mobile recordings a month | $0.01 per recording after that | MIT; [self-hosting is unsupported](https://posthog.com/docs/self-host) |
| [LogRocket](https://logrocket.com/pricing) | No, config plugin and build | Not described | 1,000 sessions a month | $83 a month (annual) for 10,000 sessions | No |
| [Microsoft Clarity](https://learn.microsoft.com/en-us/clarity/faq) | No, use EAS Build | Not described | Free, no traffic limits; recordings kept 30 days | Free | No, hosted by Microsoft |
| [UXCam](https://uxcam.com/plans/) | No, per UXCam's guide | Not described | No free plan; 14-day trial | Quote only | No |
| [OpenReplay](https://github.com/openreplay/openreplay) | Not stated | Not checked | Free when self-hosted | Paid cloud and enterprise editions | AGPLv3 (enterprise parts excluded); mobile in beta |
| [Playback](https://github.com/Scylark/playback) | Yes, no native modules | Screenshots, about one a second plus after taps | Free; limited only by your Supabase plan | Free | MIT; data in your own Supabase |

Mixpanel, Amplitude and Datadog also offer React Native replay as part of larger analytics or monitoring products. If you already pay for one of them, start there.

## What's masked by default

The defaults decide what leaks on the day someone forgets to configure them:

- **Sentry** masks text, images and vectors by default, on a best-effort basis ([docs](https://docs.sentry.io/platforms/react-native/session-replay/)).
- **PostHog** masks text inputs and images by default, and always masks password fields ([docs](https://posthog.com/docs/session-replay/installation/react-native)).
- **Playback** never sends typed text. It pauses recording entirely while the keyboard is open, on screens you list in `exclude`, and while any `<PlaybackPrivate>` view is on screen. A paused moment shows in the replay as "Hidden for privacy".

Whatever you use, open every screen that shows a name, address, order, message or health detail in a development build. Then watch the replay before you ship. Check modals and bottom sheets in particular.

## Heatmaps for React Native apps

A mobile heatmap records where people tap on each screen and draws the taps over a picture of that screen. It's accurate only if three things hold:

- **The screen is named by its pattern.** `/orders/[id]` makes every order page one heatmap. `/orders/8812` makes thousands of tiny ones, and puts order numbers in your analytics. In Expo Router, build the name from `useSegments()` rather than `usePathname()`.
- **The picture matches the layout people saw.** A heatmap drawn over last month's design misleads. Playback takes one screen picture per app version, and by default only from your own test phone, so pictures of real users' screens are never taken.
- **Scrolling is accounted for.** A tap halfway down a long list lands at a different spot on a fixed screenshot. Scroll-depth tracking tells you how far people actually got.

[Microsoft Clarity's mobile heatmaps](https://learn.microsoft.com/en-us/clarity/mobile-sdk/sdk-heatmaps-overview) separate dead taps (nothing happened) and rage taps (repeated quickly), which are the two most useful signals.

If you searched for "react native heatmap" and wanted a calendar-style chart component, you want a charting library instead. Those are a different thing entirely.

## Performance and data costs

Screenshot-based replay costs pictures, which cost upload data and storage. Playback's frames are small JPEGs, about 10 to 25 KB each, and frames where nothing changed are skipped. A session stops recording after 600 frames, about ten minutes.

Those sizes are estimates. Playback's recordings haven't yet been measured on a real phone, so check battery and data use on your own devices. The same advice applies to every tool:

- Record a share of sessions on a busy app. Sampling 10–20% still shows you every common problem.
- Cap the length of each recording.
- Leave out screens where nothing useful happens, such as a video player or a long-running workout screen.

## How to add session replay to an Expo app with Playback

Playback needs a Supabase project (the free plan is enough) with Playback's tables in it. The first step of [AGENTS.md](https://github.com/Scylark/playback/blob/main/AGENTS.md) walks through it, and a coding agent can follow the whole file for you. Then install the SDK:

```bash
npx degit Scylark/playback/sdk-react-native vendor/playback-react-native
npm install ./vendor/playback-react-native
npx expo install @react-native-async-storage/async-storage react-native-view-shot
```

Add the provider once, in `app/_layout.tsx`:

```tsx
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, useSegments } from 'expo-router';
import { captureRef } from 'react-native-view-shot';
import { PlaybackProvider, usePlaybackScreen } from '@playback-ux/react-native';

function ScreenTracker() {
  const segments = useSegments();
  usePlaybackScreen('/' + segments.join('/')); // "/orders/[id]", never "/orders/8812"
  return null;
}

export default function RootLayout() {
  return (
    <PlaybackProvider
      captureRef={captureRef}
      config={{
        appId: 'my-app',
        supabase: {
          url: process.env.EXPO_PUBLIC_PLAYBACK_SUPABASE_URL!,
          anonKey: process.env.EXPO_PUBLIC_PLAYBACK_SUPABASE_ANON_KEY!,
        },
        storage: AsyncStorage,
        screenshots: __DEV__,
        recordings: { sampleRate: 0.2, exclude: ['/account', '/checkout'] },
      }}
    >
      <ScreenTracker />
      <Stack />
    </PlaybackProvider>
  );
}
```

Then wrap anything that shows personal details in `<PlaybackPrivate>`, and swap React Native's `Modal` for `PlaybackModal` (same props) so modals appear in replays. Name your important buttons with `playbackPress('Add to basket', handler)` so the replay and the heatmap say "Tapped Add to basket" instead of giving coordinates. Before you ship, update your privacy policy and your App Store and Google Play answers. [docs/mobile-privacy.md](https://github.com/Scylark/playback/blob/main/docs/mobile-privacy.md) has the wording.

## Which should you choose?

- **You mostly need to debug crashes and errors:** Sentry. Its replays are linked to the error that ended the session.
- **You want free and hosted, and can do an EAS Build:** Microsoft Clarity, if you're comfortable with data going to Microsoft and 30-day recordings.
- **You want product analytics, flags and replay in one hosted product:** PostHog, within its free monthly allowance.
- **You want the data in your own database, or need Expo Go:** Playback.

When not to pick Playback:

- You have a native Swift or Kotlin app, or Flutter. They aren't supported.
- You need a vendor's support contract, an SLA or a SOC 2 report.
- Your team can't look after a Supabase project.
- You need it proven at scale today. Playback is new (version 2.0.0, December 2026). It has run on Android in Expo Go, but not yet on an iPhone, and its on-device recordings are still to be measured.

## Questions

### Does React Native session replay work in Expo Go?

Only if the SDK has no native code of its own. PostHog, LogRocket, Microsoft Clarity, UXCam and Amplitude say they need a development build. Playback is pure TypeScript and uses `react-native-view-shot`, which Expo Go includes, so it runs there.

### Is there a free React Native session replay tool?

Yes. Microsoft Clarity is free with no traffic limits. PostHog includes 2,500 mobile recordings a month, Sentry 50 replays and LogRocket 1,000 sessions. Playback is free and open source, and you pay only if your own Supabase project outgrows its free plan.

### Can I self-host React Native session replay?

Yes. OpenReplay's mobile support (in beta) and Sentry's source-available server can both be self-hosted. PostHog can be too, though its docs say self-hosting is unsupported. Playback has no server to host: the app writes to your Supabase project and the dashboard is a static site.

### Why don't modals show up in my replays?

A React Native `<Modal>` is a separate native window, so screen capture of the app's main view can't see it. With Playback, use `PlaybackModal` in its place, or draw sheets inside the app's own view.

### Does session replay record what users type?

Good tools don't. PostHog always masks password fields, and Playback never sends typed text and pauses recording while the keyboard is open. Check the defaults of any tool on your own forms before you go live.
