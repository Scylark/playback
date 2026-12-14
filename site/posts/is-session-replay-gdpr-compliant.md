---
title: Is session replay GDPR compliant? What the CNIL, EDPB and ICO say
seo_title: Is session replay GDPR compliant? CNIL, EDPB and ICO
description: Session replay can be lawful in the EU and UK, but usually needs consent first. What the CNIL's 2026 recommendation, the EDPB and the ICO say, plus a checklist.
date: 2026-12-14
summary: It can be, but that depends on how you set it up, not on the tool. In the EU, session replay needs the visitor's consent before it starts. France's CNIL said so in a recommendation adopted in October 2026, which covers websites and apps. You also need masking, short retention and a contract with any vendor. The UK's new analytics exception is narrower than it looks.
keywords: is session replay gdpr compliant, session replay gdpr, session replay privacy, session recording consent, cnil session replay
related: what-is-session-replay, react-native-session-replay, open-source-session-replay
---

Most of the pages answering this question are written by companies that sell session replay. Their answer is "yes, with our tool". The honest answer is that compliance depends on how you set replay up, and since late 2026 there's a regulator's text that says exactly what that means.

This guide sets out what the regulators have published, with links to the primary texts, and separates what they say from my own reading. It was last checked on 14 December 2026. It isn't legal advice; for a product that handles health, financial or children's data, talk to a lawyer.

I maintain [Playback](/), an open-source session replay tool. Where its settings are relevant I say so, but nothing here depends on using it.

## Two laws, two questions

Session replay is covered by two separate sets of rules, and most confusion comes from mixing them up.

1. **Device access: the ePrivacy rules.** Article 5(3) of the ePrivacy Directive says you need consent to store information on, or read information from, someone's device, unless it's strictly necessary for the service they asked for. In France it's Article 82 of the Data Protection Act. In the UK it's regulation 6 of PECR. This applies whether or not the data is personal.
2. **The data itself: the GDPR.** A recording that can be linked to a person is personal data. You need a lawful basis, a clear privacy notice, data minimisation, a retention limit, a way to honour people's rights, and a contract with anyone who processes the data for you.

