---
title: Smartlook is shutting down: the dates, exporting your data, and alternatives
seo_title: Smartlook shutdown: dates, data export and alternatives
description: Smartlook stops renewals, then shuts down on 30 September 2027. The dates, how to export your data, and alternatives for websites and React Native apps.
date: 2026-12-14
summary: Smartlook is being wound down. It stopped selling new plans on 31 May 2026 and renewals on 31 August 2026. Paid subscriptions and support end on 31 August 2027, and the platform shuts down with its data deleted on 30 September 2027. Export what you need through Smartlook's REST API before then. Alternatives include Splunk's Digital Experience Analytics, PostHog, Microsoft Clarity, LogRocket and Playback.
keywords: smartlook alternative, smartlook shutting down, smartlook end of life, smartlook replacement, mobile session replay
related: react-native-session-replay, free-hotjar-alternatives, open-source-session-replay
---

Smartlook recorded sessions on websites and in mobile apps, which made it one of the few tools that covered both. It's now being shut down, and its historical data won't be carried over to its successor. If you rely on it, you have until August 2027 to export your data and switch.

I maintain [Playback](/), one of the alternatives below. It's in the table with the same columns as the rest. The dates and figures come from [smartlook.com](https://www.smartlook.com/) and each vendor's own pricing and docs, checked on 14 December 2026.

## The dates

| Date | What happens |
| --- | --- |
| 31 May 2026 | End of sale: no new paid plans |
| 31 August 2026 | End of renewals: existing accounts can't renew or expand |
| 31 August 2027 | All paid subscriptions end and support stops; last day to export data |
| 30 September 2027 | Platform shut down; remaining data deleted |

Smartlook's successor is **Digital Experience Analytics** in Splunk Observability Cloud. Subscriptions don't move over automatically.

## What happens to your data

Splunk won't migrate Smartlook's historical data. [Smartlook's notice](https://www.smartlook.com/) says to export what you need through the Smartlook REST API before your subscription ends, and by 31 August 2027 at the latest. Before you start:

- **Decide what's worth keeping.** Old recordings are rarely watched. Funnel results, event counts and notes on known problems usually matter more.
- **Check your retention promises.** If your privacy policy says recordings are deleted after a set time, exported copies must follow the same rule.
- **Keep exports somewhere access-controlled.** A folder of session data on someone's laptop is a privacy problem.

## What to look for in a replacement

Smartlook covered websites and apps in one product, so check five things:

1. **Mobile SDKs that match your app.** Native iOS and Android, React Native or Flutter. For Expo, check whether the SDK needs a development build: most do.
2. **Web and mobile in one place,** if you used Smartlook for both.
3. **The pricing model.** Per session, per recording, or quote-only.
4. **Where the data lives,** and whether the vendor can reuse it.
5. **Masking defaults** for typed text and personal details on screen.

## Alternatives compared

| Tool | Websites | Mobile apps | Free allowance | Paid from | Open source |
| --- | --- | --- | --- | --- | --- |
| Splunk Digital Experience Analytics | Yes | Smartlook's successor; check SDK coverage | Not checked | Part of Splunk Observability Cloud | No |
| [PostHog](https://posthog.com/pricing) | Yes | Yes, including React Native | 5,000 web and 2,500 mobile recordings a month | $0.005 per web recording after that | MIT |
| [Microsoft Clarity](https://learn.microsoft.com/en-us/clarity/faq) | Yes | Yes, including React Native | No traffic limits; recordings kept 30 days | Free | No |
| [LogRocket](https://logrocket.com/pricing) | Yes | Yes, including React Native | 1,000 sessions a month | $83 a month (annual) for 10,000 sessions | No |
| [FullStory](https://www.fullstory.com/plans/) | Yes | Yes; free-plan coverage not stated | 30,000 sessions a month | Not published | No |
| [UXCam](https://uxcam.com/plans/) | Not checked | Yes, mobile-first | No free plan; 14-day trial | Quote only | No |
| [Playback](https://github.com/Scylark/playback) | Yes | React Native and Expo | Free; limited only by your Supabase plan | Free | MIT |

### Which one fits

- **You want the official path:** Splunk's Digital Experience Analytics, especially if you already use Splunk for monitoring.
- **You want a free hosted tool:** Microsoft Clarity. It has no traffic limits and covers apps, but recordings last 30 days and the data goes to Microsoft.
- **You want analytics and replay together:** PostHog. It has a large free allowance and US or EU hosting.
- **You mostly used Smartlook to debug:** LogRocket.
- **You want web and React Native in your own database:** Playback. It's free and MIT-licensed, the data goes straight into your own Supabase project, and the SDK runs in Expo Go because it has no native modules.

Playback is new (version 2.0.0, December 2026). Its mobile SDK has run on Android but not yet on an iPhone, and it doesn't support native Swift, Kotlin or Flutter apps. If you need those, or a support contract, pick another tool.

## Migration checklist

1. Export the data you need through Smartlook's REST API before 31 August 2027.
2. List every place Smartlook runs: each website, each app and each build flavour.
3. Choose the replacement and add it alongside Smartlook, so you can compare for a few weeks.
4. Recreate your key events, funnels and saved filters in the new tool.
5. Check masking on every screen that shows personal details.
6. Update your consent banner, privacy policy, and App Store and Google Play answers to name the new tool.
7. Remove the Smartlook SDK and script, and release new app versions without it.
8. Delete exported data once you no longer need it, following your retention policy.

## Questions

### When does Smartlook shut down?

The platform is decommissioned on 30 September 2027, when remaining data is deleted. Before that, paid subscriptions and support end on 31 August 2027. New plans stopped on 31 May 2026 and renewals on 31 August 2026.

### Can I export my Smartlook data?

Yes, through the Smartlook REST API, before your subscription ends and no later than 31 August 2027. Splunk won't migrate historical data to its successor product.

### What replaces Smartlook?

Splunk's own successor is Digital Experience Analytics in Splunk Observability Cloud, and subscriptions don't move over automatically. Other options include PostHog, Microsoft Clarity, LogRocket, FullStory, UXCam and Playback.

### Is there a free Smartlook alternative for mobile apps?

Yes. Microsoft Clarity is free with no traffic limits, PostHog includes 2,500 mobile recordings a month, and LogRocket includes 1,000 sessions a month. Playback is free and open source and supports React Native and Expo apps.
