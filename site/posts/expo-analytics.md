---
title: How to add analytics to an Expo app (Expo Go or development build)
seo_title: How to add analytics to an Expo app (Expo Go or dev build)
description: Which analytics tools run in Expo Go and which need a development build, what each collects, and a step-by-step setup with screen tracking, events and consent.
date: 2026-12-14
summary: Pick a tool by whether it has to run in Expo Go. Expo's own guide marks Aptabase, Astrolytics and PostHog as working there. Firebase Analytics, Amplitude and most session replay SDKs need a development build. Playback, which adds replays and heatmaps and stores data in your own Supabase, also runs in Expo Go. Name screens by route pattern, not address, and update your store privacy answers.
keywords: expo analytics, how to add analytics to expo app, expo go analytics, expo router analytics, react native analytics
related: react-native-session-replay, is-session-replay-gdpr-compliant, what-is-session-replay
---

Adding analytics to an Expo app takes an afternoon. Most of the decisions that matter come before you write any code:

- whether the tool can run in Expo Go
- how you'll name screens
- what you're allowed to collect without asking

This guide covers those decisions, then sets up analytics step by step.

I maintain [Playback](/), which I use for the walkthrough. The decisions apply whichever tool you pick, and the comparison links to the others' own setup guides.

## First decision: Expo Go or a development build?

