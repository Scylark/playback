---
title: Free Hotjar alternatives in 2026: what's actually free, and what you give up
seo_title: Free Hotjar alternatives in 2026: what's really free
description: Hotjar no longer takes new sign-ups. Free alternatives compared on session limits, retention, mobile apps and who holds the data: Clarity, PostHog and more.
date: 2026-12-14
summary: You can no longer open a new Hotjar account. New users are sent to Contentsquare's free plan, which allows up to 200,000 sessions a month with one month of data. Microsoft Clarity is free with no traffic limits but keeps recordings for 30 days. PostHog, FullStory and LogRocket have free tiers with monthly caps. Playback is free and open source and keeps the data in your own Supabase.
keywords: free hotjar alternative, hotjar alternative, open source hotjar alternative, hotjar free plan, microsoft clarity
related: open-source-session-replay, what-is-session-replay, smartlook-alternatives
---

The usual "Hotjar alternatives" list is written by one of the alternatives, which ranks itself first. This one compares the free options on what usually decides the choice: how many sessions you get, how long they're kept, whether your mobile app is covered, and who ends up holding your users' data.

I maintain [Playback](/), which is one of the options. It's in the table with the same columns as everyone else, along with a section on when you shouldn't use it. Every figure below comes from the vendor's own pricing page or docs, checked on 14 December 2026.

## What happened to Hotjar