"We don't use cookies" doesn't get you out of the first one. The European Data Protection Board's [Guidelines 2/2023](https://www.edpb.europa.eu/system/files/documents/2024-10/edpb_guidelines_202302_technical_scope_art_53_eprivacydirective_v2_en_0.pdf), adopted in final form on 7 October 2024, say Article 5(3) covers "similar technologies" as well as cookies. Their examples include tracking pixels, URL tracking and local processing. Paragraph 34 says that instructing a device to send stored information through a protocol or an SDK is covered too. A replay script or SDK reads from the device to do its job.

## Does session replay need consent in the EU?

Yes, according to the only EU regulator that has published guidance specifically about it.

France's data protection authority, the CNIL, adopted a [recommendation on session replay](https://www.cnil.fr/fr/rejeu-de-session-recommandation) on 8 October 2026 (Deliberation 2026-114) and published it on 5 November 2026. The [full text (PDF, in French)](https://www.cnil.fr/sites/default/files/2026-11/rejeu_session_recommandation.pdf) says the trackers session replay uses involve read and write operations on the device. Those operations need prior consent: they don't exist only to make communication possible, and they aren't strictly necessary, because the service could be provided without them.

It applies to websites and mobile apps. On the web the trackers can be cookies; in apps, mobile identifiers.

Two caveats:

- The recommendation says it isn't regulatory in character and isn't exhaustive. It isn't a new law. It's how the CNIL reads the existing law, and what it will measure you against.
- I found no other EU or UK regulator with guidance dedicated to session replay as of December 2026. The CNIL's reasoning follows the EDPB's reading of Article 5(3), which applies across the EU. Assume consent is needed elsewhere in the EU unless your own regulator says otherwise.

## The UK: PECR and the new analytics exception

The UK changed its rules in 2026. Section 112 of the Data (Use and Access) Act 2025 came into force on [5 February 2026](https://www.legislation.gov.uk/uksi/2026/82/made). It adds an exception to PECR's consent rule for storage and access whose sole purpose is collecting statistical information about how a service is used, in order to improve it. To rely on it you must give clear information and a simple, free way to object.

The ICO published its [final guidance on storage and access technologies](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/) on 29 April 2026. Its [chapter on the exceptions](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/what-are-the-exceptions/) says the statistical exception is "not a broad exception". It covers aggregate statistics, not identifying, tracking or monitoring individuals. The ICO also says the same technology can't be used for other purposes at the same time.

The guidance doesn't mention session replay, session recording or heatmaps anywhere. What follows is **my reading, not the ICO's**. Counting visits and pooling tap positions into a heatmap look like aggregate statistics. Replaying one person's visit is watching an individual, which is what the ICO says the exception doesn't cover. Until the ICO says otherwise, ask UK visitors for consent before recording replays.

## What the CNIL expects in practice

The CNIL's recommendation is more practical than most guidance. These are its main measures, with the section of the PDF each comes from.

| CNIL expects | What that means | How to do it |
| --- | --- | --- |
| Limited purposes (§4) | Only three: finding technical errors, improving the experience, and customer support. Not ad retargeting | Write the purpose down; don't feed recordings into advertising |
| Clear banner wording (§5.2) | Session replay named as its own purpose on the first layer of the banner, with detail one click away | A separate consent toggle for "recording your visit to fix problems" |
| Masking on by default (§7.1) | Images, forms, text fields, fields filled in dynamically, clicks on on-screen keypads, chatbot conversations | Turn masking on before recording, then unmask only what you need |
| Never collect passwords or bank details (§7.3) | Blocked at collection, not hidden in the player | Use a tool that never sends them, and check it on your own forms |
| Record fewer sessions (§7.1) | Random sampling, recording only after a trigger event, or deleting unneeded sessions quickly | A sample rate, or recording only around an error |
| Fewer identifiers (§7.1) | A random session ID or a pseudonymous ID, not an account ID | Don't attach emails or names to sessions |
| Short retention (§7.2, annex 1) | A few months for errors and UX work, limited to the current version of the site; a few hours after the session ends for support | Automatic deletion, set per purpose |
| Delete one session (§7.2) | Tools should let you delete an individual session | Check you can find and delete one person's recordings |

## Controller, processor, or neither?

The CNIL's roles (§3.2) matter when you sign the contract:

- **You**, the site or app publisher, are generally the controller.
- **A vendor that only processes recordings for you** is a processor. You need a data processing agreement under Article 28 of the GDPR.
- **A vendor that reuses the data for its own purposes**, such as improving its product, is a controller for that reuse. It is also a joint controller with you for the read and write operations on the device. That needs an Article 26 arrangement, which is a much bigger commitment than a standard processing agreement.

Read the vendor's terms for any right to use your session data for its own purposes.

With a self-hosted or own-database tool there's no replay vendor in the data path. Your hosting provider is your processor instead (for Playback, that's Supabase), so you need its processing agreement. Self-hosting removes a third party. It doesn't remove the need for consent, masking or retention limits.

## Consent in practice

On a website:

- Don't load or start recording until the visitor agrees, and stop when they withdraw.
- Respect Global Privacy Control where you can.
- Put the consent switch where people can find it later, not just in the first banner.

In an app:

- Ask on your existing consent screen and start recording only after a yes.
- Give a settings switch that turns it off and deletes anything not yet uploaded.

With Playback, `data-require-consent="true"` on a website (or `requireConsent: true` in an app) records nothing until you call `Playback.optIn()` (`playback.optIn()` in apps). `optOut()` stops recording and deletes what wasn't sent, and Global Privacy Control is respected by default. On Shopify, `data-shopify-consent="true"` follows the store's own cookie banner.

## The US: wiretap lawsuits

There's no federal consent rule for session replay in the US. Instead, website owners and replay vendors have faced class actions under state wiretap laws, especially California's Invasion of Privacy Act. [Loeb & Loeb's July 2025 overview](https://www.loeb.com/en/insights/publications/2025/07/understanding-session-replay-legal-risks-and-how-to-mitigate-them) describes the claims and notes that courts disagree on key questions.

One appeal court decision is worth knowing. In [Popa v. Microsoft](https://cdn.ca9.uscourts.gov/datastore/opinions/2025/08/26/24-14.pdf) (9th Circuit, 26 August 2025), a shopper sued over Microsoft Clarity recordings on a pet-supplies retailer's website. She claimed under Pennsylvania's wiretap law and for intrusion upon seclusion. The court upheld the dismissal because she hadn't shown a concrete injury, so she had no standing to sue in federal court. It didn't decide whether session replay is lawful, and state courts and other circuits may see it differently.

The practical steps are the same as in Europe:

- Disclose session replay in your privacy policy.
- Ask for consent where you can.
- Mask anything sensitive.
- Don't record pages where people type health or financial details.

## App Store and Google Play disclosures

Both stores make you declare what analytics SDKs collect, including third-party ones:

- **Apple's [App Privacy details](https://developer.apple.com/app-store/app-privacy-details/)** list taps, clicks and scrolling under **Product Interaction**. You must declare collection by "third-party partners whose code you integrate". The data counts as linked to the user if you attach a user ID. It counts as tracking only if it's combined with other companies' data for advertising, or shared with data brokers.
- **Google Play's [Data safety form](https://support.google.com/googleplay/android-developer/answer/10787469)** covers this under **App activity → App interactions**, and you must include what third-party libraries and SDKs collect.

Playback's [mobile privacy notes](https://github.com/Scylark/playback/blob/main/docs/mobile-privacy.md) have copy-paste answers for both forms and a privacy manifest block.

## Checklist

- **Purpose:** written down, limited to fixing errors, improving the experience or support. Not advertising.
- **Consent:** collected before recording starts, separately named in the banner, easy to withdraw.
- **Masking:** on by default; form fields, passwords and payment details never collected; personal text on screen marked private.
- **Sampling:** record a share of sessions, or only after a trigger.
- **Identifiers:** random or pseudonymous, not emails.
- **Retention:** automatic deletion; months at most for UX work, hours for support.
- **Rights:** you can find and delete one person's sessions.
- **Contracts:** a processing agreement with your vendor or host, and checked terms on reuse.
- **Disclosure:** privacy policy, App Store and Google Play answers updated.
- **Test it:** watch your own session on every sensitive screen before going live.

## Questions

### Do I need a cookie banner for session replay if it doesn't use cookies?

In the EU, yes. The consent rule covers reading and storing information on a device by any means, not only cookies. The EDPB says it includes SDKs and similar technologies, and the CNIL's session replay recommendation covers mobile identifiers in apps.

### Is Microsoft Clarity GDPR compliant?

That depends on how you use it, as with any tool. Microsoft has required a valid consent signal for visitors from the EEA, the UK and Switzerland since [31 October 2025](https://learn.microsoft.com/en-us/clarity/setup-and-installation/consent-mode). Without one, Clarity doesn't work fully for those visitors.

### Does self-hosting make session replay GDPR compliant?

No. Keeping recordings in your own database removes a third party and makes deletion and retention easier to control. You still need consent, masking, a retention limit and a privacy notice.

### How long can I keep session recordings?

The CNIL suggests a few months for fixing errors and improving the experience, limited to the current version of the site. For customer support it suggests a few hours after the session ends. Set automatic deletion rather than relying on someone to clear them.

### Is session replay legal in the US?

There's no federal ban, but it has drawn class actions under state wiretap laws. Disclose it in your privacy policy, ask for consent where you can and mask sensitive data.

### Does the UK's new analytics exception cover session replay?

The ICO's guidance doesn't say. The exception covers aggregate statistics to improve a service, not monitoring individuals. My reading is that individual replays need consent, while aggregated heatmaps and counts may fit the exception if you give clear information and a simple way to object.