[Expo Go](https://expo.dev/go) is a ready-made app with a fixed set of native libraries. It's the fastest way to try your app on a phone, but it can't load native code that isn't already inside it. Any analytics SDK with its own iOS or Android code needs a [development build](https://docs.expo.dev/develop/development-builds/introduction/), made with EAS Build or `npx expo run:ios` and `run:android`.

That isn't a problem if your team already uses development builds; most production apps do. It matters when:

- you're early on and still test everything in Expo Go
- you want analytics in internal test builds shared through Expo Go
- you're running user tests on people's own phones with Expo Go

## Expo analytics options compared

Expo's [analytics guide](https://docs.expo.dev/guides/using-analytics/) lists Firebase Analytics, Segment, Amplitude, AWS Amplify, Aptabase, Astrolytics, PostHog and Dreambase. It marks Aptabase, Astrolytics and PostHog as working in Expo Go. Here are the most common choices, checked on 14 December 2026:

| Tool | Runs in Expo Go | What you get | Open source | Where data lives |
| --- | --- | --- | --- | --- |
| [PostHog](https://docs.expo.dev/guides/using-posthog/) | Analytics yes; [session replay needs a development build](https://posthog.com/docs/session-replay/installation/react-native) | Events, funnels, retention, feature flags, surveys, replay | MIT | PostHog's US or EU cloud |
| [Aptabase](https://aptabase.com/) | Yes, per Expo's guide | Simple, privacy-first event counts; no device or advertising IDs | SDKs MIT, server AGPL-3.0 | Aptabase's cloud, or self-hosted |
| Firebase Analytics ([React Native Firebase](https://docs.expo.dev/guides/using-firebase/)) | No, needs a development build | Google Analytics events and audiences | No | Google |
| [Amplitude](https://docs.expo.dev/guides/using-analytics/) | Not marked as working in Expo Go | Events, funnels, cohorts; replay on mobile | No | Amplitude |
| [Playback](https://github.com/Scylark/playback) | Yes, no native modules | Screens, taps, scroll depth, custom events, trends, funnels, retention, tap heatmaps, optional replays | MIT | Your own Supabase project |

**On Firebase:** Expo's Firebase guide says that people who used the old `expo-firebase-analytics` package can move to React Native Firebase, which needs a development build.

**How to choose:**

- **You want simple, private counts:** Aptabase.
- **You want product analytics with flags and experiments, hosted:** PostHog.
- **You already live in Google's tools:** Firebase.
- **You want heatmaps and replays as well, with the data in your own database:** Playback.

## Step by step: analytics in an Expo app with Playback

### 1. Create the database

Playback stores everything in your own Supabase project, and the free plan is enough. Sign up at [supabase.com](https://supabase.com) and create a project. Then open SQL Editor, paste Playback's [`supabase/setup.sql`](https://github.com/Scylark/playback/blob/main/supabase/setup.sql) and press Run. Add yourself as the first dashboard admin:

```sql
insert into public.recap_members (email, role) values ('you@example.com', 'admin');
```

(The table keeps the name from before Playback's rename.) From Project Settings → API, copy the project URL and the anon public key. The anon key can only add data, never read it, so it's safe inside the app. Never put the `service_role` key in an app.

### 2. Install the SDK

```bash
npx degit Scylark/playback/sdk-react-native vendor/playback-react-native
npm install ./vendor/playback-react-native
npx expo install @react-native-async-storage/async-storage
```

Put the two values in `.env` as `EXPO_PUBLIC_PLAYBACK_SUPABASE_URL` and `EXPO_PUBLIC_PLAYBACK_SUPABASE_ANON_KEY`.

### 3. Add the provider and screen tracking

In `app/_layout.tsx`:

```tsx
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, useSegments } from 'expo-router';
import { PlaybackProvider, usePlaybackScreen } from '@playback-ux/react-native';

function ScreenTracker() {
  const segments = useSegments();
  usePlaybackScreen('/' + segments.join('/')); // "/orders/[id]", never "/orders/8812"
  return null;
}

export default function RootLayout() {
  return (
    <PlaybackProvider
      config={{
        appId: 'my-app',
        supabase: {
          url: process.env.EXPO_PUBLIC_PLAYBACK_SUPABASE_URL!,
          anonKey: process.env.EXPO_PUBLIC_PLAYBACK_SUPABASE_ANON_KEY!,
        },
        storage: AsyncStorage,
      }}
    >
      <ScreenTracker />
      <Stack />
    </PlaybackProvider>
  );
}
```

If you use React Navigation instead of Expo Router, pass your `navigationRef` to `PlaybackProvider` and screens are tracked for you.

### 4. Name buttons and track the moments that matter

```tsx
import { playback, playbackPress, usePlaybackScroll } from '@playback-ux/react-native';

// A tap the dashboard can name: "Tapped Add to basket"
<Pressable onPress={playbackPress('Add to basket', addToBasket)} />

// How far people scroll on long screens
const onScroll = usePlaybackScroll();
<ScrollView onScroll={onScroll} scrollEventThrottle={250}>{/* … */}</ScrollView>

// Key moments, for funnels and retention
playback.track('checkout_completed', { items: 3 });
```

Keep names and properties free of personal data: no names, emails or order numbers.

### 5. Consent and opt-out

If you need consent first, for example because you have EU or UK users and no other lawful basis, set `requireConsent: true` and call `playback.optIn()` when the user agrees. Either way, add a settings switch that calls `playback.optOut()`. It stops collection and deletes anything not yet uploaded.

### 6. Check it works

Set `debug: true` in the config and move between a few screens in Expo Go. Within about ten seconds the logs show `[Playback] uploaded N events`. Sign in to the [dashboard](https://github.com/Scylark/playback/blob/main/AGENTS.md#step-6-deploy-the-dashboard) and the session appears under Sessions, with your screens and events under Analytics. Remove `debug: true` afterwards.

For tap heatmaps over real screen pictures, and optional replays, see the [React Native session replay guide](/blog/react-native-session-replay#how-to-add-session-replay-to-an-expo-app-with-playback).

## Screen names in Expo Router: patterns, not addresses

This is the mistake that ruins the most Expo analytics setups. `usePathname()` returns the real address, such as `/orders/8812` or `/user/jane`. Using it as the screen name:

- puts order numbers and names into your analytics
- splits one screen into thousands of rows
- makes funnels impossible to build

`useSegments()` keeps dynamic segments as written, so every order page is `/orders/[id]`. The same applies to any tool: whatever you pass as the screen name should be the route pattern.

## Privacy and store labels

Analytics on taps and screens is **Product Interaction** in Apple's [App Privacy details](https://developer.apple.com/app-store/app-privacy-details/) and **App interactions** in Google Play's [Data safety form](https://support.google.com/googleplay/android-developer/answer/10787469). You have to declare what third-party SDKs collect.

If you call `setUserId`, the data is linked to the user. It isn't tracking in Apple's sense unless you combine it with other companies' data for advertising or share it with data brokers, so first-party analytics doesn't need the App Tracking Transparency prompt.

Playback's [mobile privacy notes](https://github.com/Scylark/playback/blob/main/docs/mobile-privacy.md) have the exact answers and an `ios.privacyManifests` block for `app.json`. For session replay, consent rules in the EU are stricter: see [Is session replay GDPR compliant?](/blog/is-session-replay-gdpr-compliant)

## Questions

### Does analytics work in Expo Go?

Only with SDKs that have no native code of their own. Expo's guide marks Aptabase, Astrolytics and PostHog as working in Expo Go, and Playback runs there too. Firebase Analytics through React Native Firebase needs a development build, as do most session replay SDKs.

### Is expo-firebase-analytics still supported?

No. Expo's Firebase guide points former users of `expo-firebase-analytics` to React Native Firebase, which needs a development build rather than Expo Go.

### Can I get heatmaps or session replay in an Expo app?

Yes. PostHog, Microsoft Clarity, LogRocket and Sentry offer React Native replay, all needing a development build. Playback's tap heatmaps and screenshot-based replays run in Expo Go. See [Session replay for React Native and Expo](/blog/react-native-session-replay).

### What should I track first?

Screens, by route pattern, and the three to five moments that define success in your app, such as sign-up, the first key action and purchase. Name your main buttons. Add more events only when you have a question they'd answer.

### Do I need a consent screen for analytics in my app?

In the EU, collecting analytics from a device generally needs consent unless it's strictly necessary. Session replay needs it in France, according to the CNIL. The UK's 2026 rules allow some aggregate analytics without consent if you give clear information and a simple way to object. Whatever the rules, give users a switch to turn analytics off.
