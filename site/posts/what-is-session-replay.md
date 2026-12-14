---
title: What is session replay? How it works, what it records, and when to use it
seo_title: What is session replay? How it works and when to use it
description: How session replay works on websites and in mobile apps, what it records and must never record, how it differs from heatmaps, and when it's worth using.
date: 2026-12-14
summary: Session replay records what a person does on a website or app, such as page changes, clicks, taps and scrolls, and rebuilds it so you can watch their visit. On a website it records changes to the page, not a video. In an app it takes pictures of the screen or reads its layout. A well-set-up tool masks typed text and personal details before anything leaves the device.
keywords: what is session replay, session recording, session replay vs heatmaps, how session replay works
related: react-native-session-replay, is-session-replay-gdpr-compliant, open-source-session-replay
---

Session replay is the closest you can get to looking over someone's shoulder without being in the room. You see where they paused, what they tapped twice, and the moment they gave up. This guide explains how it works under the hood, because that decides what it can show you, what it can leak, and what it costs to run.

I build [Playback](/), an open-source session replay tool, so I'll use it as an example where it helps. The explanations apply to any tool.

## How session replay works on a website

A website replay is not a screen recording. The recording script takes one snapshot of the page's structure (the HTML elements and their styles) when the visit starts. After that it records each change: an element added, a class switched, text updated, the page scrolled, the pointer moved, a link clicked. The player rebuilds the first snapshot in a sandboxed frame and applies the changes in order, at the speed they happened.

Many tools, including Playback, PostHog and Sentry, build on [rrweb](https://github.com/rrweb-io/rrweb), an MIT-licensed library that does exactly this. Recording changes rather than pixels has three consequences:

- **It's small.** A few minutes of browsing is usually far smaller than the same minutes as video, because most of a page doesn't change.
- **Text stays text.** The tool can mask it before it's sent, rather than trying to blur pixels afterwards.
- **Some things don't come through.** Content drawn on a canvas, video players, and frames loaded from another site need extra options or aren't recorded at all. If a page builds its layout from stylesheets the player can't load later, the replay can look broken even though the visit was fine.

## How session replay works in a mobile app

An app has no page structure to copy, so mobile tools use one of three methods:

| Method | How it works | Good at | Watch out for |
| --- | --- | --- | --- |
| Screenshots | The SDK takes a small picture of the screen at intervals, and after taps or scrolls | Looks exactly like the app, including custom drawing | Masking has to cover the right pixels; pictures cost more data |
| Layout (wireframe) | The SDK reads the native view tree and redraws it as boxes and text | Small, and sensitive views can be dropped by type | Looks like a sketch of the app, not the app |
| Hybrid | Screenshots, with the layout used to find and black out sensitive views | Real look, with masks placed by view type | Text drawn by graphics libraries can slip past the masks |

Sentry's React Native replay, for example, [takes screenshots and uses the view hierarchy to place masks](https://docs.sentry.io/platforms/react-native/guides/expo/session-replay/). Datadog's mobile replay [redraws wireframes](https://docs.datadoghq.com/session_replay/mobile/).

Playback's React Native SDK is screenshot-based. It takes a small JPEG about once a second, plus two quick extra frames after a tap, scroll or screen change, and skips frames where nothing moved. It stops after 600 frames, about ten minutes, and pauses entirely while the keyboard is open or a screen marked private is showing. Those moments appear as "Hidden for privacy" in the replay. One limit applies to every screenshot-based React Native tool: a native modal opens its own window, which a capture of the app's main view can't see.

## What session replay records, and what it should never record

What's recorded varies by tool, but a typical web or app session contains:

- the pages or screens visited, in order, with timings
- clicks and taps, with their position and, where known, the element's name
- scrolling, and how far down each page or list the person got
- the device type, screen size, operating system, language and app version
- custom events your own code sends, such as `checkout_completed`

Debugging tools also record console errors and network requests. UX tools usually don't.

What should never leave the device:

- passwords, card numbers and one-time codes
- anything typed into a form, unless you have a specific reason and a lawful basis
- personal details shown on screen: names, addresses, order histories, messages, health information

Good tools mask form fields by default. Playback always masks form fields on websites, never sends typed text from apps, and leaves out anything you mark private. Defaults only go so far, though. The most common leak is ordinary text on the page, such as "Hello, Sarah" in a header or an order list on an account page. Mark those parts private before you turn recording on.

## Session replay vs heatmaps

They answer different questions, and the best results come from using them together.

| | Session replay | Heatmap |
| --- | --- | --- |
| Question it answers | What did this person do, and why did it go wrong? | Where do people click or tap, and how far do they scroll? |
| Unit | One visit | Every visit to one page or screen, added up |
| Time to read | Minutes per session | Seconds per page |
| Best for | Finding the cause of a problem | Spotting where a problem is |
| Privacy risk | Higher: it shows one person's whole visit | Lower: positions are pooled across visits |

A heatmap shows that half your visitors tap a picture that isn't a link. A replay shows one of them tapping it three times, waiting, and leaving. Use the heatmap to find the problem and the replay to understand it.

## Session replay vs funnels and journeys

Funnels and journeys count. They tell you, for example, that a third of the people who open the basket never reach payment, and which screen they go to instead. Replays don't count anything, but they explain. Use the funnel to find the step where people drop out, then watch replays of people who dropped out at that step. Watching replays at random wastes time, because most sessions are uneventful.

## When session replay is worth it, and when it isn't

It earns its keep when:

- a customer reports a bug and you can't reproduce it
- a funnel step loses people and the numbers can't tell you why
- you've shipped a redesign and want to see real people use it within a day
- support needs to see what a person saw, with their permission

It's the wrong tool when:

- you need a number. Five replays of confused people don't mean most people are confused.
- you'd have to watch everything. Filter by behaviour (rage taps, dead clicks, people who left at one step) and watch those.
- the screens are mostly personal data. A banking or health app may get more from anonymous analytics than from recordings it has to mask almost entirely.

## Privacy and consent

In the EU and UK, session replay usually needs the visitor's consent before it starts, and France's data protection authority published a recommendation specifically about it in 2026. In the US, replay tools have been the target of wiretap lawsuits. Read [Is session replay GDPR compliant?](/blog/is-session-replay-gdpr-compliant) for what the regulators say and a checklist.

Where the recordings are stored matters too. With most tools they sit on the vendor's servers. With self-hosted or own-database tools, such as Playback, they stay in a database you control. That doesn't remove the need for consent, but it does remove a third party. [Open-source and self-hosted session replay](/blog/open-source-session-replay) compares the options.

## Questions

### Is session replay the same as session recording?

Mostly, yes. "Session recording" is the capture and "session replay" is watching it back, but vendors use the two terms for the same feature.

### Does session replay record what people type?

It shouldn't. Reputable tools mask form fields by default, and most never send passwords at all. Check the defaults in any tool you use, and test them on your own forms before going live.

### Is session replay a video?

On websites, no. The page structure and its changes are recorded and rebuilt in the player. On mobile, many tools do record images of the screen, but as small still frames rather than continuous video.

### Does session replay slow a site or app down?

It adds some work on the device, mostly when a page changes a lot or when an app takes screenshots. Tools keep this down by batching uploads, skipping unchanged frames and recording only a sample of sessions. Measure it on your slowest supported device before rolling it out.

### Can I use session replay for free?

Yes. Microsoft Clarity is free and hosted by Microsoft. Several tools have free tiers with monthly limits. Open-source tools, including Playback, are free to run on your own infrastructure. [Free Hotjar alternatives](/blog/free-hotjar-alternatives) compares what each free option gives up.