Hotjar is now part of Contentsquare, and [it's no longer possible to create a new Hotjar account](https://contentsquare.com/hotjar/). hotjar.com redirects there, and new users are offered Contentsquare's free plan instead. Existing Hotjar accounts keep working. The Hotjar free plan they're on allows 35 sessions a day.

Contentsquare's [free plan](https://contentsquare.com/pricing/) allows up to 200,000 sessions a month, with one month of data access and one project. Its Growth plan starts at $39 a month, billed yearly ($49 billed monthly). That's a reasonable deal for many sites. People still look elsewhere for three reasons: one month of history isn't much, one project doesn't cover several sites, and some want an open-source tool or their data in their own database.

## What "free" really means

Every free plan limits you somewhere:

- **Sessions:** a monthly or daily cap. Above it, new visits aren't recorded or you're asked to upgrade.
- **History:** how long recordings and heatmaps are kept. Thirty days is common, which makes month-on-month comparisons hard.
- **Projects and seats:** how many sites, apps or teammates the plan covers.
- **Data:** on hosted plans your visitors' sessions live on the vendor's servers, under the vendor's terms.
- **Consent:** free or not, session replay generally needs consent in the EU and UK. See [Is session replay GDPR compliant?](/blog/is-session-replay-gdpr-compliant)

## Free Hotjar alternatives compared

| Tool | Free allowance | How long data is kept | Mobile apps | Where data lives | Open source |
| --- | --- | --- | --- | --- | --- |
| [Contentsquare Free](https://contentsquare.com/pricing/) | Up to 200,000 sessions a month, 1 project | One month of data access | Not stated on the free plan | Contentsquare | No |
| [Microsoft Clarity](https://learn.microsoft.com/en-us/clarity/faq) | No traffic limits | Recordings 30 days | Yes, iOS, Android and React Native | Microsoft | No |
| [PostHog](https://posthog.com/pricing) | 5,000 web and 2,500 mobile recordings a month, 1M events | Not stated on the pricing page | Yes, including React Native | PostHog's US or EU cloud, or self-hosted | MIT |
| [FullStory](https://www.fullstory.com/plans/) | 30,000 sessions a month, up to 10 users | 12 months | Web and mobile; free-plan coverage not stated | FullStory | No |
| [LogRocket](https://logrocket.com/pricing) | 1,000 sessions a month, web and mobile together | Not stated on the pricing page | Yes, including React Native | LogRocket | No |
| [Playback](https://github.com/Scylark/playback) | No cap beyond your own Supabase plan | 90 days by default; you choose | Yes, React Native and Expo | Your own Supabase project | MIT |

## The options, one by one

### Contentsquare Free

The official successor for new Hotjar users, and the most generous hosted session allowance here. **Choose it if** you want Hotjar's way of working and a vendor to run it. **Watch out for** one month of data and one project on the free plan.

### Microsoft Clarity

Clarity is free with [no traffic limits](https://learn.microsoft.com/en-us/clarity/faq): replays, heatmaps, rage and dead click detection, and mobile SDKs. The trade-offs:

- Recordings are kept for 30 days.
- The data goes to Microsoft.
- Since 31 October 2025, visitors from the EEA, the UK and Switzerland need a [valid consent signal](https://learn.microsoft.com/en-us/clarity/setup-and-installation/consent-mode) for Clarity to work fully.

**Choose it if** you run a marketing site and want the most for nothing.

### PostHog

PostHog combines product analytics, session replay, feature flags and surveys. Its [free allowance](https://posthog.com/pricing) is 5,000 web recordings, 2,500 mobile recordings and a million events a month, and you choose US or EU hosting. **Choose it if** you're a product team that wants analytics and replay together. **Watch out for** usage-based billing above the free allowance. You can self-host it, but PostHog says self-hosting is unsupported.

### FullStory

FullStory's [free plan](https://www.fullstory.com/plans/) is 30,000 sessions a month, 12 months of data and up to 10 users, which is a lot of history for nothing. Paid prices aren't published. **Choose it if** you want a year of history and expect to grow into a sales-led plan.

### LogRocket

LogRocket's [free plan](https://logrocket.com/pricing) is 1,000 sessions a month. Its Core plan is $83 a month, billed yearly, for 10,000 sessions. It's built for developers, with replays tied to errors, console logs and network requests. **Choose it if** you mostly debug, rather than study how people use the product.

### Playback

[Playback](/) is free and MIT-licensed. Your site or app sends sessions straight into your own Supabase project, and you host the dashboard as a static site. Nothing passes through a Playback server, because there isn't one. You get:

- replays
- heatmaps for web pages and app screens
- journeys
- trends, funnels and retention
- an AI-ready summary of any session

It covers websites and React Native and Expo apps in one dashboard. **Choose it if** you want the data in your own database, or have a React Native app.

## How to choose

| Your situation | Start with |
| --- | --- |
| Marketing site, no budget, fine with Microsoft holding data | Microsoft Clarity |
| You liked Hotjar and want the closest thing | Contentsquare Free |
| Product team wanting analytics, replay and surveys together | PostHog |
| You want a year of history | FullStory |
| Developers debugging errors | LogRocket |
| Data in your own database, or a React Native app | Playback |

## Moving off Hotjar

If you have an existing Hotjar account:

1. **Export what you'll want later.** Contentsquare's Hotjar page tells existing users to log in with their usual details, but doesn't say whether old data carries over to a new tool. Download any heatmaps, survey results and notes you need.
2. **Run the new tool alongside Hotjar for a couple of weeks.** You'll catch differences in how sessions and clicks are counted.
3. **Update your consent banner and privacy policy.** Name the new tool, and where its data is stored.
4. **Remove the old script** once you're happy, so visitors aren't recorded twice.

## When not to pick Playback

Playback isn't a straight Hotjar replacement. Skip it if:

- **you need surveys or feedback widgets.** Playback doesn't have them. PostHog does, and existing Hotjar accounts still include survey responses.
- **nobody on your team can set up a Supabase project.** It takes about 30 minutes with the [website quick start](https://github.com/Scylark/playback/blob/main/docs/quickstart-web.md), but someone has to own it.
- **you need a support contract, an SLA or a SOC 2 report.**
- **you need native Swift, Kotlin or Flutter SDKs.**
- **you want something proven over years.** Playback is new: version 2.0.0, December 2026.

## Questions

### Is there still a free Hotjar plan?

Only for existing accounts. New Hotjar accounts can't be created, and new users are sent to Contentsquare's free plan, which allows up to 200,000 sessions a month with one month of data. Existing Hotjar free accounts allow 35 sessions a day.

### What is the best free Hotjar alternative?

For a website where you're happy for Microsoft to hold the data, Microsoft Clarity: it's free with no traffic limits, though recordings are kept for 30 days. If you want the data in your own database, or have a React Native app, Playback is free and open source.

### Is there an open-source Hotjar alternative?

Yes. PostHog (MIT), OpenReplay (mostly AGPLv3) and Playback (MIT) all offer session replay you can run yourself, and Matomo offers heatmaps and recordings as a paid plugin. [Open-source and self-hosted session replay](/blog/open-source-session-replay) compares what each needs to run.

### Does Microsoft Clarity have limits?

Clarity has no traffic limits, but recordings are kept for 30 days, and visitors from the EEA, the UK and Switzerland need a consent signal for Clarity to work fully.

### Which free Hotjar alternative works for mobile apps?

Microsoft Clarity, PostHog and LogRocket have React Native SDKs, and all of them need a native build. Playback supports React Native and Expo and runs in Expo Go. [Session replay for React Native and Expo](/blog/react-native-session-replay) compares them.
