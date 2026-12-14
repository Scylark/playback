---
title: Case study: Playback on WattPlan, a live cycling coach app
seo_title: Case study: Playback on WattPlan's web and phone app
description: How a cycling coach app added session replay, heatmaps and analytics with Playback: where personal data hid, what recordings cost, and what changed as a result.
date: 2026-12-14
summary: WattPlan, a cycling coach app with a website and a Capacitor phone app, was Playback's first production install, in November 2026. Recording every web visit costs about 1 to 2 MB a visit and about 15 MB a day. Four places leaked other people's ids or names into recordings before launch, and were fixed. Every gap WattPlan hit became a fix in Playback, and its own loader shrank from 497 lines to about 220.
keywords: session replay case study, playback wattplan, capacitor session replay, session replay storage size, session replay privacy
related: is-session-replay-gdpr-compliant, react-native-session-replay, what-is-session-replay
---

[WattPlan](https://wattplan.cc) is a cycling coach: training plans, ride analysis and a coach you can chat with, on the web and as an iPhone and Android app. Manual Focus, my studio, works on it. In November 2026 it became the first live product to run Playback, which was still called Recap then.

This is what happened, with the measurements. Most of it applies to any site or app that shows people their own data.

## At a glance

| | WattPlan |
| --- | --- |
| Product | WattPlan, a cycling coach |
| Website | Static pages with no build step, on Firebase Hosting |
| Phone app | The same pages in a Capacitor app, on iOS and Android |
| Playback | Recap 1.3 (the same software, renamed Playback in 2.0), copied into the site |
| Data | A separate Supabase project in London, kept for 90 days |
| Collected on the web | Screens, taps, scroll depth, six custom events, and a replay of every visit |
| Collected in the app | Screens, taps, scroll depth and events; no recordings |
| Live | Website on 27 November 2026, with the privacy policy that describes it |

## How it was set up

- **A separate Supabase project.** Riders' accounts and training data stay in Firebase. Playback's project holds only visit records, so its free 500 MB is all Playback's. It's in London because the riders mostly are.
- **The script copied into the site, not loaded from a CDN.** WattPlan has no build step and its phone app must work offline. A local copy also needs no change to the Content Security Policy. Both files' sha384 hashes are pinned in a test, so an accidental change fails the build.
- **Web and app as separate apps** in one dashboard. The phone app serves its pages from Capacitor's `localhost`, so it passes `hosts: ['localhost']` only when running natively.
- **One name per screen.** `/app/ride-review`, `/ride_review.html` and the phone app's copy were the same screen under three addresses. A `screenName` function folds them into `/ride_review`, so funnels and heatmaps add up.
- **A switch for riders.** Account & data → Usage analytics calls `optOut()`. It stops counting and recording at once, deletes anything not yet sent, and stops every other open WattPlan tab too. It also sets the flag Google Analytics already read, so one switch turns off both.

## Deciding what's private

Before writing any code, WattPlan looked at real screens and decided what could be recorded. A rider's own data could be: training, rides, coach conversations, notes, account and subscription screens. Recordings show those as the rider saw them. Typing never shows, because Playback masks every form field.

The rule that came out of it is short: **hide other people's information**. That meant:

- the coach area, where a coach looks at their riders
- notifications, which can name other riders
- an admin's alerts
- the rider's own photo, for a reason the next section explains

Payments happen in the App Store and Google Play sheets, outside the app's pages, so card details are never on a recorded screen.

## Where personal data hid

A recording is a copy of the page, so things nobody sees on screen end up in it too. We recorded our own visits and read them, and found four:

| Where | What was in it | Fix |
| --- | --- | --- |
| An image address | The profile photo's URL included the account's id | `data-playback-private` on every avatar, which shows as a blank box in replays |
| A `data-*` attribute | Buttons on the My coach screen carried the coach's account id | Buttons now carry a row number, and the ids stay in the script |
| A query string | A coach's page was `coach-rider.html?rider=<id>`, so recording it would have stored another rider's id | Playback now strips the query and `#fragment` from every recorded address |
| `aria-label` | Plan calendar days were labelled with ride and event names | `labels: 'none'`, plus a fixed `data-ut-label="Calendar day"` |

None of these would have shown up in a design review. They only turn up when you record a visit and look at what was captured.

## What recordings cost

These are web recordings, measured on WattPlan's live pages on 27 November 2026. A multi-page site sends a full snapshot of each page as it loads, then small changes:

| Page | Full snapshot | Of which inlined CSS |
| --- | --- | --- |
| Metrics | 130 KB | 76 KB |
| Rides | 150 KB | 74 KB |
| Today | 177 KB | 82 KB |
| Ride review (two-hour ride with a map) | 178 KB | 91 KB |
| Progress | 195 KB | 78 KB |
| Plan (280 inline SVGs) | 642 to 732 KB | 80 KB |

- **Inlined CSS is about 75 to 90 KB of every page.** It's what makes a replay look right months later, after the stylesheet has changed.
- **Scrolling and taps add a few KB a minute** after the snapshot.
- **Charts drawn on `<canvas>` need `recordings.canvas`.** The ride review's charts added about 250 KB of pictures in the first second (about 25 KB each), then nothing while they stayed still. A ride review page view came to about 500 KB.
- **A typical five-page visit is 1 to 2 MB.** Recording every visit came to about 15 MB a day at late-November traffic.

At that rate the default 300 MB recordings limit fills in about three weeks. New recordings then wait for the 90-day clean-up to free space, so raise the limit or keep recordings for less time before that happens. That's why Playback has limits for recordings separate from visit counts: new recordings stop at 300 MB in all and at 10 MB per visit, while visits keep being counted.

## Some pages aren't worth recording

The workout player runs for an hour or more while the trainer's numbers change every second. It was 2 of the first 10 recorded visits, but 12.2 MB of the first 19.5 MB of recordings. One visit hit the 10 MB cap in 15 minutes, which also left the rest of that visit unrecorded.

Nobody watches an hour of numbers ticking over. WattPlan now counts visits to the player but doesn't record them, and the page with the Start button is still recorded. That became Playback's `data-record-exclude-paths` option (1.3.2). It's different from `excludePaths`, which stops a page being counted at all.

## Sampling, and what a session is

- **Recording one tab in ten was too few at WattPlan's size.** After a day there were 2 replays from 17 visits. WattPlan moved to recording every visit on 28 November. Playback's free limits cover a small app recording everything; a busy one should sample.
- **The sampling decision sticks to a tab.** Playback decides once per tab whether to record, so raising the rate doesn't change tabs already open. WattPlan's loader clears the old decision once the rate is 1.
- **An open tab isn't one long visit.** The dashboard showed visits of 4, 6 and 28 hours: a few minutes of use, then a tab left open overnight. Website sessions now end after 30 minutes without activity (1.3.3), as in most analytics tools.

## Heatmaps on a real website

WattPlan's first web heatmaps came out in a phone-sized frame with no scrolling. That was Playback treating a web page like an app screen. The fixes:

- Taps are placed where they were on the page, not in the window. A heatmap shows the whole length of the page.
- Depth is kept in CSS pixels. A desktop tap at 3,000 px had been landing at 4,000 px on a wider recording.
- Pages that load their content after signing in looked blank under the taps. The dashboard now applies the page's changes up to the first tap, or 10 seconds.

The details are in [heatmaps.md](https://github.com/Scylark/playback/blob/main/docs/heatmaps.md).

## Custom events

WattPlan tracks six moments: finishing onboarding, each onboarding step, connecting Strava, Garmin or Wahoo, creating a plan, finishing a workout and tapping upgrade.

Every event and property comes from a fixed list, and anything else is dropped or becomes `other`. The tests feed names and emails into `track()` to prove they never get through. Onboarding keeps its answers on the device until the last step, so the step event is the only record of where riders stop.

Rides synced from Strava or Garmin arrive through server webhooks while the app may be closed, so they can't be browser events. WattPlan counts rides recorded in the app instead.

## The phone app: counted, not recorded

The phone app counts screens, taps and scrolls but records nothing. That's deliberate. Its store answers declare **Product Interaction** for analytics, not linked to the rider and not used for tracking.

Recording the app's screens would change those answers. Replays would show the rider's name and email, so the data would be linked to them. Every kind of data a recorded screen shows (fitness, health, location, messages, purchases) would need Analytics added as a purpose, on both the App Store and Google Play. If WattPlan turns recordings on in the app, it will be in the same build that publishes those answers.

## What changed in Playback because of WattPlan

Every gap became a fix in Playback rather than code in WattPlan. WattPlan's loader went from 497 lines to about 220, most of it comments. Playback now does all of this itself:

| Before, in WattPlan's loader | Now in Playback |
| --- | --- |
| Checks for frames, Global Privacy Control and secret keys | Defaults for a live site when sending data |
| Its own host and admin-page checks | `hosts` and `excludePaths` |
| Its own `?recap=` test switch | `?playback=on / record / off / auto` and `Playback.status()` |
| Loading the recorder for sampled tabs | The recorder loads only in tabs being recorded, checked against its hash |
| A wrapper stripping queries from recorded addresses | Query and hash stripped from every recorded address |
| Deleting local data on opt-out | Opt-out deletes what wasn't sent and stops every open tab |
| Not there before | Canvas charts in replays, one private marker, recording limits, record-exclude paths, a 30-minute session timeout |

## Lessons for your own install

1. Use a separate Supabase project, in your users' region, and say where it is in your privacy policy.
2. Decide what's private with whoever owns the product before writing code. "Other people's information" is a good starting rule.
3. Record your own visit with `?playback=record` and read it, looking for ids in image addresses, `data-*` attributes and labels.
4. Measure your pages' snapshot sizes and set the recording limits before you go live.
5. Exclude long, busy screens from recording, but keep counting them.
6. Fire events where the outcome is certain (after the save succeeds), from a fixed list, and test that personal data is dropped.
7. Ship the privacy policy in the same release as Playback, and update the app store answers in the same build that adds recordings.

The full notes are in [docs/learnings.md](https://github.com/Scylark/playback/blob/main/docs/learnings.md). [AGENTS.md](https://github.com/Scylark/playback/blob/main/AGENTS.md) walks a coding agent through the install.

## Questions

### How much storage does session replay use?

On WattPlan's multi-page website, each page's full snapshot was 130 to 200 KB, or up to about 730 KB for a page with hundreds of inline SVGs. A typical five-page visit came to 1 to 2 MB, and recording every visit used about 15 MB a day. A single-page app sends one snapshot and then small changes, so it uses less.

### Does session replay work in a Capacitor app?

Yes. Capacitor apps serve their pages from `localhost`, so add `localhost` to Playback's `hosts` only when running inside the app. Give the app its own `appId` so web and app sessions stay separate. WattPlan's phone app counts screens and taps; turning on recordings also changes its App Store and Google Play privacy answers.

### What personal data can leak into a session recording?

Anything in the page, visible or not. WattPlan found account ids in an image address, a `data-*` attribute and a query string, and ride names in `aria-label`s. Form fields are always masked, but you have to record your own visits and look for the rest.

### Should I record every session?

On a small app, yes: one tab in ten gave WattPlan 2 replays from 17 visits. Leave out long, constantly changing screens such as video or workout players, and sample once traffic grows.
