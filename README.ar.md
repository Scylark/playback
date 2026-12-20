<p align="center"><a href="README.md">English</a> | <strong>العربية</strong></p>

<div align="center">
  <img src="./assets/playback-logo.png" alt="Playback: دلو فشار مخطط يمشي ويلوّح بيده، فوق كلمة Playback" width="280" />
  <h1>Playback</h1>
  <p><strong>إعادة تشغيل الجلسات (session replay) وخرائط حرارية (heatmaps) وتحليلات المنتج، مفتوحة المصدر، للمواقع وتطبيقات React Native، وتعمل على Supabase الخاص بك.</strong></p>
  <p><a href="https://playbackux.com"><strong>playbackux.com</strong></a> · يتولى صيانته <a href="https://manual-focus.co.uk">James Vickers</a>.</p>

  <p>
    <a href="https://github.com/Scylark/playback/tags"><img src="https://img.shields.io/github/v/tag/Scylark/playback?color=131313&label=release" alt="latest release" /></a>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-131313" alt="MIT license" /></a>
  </p>
  <p>
    <a href="https://www.producthunt.com/products/recap-10?embed=true&amp;utm_source=badge-featured&amp;utm_medium=badge&amp;utm_campaign=badge-recap-10"><img src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1352288&amp;theme=light" alt="Playback on Product Hunt" width="200" height="43" /></a>
  </p>

  <br />
  <img src="./assets/playback-demo.gif" alt="لوحة تحكم Playback: جلسة هاتف تُعاد مع كل نقرة مدرجة بجانبها، ثم خريطة حرارية للنقرات ومسار تحويل" width="800" />
  <p><a href="https://playback-dashboard-demo.vercel.app"><strong>افتح العرض التوضيحي المباشر</strong></a> · بيانات نموذجية، دون حاجة إلى التسجيل</p>
</div>

<!-- rename:keep-start -->
> **كان اسم Playback هو Recap حتى الإصدار 2.0.0.** المواقع والتطبيقات التي أُعدّت بالاسم القديم تستمر في العمل: الكائن العام
> `Recap`، والعلامتان `data-recap-private` و`data-recap-mask`، ومفتاح `?recap=`، وما حفظته المتصفحات والتطبيقات
> بالاسم القديم (ولا سيما إلغاء الاشتراك) لا تزال كلها تُقرأ. تحتفظ قاعدة البيانات بأسماء جداولها التي تبدأ بـ
> `recap_`. راجع [docs/rename-plan.md](./docs/rename-plan.md).
<!-- rename:keep-end -->

## جرّب العرض التوضيحي المباشر

**[playback-dashboard-demo.vercel.app](https://playback-dashboard-demo.vercel.app)** هي لوحة التحكم كاملة مع بيانات نموذجية من تطبيق متجر وهمي وموقع ويب: عمليات إعادة تشغيل الجلسات (session replay)، وخرائط حرارية (heatmaps)، ومسارات تحويل (funnels)، وصفحة التثبيت. لا شيء تفعله هناك يُحفظ. لتشغيلها بنفسك، شغّل `npm run demo` في `dashboard/`.


## البدء

| لديك | ابدأ من هنا | الوقت |
| --- | --- | --- |
| موقع ويب مباشر، ولا مطور متاح | [Playback على موقع ويب مباشر في 30 دقيقة](./docs/quickstart-web.md): قاعدة بيانات مجانية، لوحة تحكم، ثم وسم واحد. صفحة **التثبيت** في لوحة التحكم تكتب الوسم لك وتخبرك أين تلصقه في Google Tag Manager، WordPress، Webflow، Shopify، Framer، Squarespace أو Wix. | 30 دقيقة |
| وكيل برمجة (Claude Code، Cursor، Codex) | الخطوات 1 إلى 3 من نفس الدليل، ثم انسخ الموجّه من علامة تبويب **التثبيت → مع وكيل برمجة** في لوحة التحكم إلى وكيلك. | 20 دقيقة |
| تطبيق React Native أو Expo | اطلب من وكيلك البرمجي اتباع [AGENTS.md](./AGENTS.md). | 30 دقيقة |
| نموذج أولي لاختباره مع أشخاص، بدون خلفية (backend) | [البدء السريع](#quick-start): وسم نص برمجي واحد، البيانات تبقى في المتصفح. | 1 دقيقة |

**خرائط حرارية للمواقع:** الصفحة كاملة بطولها الكامل للهاتف، الجهاز اللوحي، وسطح المكتب، مرسومة من زيارة مسجلة، مع عمق التمرير، خط الطي، النقرات الغاضبة (rage taps) والنقرات الميتة، وشرائح حسب أحداثك الخاصة. راجع [docs/heatmaps.md](./docs/heatmaps.md).

تضع Playback على منتج حقيقي؟ اقرأ [ما تعلمناه عند فعل ذلك](./docs/learnings.md) أولاً: أين تختبئ البيانات الشخصية في التسجيلات، أحجام التخزين، إلغاء الاشتراك، تطبيقات Capacitor، وتسميات المتجر.

## لماذا Playback

**بياناتك تبقى في قاعدة بياناتك.** لا يوجد خادم Playback، حساب، أو رسوم. الجلسات تذهب من موقعك أو تطبيقك مباشرة إلى مشروع Supabase الخاص بك، حيث الباقة المجانية كافية، ولا يراها سوى الأشخاص الذين تضيفهم إلى لوحة التحكم.

**مواقع الويب وتطبيقات الهاتف في مكان واحد.** وسم نص برمجي واحد لموقع الويب، و SDK لتطبيقات React Native و Expo على iOS و Android. كلاهما يرسلان إلى نفس لوحة التحكم، مع عمليات إعادة تشغيل، خرائط حرارية، ونفس التحليلات.

**خاصة افتراضيًا.** حقول النموذج مقنعة دائمًا، النص المكتوب لا يُرسل أبدًا، وأي شيء تحدده كخاص يُستبعد من التسجيلات. Playback لا تضبط ملفات تعريف الارتباط، لا تخزن عناوين IP، وتحترم Global Privacy Control. حدود التخزين تبقيها داخل 500 MB المجانية من Supabase، والبيانات القديمة تُحذف بعد 90 يومًا.

**جاهزة للذكاء الاصطناعي.** **نسخ ملخص الذكاء الاصطناعي** يحول أي جلسة إلى ملاحظات يمكن لـ Claude أو ChatGPT التفكير فيها: أين تردد الأشخاص، نقر بشكل متكرر، أو ذهبوا ذهابًا وإيابًا، وليس مجرد إحداثيات خام. Playback نفسها لا ترسل شيئًا لأي خدمة ذكاء اصطناعي.

**يمكن لوكيل البرمجة الخاص بك تثبيتها.** [AGENTS.md](./AGENTS.md) يرشد Claude Code، Cursor، Codex أو Copilot خلال كل خطوة، بما في ذلك أسئلة الخصوصية، وصفحة التثبيت في لوحة التحكم تكتب الموجّه لك.

**ما زالت سطرًا واحدًا للنماذج الأولية.** اترك قاعدة البيانات وستعمل Playback بالطريقة الأصلية: وسم نص برمجي واحد في عمل (artifact) على Claude، معاينة Vercel، موقع Framer، أو HTML عادي، مع عدم خروج أي شيء من المتصفح حتى تصدره.

## ما تلتقطه Playback

- **مواقع النقر** مع محددات CSS مولدة تلقائيًا وتسميات عناصر دلالية
- **عمق التمرير** لكل صفحة، مع تتبع المعالم الرئيسية والمستمر
- **تدفق التنقل** — أي الصفحات زارها المستخدمون، بأي ترتيب، ولأي مدة
- **أنماط التفاعل** — التردد، النقر السريع، الرجوع للخلف

كل شيء تتم معالجته في المتصفح. لا ملفات تعريف ارتباط. لا عناوين IP. البيانات تبقى على الجهاز حيث يعمل الاختبار ما لم تصدرها أو تضبط `data-endpoint` (راجع [المتقدم](#advanced)).

<a id="mobile-apps-beta"></a>

## تطبيقات الهاتف (إصدار تجريبي)

Playback تعمل الآن في تطبيقات React Native و Expo الإنتاجية أيضًا. المطورون يضيفون SDK مرة واحدة؛ أصحاب التطبيقات يراجعون جلسات المستخدمين الحقيقية في لوحة تحكم يستضيفونها بأنفسهم.

- **SDK** في [`sdk-react-native/`](./sdk-react-native): نقرات، شاشات، عمق التمرير، أحداث مخصصة، طابور غير متصل، موافقة وأخذ عينات. لا تسجل النص المكتوب أبدًا. يمكنها اختياريًا التقاط صورة واحدة لكل شاشة من هاتف الاختبار، فتظهر الخرائط الحرارية ما تم النقر عليه، وتسجيلات شاشة اختيارية لإعادة تشغيل الجلسة تتوقف على الشاشات الخاصة وأثناء الكتابة.
- **قاعدة بياناتك الخاصة**: بضعة ملفات SQL في [`supabase/`](./supabase) تضبط الجداول والوصول المقفل في مشروع Supabase مجاني.
- **لوحة التحكم** في [`dashboard/`](./dashboard): إعادة تشغيل الجلسة، الرحلات، خرائط حرارية للنقرات فوق شاشات حقيقية، معدلات خروج الشاشة، ملخصات جلسة بالذكاء الاصطناعي بنقرة واحدة، وتحليلات على نمط Mixpanel (الاتجاهات، ومسارات التحويل، والاحتفاظ، والتفصيلات، والأحداث المخصصة)، تُنشر على حساب Vercel أو Netlify الخاص بك.

لا يوجد خادم Playback، حساب، أو رسوم. وجّه وكيلك البرمجي إلى [AGENTS.md](./AGENTS.md) واطلب منه تثبيت Playback: الدليل يرشده خلال كل خطوة، بما في ذلك إفصاحات خصوصية Apple و Google ([docs/mobile-privacy.md](./docs/mobile-privacy.md)). للنظر أولاً، افتح [العرض التوضيحي المباشر](https://playback-dashboard-demo.vercel.app) أو شغّل `npm run demo` في `dashboard/`. كيف تُختبر: [docs/testing.md](./docs/testing.md). جرّبها على هاتفك في حوالي 20 دقيقة: [docs/try-it-on-your-phone.md](./docs/try-it-on-your-phone.md).

![لوحة تحكم Playback: جلسة هاتف أُعيد تشغيلها، متوقفة على نقرة، مع كل خطوة مدرجة بجانبها](./docs/images/dashboard-session.png)

<p>
  <img src="./docs/images/dashboard-overview.png" alt="نظرة عامة: الجلسات، ومتوسط المدة، وعدد مرات انتهاء الجلسة عند كل شاشة" width="49%" />
  <img src="./docs/images/dashboard-heatmap.png" alt="خريطة حرارية لصفحة ويب بطولها الكامل، مع العناصر الأكثر نقرًا والنقرات الميتة" width="49%" />
</p>

<a id="add-playback-to-a-live-website"></a>

## إضافة Playback إلى موقع ويب مباشر

يمكن للنص البرمجي للويب إرسال الجلسات إلى نفس مشروع Supabase ولوحة التحكم مثل تطبيقاتك المحمولة، لذا الويب، iOS، و Android يجلسون جنبًا إلى جنب في مجموعة تحليلات واحدة. يستغرق حوالي 30 دقيقة، والإعدادات الافتراضية مصممة لموقع عام: لا تحتاج لأي كود خاص بك حوله. اترك `supabase` وستستمر Playback في العمل بالطريقة الأصلية، مع عدم خروج أي شيء من المتصفح.

**خطوة بخطوة، مع التوقيتات ونشر لوحة التحكم بنقرة واحدة: [Playback على موقع ويب مباشر في 30 دقيقة](./docs/quickstart-web.md).** صياغة سياسة الخصوصية وإجابات App Store و Google Play موجودة في [docs/privacy-and-store-labels.md](./docs/privacy-and-store-labels.md).

**1. قاعدة البيانات.** ألصق [`supabase/setup.sql`](./supabase/setup.sql) في محرر SQL لمشروع Supabase واضغط تشغيل (هو كل الترحيلات في ملف واحد، آمن للتشغيل مرة أخرى)، ثم أضف نفسك كمسؤول لوحة التحكم ([AGENTS.md](./AGENTS.md)، الخطوة 1، بها التفاصيل). انسخ رابط المشروع والمفتاح **anon أو publishable**. لا تستخدم أبدًا مفتاح `service_role` أو `sb_secret_…`: Playback ترفضه، تسجل خطأ، ولا ترسل شيئًا.

**2. ألصق وسم النص البرمجي** في كل صفحة، وغيّر القيم:

```html
<script defer
  src="https://cdn.jsdelivr.net/gh/Scylark/playback@v2.0.1/dist/playback.min.js"
  integrity="sha384-uNs8nT2do5tAh/tuPMK6BlvNeLdUt4jEYROolHqEGPzBFkl8cOMbVeiiFMVC5DSB" crossorigin="anonymous"
  data-app-id="my-site"
  data-supabase-url="https://your-project.supabase.co"
  data-supabase-key="sb_publishable_…"
  data-hosts="example.com,*.example.com"
  data-exclude-paths="/account,/admin"
  data-recordings="true"></script>
```

بهذا الوسم Playback:

- تعمل فقط على `example.com` ونطاقاتها الفرعية، ولا تفعل شيئًا على `localhost` أو عمليات النشر للمعاينة؛
- لا تفعل شيئًا على الصفحات التي يبدأ مسارها بـ `/account` أو `/admin`؛
- لا تظهر للزوار أي لوحة باحث، اختصار، أو ضغط بثلاث أصابع؛
- تسمي النقرات فقط من `aria-label`، `title`، `alt` وما شابه، أبدًا من النص الظاهر على الشاشة؛
- لا تلتقط شيئًا عندما يرسل المتصفح [Global Privacy Control](https://globalprivacycontrol.org/)؛
- لا تفعل شيئًا داخل iframe، لذا صفحة مضمّنة في موقع آخر لا تُحتسب؛
- تسجل كل زيارة لإعادة التشغيل، مع كل حقل نموذج مقنع، حتى تصل التسجيلات لحدها في صفحة التخزين في لوحة التحكم (300 MB إجمالًا و 10 MB لكل زيارة للبدء؛ الزيارات لا تزال تُحتسب بعد ذلك).
  في موقع مزدحم، أضف `data-record-sample="0.2"` لتسجيل تبويب واحد من خمسة؛ التبويبات المسجلة فقط هي التي تحمل المسجل.
  الصفحات المتروكة مفتوحة لوقت طويل وتتغير كل ثانية (مشغل فيديو أو تمرين، لعبة، لوحة تحكم مباشرة) تملأ التخزين بإعادة تشغيل لا أحد يراها: اذكرها في `data-record-exclude-paths="/player,/watch"` فتُحتسب لكن لا تُسجل.

**3. حدّد ما هو خاص** بعلامة الخصوصية الوحيدة:

```html
<section data-playback-private>Order history, messages, account details</section>
<p>Signed in as <span data-playback-mask>Jo Bloggs</span></p>
```

| العلامة | ماذا تفعل |
| --- | --- |
| `data-playback-private` (أو `class="playback-private"`) | النقرات عليها وكل ما بداخلها لا تُحتسب، وتُستبعد من التسجيلات. على `<html>` أو `<body>` تتوقف أيضًا عن تتبع عمق التمرير للصفحة |
| `data-playback-mask` (أو `class="playback-mask"`) | نصها لا يُستخدم أبدًا لتسمية نقرة أو عنوان، ويظهر كـ `*` في التسجيلات. فقط `data-ut-label` الخاص بك لا يزال يمكنه تسمية نقرة بداخلها |

حقول النموذج مقنعة دائمًا. الأسماء القديمة `data-ut-no-track`، `ut-block` و `ut-mask` لا تزال تعمل.

**4. الموافقة.** إذا كان زوارك يجب أن يوافقوا أولاً، أضف `data-require-consent="true"` واستدعِ `Playback.optIn()` من لافتة ملفات تعريف الارتباط. في متجر Shopify، أضف `data-shopify-consent="true"` بدلاً من ذلك: Playback تتبع لافتة ملفات تعريف الارتباط الخاصة بالمتجر (راجع [Playback على متجر Shopify](./docs/shopify.md)). في كلتا الحالتين، أعطهم مخرجًا:

```js
Playback.optIn();   // remembered in this browser
Playback.optOut();  // stops at once, deletes anything not yet sent and the copy kept in this browser; other open tabs follow it
```

**5. تحقّق منها.** افتح موقعك مع `?playback=on` ووحدة التحكم في المتصفح مفتوحة. Playback تسجل لماذا تعمل أو لا تعمل، ما ترسله، وحجم كل تسجيل. ثم ابحث عن الجلسة في لوحة التحكم.

### مفاتيح الاختبار

أضف واحدًا لأي عنوان. يُذكر للتبويب حتى يغلق التبويب.

| العنوان | في هذا التبويب |
| --- | --- |
| `?playback=on` | يعمل حتى حيث `hosts` يقول لا (`localhost`، نشر للمعاينة)، يسجل في وحدة التحكم، ويرسل الجلسة مهما كان معدل العينة |
| `?playback=record` | نفس الشيء، ويسجل الصفحة لإعادة التشغيل مهما قال `data-record-sample` |
| `?playback=off` | لا شيء يعمل: يبقي زياراتك خارج الأرقام |
| `?playback=auto` | يمسح المفتاح (الإعداد المحفوظ) |

### `Playback.status()`

```js
Playback.status(); // { running: false, recording: false, reason: 'host-not-listed' }
```

`running` تقول ما إذا كانت Playback تلتقط في هذه الصفحة، `recording` ما إذا كان يتم تسجيل صفحة هذا التبويب لإعادة التشغيل، و `reason` لماذا:

| `reason` | المعنى |
| --- | --- |
| `running` | تلتقط |
| `not-started` | `Playback.init()` لم يعمل بعد |
| `host-not-listed` | اسم المضيف هذا ليس في `hosts` |
| `excluded-path` | هذه الصفحة تطابق `excludePaths` |
| `gpc` | المتصفح يرسل Global Privacy Control |
| `opted-out` | الزائر استدعى `Playback.optOut()` |
| `consent-needed` | `requireConsent` مفعّل و `Playback.optIn()` لم يُستدعَ، أو `shopifyConsent` مفعّل ولافتة ملفات تعريف الارتباط في المتجر لا تسمح بالتحليلات (بعد) |
| `in-frame` | الصفحة داخل iframe |
| `secret-key` | مفتاح Supabase هو مفتاح سري |
| `switched-off` | فُتح `?playback=off` في هذا التبويب |

عند تفعيل `debug` (أو `?playback=on`)، يُسجل السبب مرة واحدة في وحدة التحكم.

<a id="options"></a>

### الخيارات

لكل سمة في وسم السكريبت خيار مطابق في `Playback.init()`. "عند الإرسال" يعني أن الجلسات تذهب إلى لوحة تحكم (`supabase` أو `remote` أو `Playback.connect()`)؛ وبدون واحدة، تُطبق القيم الافتراضية للنموذج الأولي القديم.

| وسم السكريبت | `Playback.init()` | الافتراضي | ماذا يفعل |
| --- | --- | --- | --- |
| `data-app-id` | `appId` | اسم المضيف | اسم لهذا الموقع في لوحة التحكم، مثل `my-shop-web` |
| `data-supabase-url`، `data-supabase-key` | `supabase: { url, anonKey }` | لا شيء | رابط مشروعك ومفتاح anon أو publishable |
| `data-hosts` | `hosts` | في كل مكان | أسماء المضيفين للتشغيل عليها: `example.com` بالضبط، أو `*.example.com` للنطاقات الفرعية (اذكر الاثنين لتغطيتهما معًا). قائمة فارغة لا تشغل في أي مكان |
| `data-exclude-paths` | `excludePaths` | لا شيء | بادئات المسارات التي لا يعمل فيها شيء (`/admin` يغطي أيضًا `/admin/users` و `/admin.html`). `Playback.init()` تقبل أيضًا تعبيرات منتظمة |
| `data-recordings="true"` | `recordings` | إيقاف | تسجيل الصفحات لإعادة التشغيل (انظر [التسجيلات](#recordings)) |
| `data-record-sample` | `recordings.sampleRate` | `1` | نسبة علامات التبويب المسجلة، من `0` إلى `1` |
| `data-record-canvas` | `recordings.canvas` | إيقاف | تسجيل مخططات `<canvas>` كصور: `true` لإطارين في الثانية، أو رقم |
| `data-session-timeout-minutes` | `sessionTimeoutMs` | 30 دقيقة | تنتهي الجلسة بعد هذا الوقت بدون نشاط (تغييرات الصفحة، نقرات، تمرير، أحداث مخصصة)، والنشاط التالي يبدأ جلسة جديدة. تبديل علامات التبويب وإغلاق الصفحة لا يُحسبان. ارفعه للصفحات التي يشاهدها الناس دون لمس، مثل مشغل التمارين |
| `data-record-exclude-paths` | `recordings.excludePaths` | لا شيء | بادئات مسارات تُحسب ولا تُسجل: مشغلات، ألعاب، لوحات تحكم مباشرة. في تطبيق صفحة واحدة، يتوقف التسجيل في تلك المسارات ويُستأنف (من لقطة جديدة) عندما ينتقل التطبيق إلى غيرها. `Playback.init()` تقبل أيضًا تعبيرات منتظمة |
| `data-recordings-src` | `recordings.src` | بجانب `playback.min.js` | من أين يُحمّل `playback-rrweb.min.js` |
| `data-recordings-integrity` | `recordings.integrity` | لا شيء | تجزئة سلامة المورد الفرعي لهذا الملف |
| `data-mask-text` | `recordings.maskText` | علامة الإخفاء | `"true"` يستبدل كل النص في عمليات إعادة التشغيل بـ `*`، أو محدد CSS للأجزاء المراد إخفاؤها |
| `data-require-consent="true"` | `requireConsent` | `false` | لا تسجل شيئًا حتى `Playback.optIn()` |
| `data-shopify-consent="true"` | `shopifyConsent` | `false` | في متجر Shopify: لا تسجل شيئًا حتى تسمح لافتة ملفات تعريف الارتباط بالتحليلات، وتتوقف إذا سحب الزائر الموافقة (انظر [Playback على متجر Shopify](./docs/shopify.md)) |
| `data-panel="true"` | `panel` | إيقاف عند الإرسال، تشغيل خلاف ذلك | لوحة الباحث، اختصارها، واللمس المطول. `"false"` يوقفها في كل مكان |
| `data-labels` | `labels` | `'attributes'` عند الإرسال، `'text'` خلاف ذلك | مصدر تسميات النقر (انظر [تسمية العناصر](#element-labelling)) |
| `data-respect-gpc="false"` | `respectGPC` | `true` عند الإرسال | هل يتوقف الالتقاط عند تفعيل التحكم العالمي في الخصوصية |
| `data-allow-in-frames` | `allowInFrames` | `false` عند الإرسال | يعمل داخل الإطارات المضمنة (iframes) |
| `data-debug="true"` | `debug` | `false` | يسجل في وحدة التحكم. `?playback=on` يفعل ذلك لعلامة تبويب واحدة |
| `data-strip-query-params="false"` | `stripQueryParams` | `true` | الاحتفاظ بسلاسل الاستعلام في العناوين المسجلة (الهاش يُحذف دائمًا) |
| | `screenName(path)` | المسار | الاسم لاحتساب الصفحة تحته، مثل `(path) => path.replace(/\.html$/, '')` لاحتساب `/plan` و `/plan.html` كشاشة واحدة. لا تُرجع شيئًا للإبقاء على المسار |

`screenName` (والتعبيرات المنتظمة في `excludePaths`) تحتاج كود: أضف `data-auto-init="false"` للوسم واستدعِ `Playback.init({ screenName })` من سكريبتك الخاص بعد تشغيل الوسم (انظر [في تطبيق Capacitor](#in-a-capacitor-app) للنمط). إعدادات الوسم الأخرى لا تزال تُطبق.

<a id="recordings"></a>

### التسجيلات

تستخدم تسجيلات الصفحات [rrweb](https://github.com/rrweb-io/rrweb) 2.2.2، نفس الإصدار الذي تشغله لوحة التحكم. تلتقط هيكل الصفحة وتغييراته بدلاً من الصور، لذا عمليات إعادة التشغيل حادة وسلسة، بما في ذلك التمرير والقوائم المفتوحة. ما لا تحتفظ به التسجيلات أبدًا:

- **أي شيء مكتوب.** كل حقل نموذج مُقنع، والحقول المخفية والملفات أيضًا، وكذلك كل منطقة قابلة للتحرير (`contenteditable`، `role="textbox"`: صناديق المحادثة ومحررات النصوص الغنية).
- **الأسرار في العناوين.** يحتفظ عنوان الصفحة بأصله ومساره فقط، ويفقد كل رابط وصورة وعنوان CSS على موقعك سلاسل الاستعلام والهاش أيضًا، لذا لا يمكن لرمز إعادة تعيين أو تسجيل دخول في شريط العناوين الوصول إلى قاعدة البيانات عبر رابط تخطي `#main`. عناوين المواقع الأخرى تترك كما هي. (عناوين Next.js `/_next/image` و Astro `/_image` تحتفظ بمعاملات الحجم، لذا الصور لا تزال تظهر.)
- **وسوم meta للرموز** (`csrf-token` وما شابه) تفقد محتواها.
- **أجزاء `data-playback-private`**، التي تُستبعد بالكامل.

إذا كان أحد محددات `data-mask-text` أو `blockSelector` الخاصة بك غير صالح، يسجل Playback خطأ ولا يسجل تلك الصفحة، بدلاً من التسجيل دون علامات الخصوصية الخاصة بك. يتم التحقق من ملف المسجل مقابل التجزئة المضمنة في `playback.min.js`، لذا يتم رفض `playback-rrweb.min.js` المعدل بجانبه. بناء الوحدة يتجاهل أي `window.rrweb` موجود بالفعل على الصفحة ما لم تضبط `recordings: { useGlobalRrweb: true }`.

مع وسم السكريبت، `data-recordings="true"` هو كل ما يلزم: علامة تبويب تم أخذ عينة منها تحمل `playback-rrweb.min.js` (مسجل rrweb، حوالي 23 كيلوبايت مضغوط) من نفس مجلد `playback.min.js`، وعلامات التبويب الأخرى لا تحمله أبدًا. إذا كنت تستضيف `playback.min.js` بنفسك، ضع `playback-rrweb.min.js` من `dist/` بجانبه. إذا تعذر تحميل المسجل (سياسة أمان محتوى لا تسمح بالمجلد، مثلاً)، يستمر Playback دون عمليات إعادة تشغيل ويوضح السبب في وضع التصحيح.

في وضع التصحيح، يسجل Playback حجم كل لقطة صفحة كاملة ويحذر فوق 2 ميجابايت: فوق 2.5 ميجابايت تتوقف التسجيلات لتلك الجلسة، لذا ضع علامة `data-playback-private` على الأجزاء الكبيرة. التسجيلات تحتاج `supabase/migrations/*_recap_dom.sql`. جربها مع متجر الاختبار في [`examples/web-test-shop/`](./examples/web-test-shop).

### مع أداة تجميع (bundler)

`npm install playback-ux` (الذي يثبت rrweb 2.2.2 معه). استيراد الوحدة لا يبدأ شيئًا حتى تستدعي `Playback.init()`:

```js
import Playback from 'playback-ux';
import { record } from 'rrweb'; // or recordings: { src: '/playback-rrweb.min.js' }, copied from playback-ux/dist, to load it only in sampled tabs

Playback.init({
  appId: 'my-site',
  supabase: { url: 'https://your-project.supabase.co', anonKey: 'sb_publishable_…' },
  hosts: ['example.com', '*.example.com'],
  excludePaths: ['/account', /^\/orders\/\d+/],
  recordings: { record }, // every visit; add sampleRate: 0.2 to record one tab in five
  screenName: (path) => path.replace(/\.html$/, ''),
});
Playback.track('signed_up', { plan: 'pro' }); // custom events for funnels
```

بدون `record` أو `src`، لا يمكن لبناء الوحدة العثور على المسجل، ويوضح وضع التصحيح ذلك.

### على متجر Shopify

ألصق الوسم في `layout/theme.liquid` الخاص بسمتك مع `data-shopify-consent="true"`، وأضف بكسل الدفع إلى أحداث عملاء Shopify، ليتم احتساب خطوات الدفع والطلبات أيضًا. صفحة التثبيت في لوحة التحكم تكتب كليهما: حدد **متجر Shopify**. [Playback على متجر Shopify](./docs/shopify.md) يحتوي على الخطوات، ما يرسله البكسل، وكيفية اختباره.

<a id="in-a-capacitor-app"></a>

### في تطبيق Capacitor

داخل تطبيق Capacitor، اسم مضيف الصفحة هو `localhost` افتراضيًا، لذا `hosts` يستثني التطبيق، مثل خادم التطوير الخاص بك. لاحتساب التطبيق أيضًا، أضف `data-auto-init="false"` للوسم وقرر في سكريبتك الخاص:

```html
<script>
  // After the deferred Playback tag has run.
  document.addEventListener('DOMContentLoaded', () => {
    const inApp = window.Capacitor?.isNativePlatform?.() === true;
    Playback.init({ hosts: inApp ? ['localhost'] : ['example.com', '*.example.com'] });
  });
</script>
```

نفس النمط يمرر `screenName` أو تعبيرات `excludePaths` المنتظمة.

<!-- rename:keep-start -->
### الترقية إلى 2.0.1

حدّث إصدار الوسم وتجزئة `integrity` الخاصة به (أعلاه)؛ في حالة الاستضافة الذاتية، انسخ `playback.min.js` من الإصدار
(`playback-rrweb.min.js` لم يتغير). Playback متاح على npm بدءًا من هذا الإصدار: `npm install playback-ux`.

- تم الإصلاح: استيراد `playback-ux` في بيئة لا يوجد فيها متصفح، مثل التصيير على الخادم (server rendering) في Next.js، كان يُطلق
  خطأ `history is not defined`. أصبح الآن يُحمّل في أي مكان، ولا يعمل شيء حتى تستدعي `init()`.
- تم الإصلاح: فشل `require('playback-ux')` لأن Node قرأ بناء CommonJS كوحدة ES. أصبح ملفا البناء الآن
  `dist/playback.cjs` و `dist/react.cjs`.
- تم الإصلاح: كان `playback-ux/react` يستورد ملفًا غير موجود في الحزمة. أصبح الآن يستورد `playback-ux`.

### الترقية إلى 2.0.0: أصبح Recap الآن Playback

حدّث عنوان الوسم والإصدار وتجزئة `integrity` (أعلاه): الملفات أصبحت الآن `playback.min.js` و`playback-rrweb.min.js`. في حالة الاستضافة الذاتية، انسخ **كلا الملفين** من الإصدار. النسخة المحفوظة باسم `recap.min.js` تبحث عن `recap-rrweb.min.js` بجانبها، فإما أن تحتفظ باسمي الملفين القديمين أو تستخدم الاسمين الجديدين معًا.

- لا يلزم تغيير أي شيء آخر. الكائن العام `Recap` (و`Recap.Recap`)، وسمة `data-recap`، والعلامتان `data-recap-private` و`data-recap-mask`، و`class="recap-private"`، و`?recap=on` وما حفظته المتصفحات تحت الأسماء القديمة (الجلسة، والمعرف المجهول، ولا سيما إلغاء الاشتراك) لا تزال تعمل. استخدم الأسماء الجديدة في التعليمات البرمجية الجديدة.
- باستخدام أداة تجميع (bundler)، الحزمة أصبحت الآن `playback-ux`: `npm install playback-ux`، ثم `import Playback from 'playback-ux'`. للإبقاء على `import Recap from 'recap-ux'` مؤقتًا، ثبّتها تحت الاسم القديم: `npm install recap-ux@npm:playback-ux`. أسماء التصدير القديمة لا تزال موجودة.
- React Native: الحزمة أصبحت الآن `@playback-ux/react-native`، مع `PlaybackProvider` و`playback.track()` وما إلى ذلك. الأسماء القديمة لا تزال مصدرة، والطابور ومعرّف التثبيت وإلغاء الاشتراك المحفوظة تحت الاسم القديم تنتقل كما هي. للإبقاء على الاستيراد من `@recap-ux/react-native`، اجعل هذا الاسم اسمَ الاعتمادية (dependency): `npm install @recap-ux/react-native@npm:@playback-ux/react-native`.
- Shopify: الصق بكسل صفحة الدفع (checkout pixel) الجديد من صفحة التثبيت في لوحة التحكم. القديم لا يزال يحترم عمليات إلغاء الاشتراك، لكن خطوات الدفع الخاصة به تظهر كجلسة منفصلة.
- قاعدة البيانات لم تتغير: جداولها ودوالها التي تبدأ بـ `recap_` تحتفظ بأسمائها، ولا حاجة إلى تشغيل أي SQL.
<!-- rename:keep-end -->

<!-- rename:keep-start: earlier releases, under the old names -->
### الترقية إلى 1.4.0

حدّث إصدار الوسم وتجزئة `integrity` الخاصة به (أعلاه)؛ إذا كنت تستضيف ذاتيًا، انسخ `recap.min.js` من الإصدار (`recap-rrweb.min.js` لم يتغير).

- جديد: متاجر Shopify. `data-shopify-consent="true"` (أو `shopifyConsent: true`) يتبع لافتة تعريف الارتباط الخاصة بالمتجر عبر واجهة برمجة تطبيقات خصوصية عملاء Shopify، وبكسل دفع من صفحة التثبيت في لوحة التحكم يحسب خطوات الدفع والطلبات. انظر [Recap على متجر Shopify](./docs/shopify.md).
- لا شيء يتغير للمواقع التي لا تضبطه.

### الترقية إلى 1.3.4

حدّث إصدار الوسم وتجزئة `integrity` الخاصة به (أعلاه)؛ إذا كنت تستضيف ذاتيًا، انسخ `recap.min.js` من الإصدار (`recap-rrweb.min.js` لم يتغير).

- تم الإصلاح: عند انتهاء جلسة بعد توقف أثناء فشل التحميلات (عدم اتصال، مثلًا)، كانت الأحداث والتسجيل التي لم تُرسل بعد تُفقد. مرسلها الآن يستمر في المحاولة، تحت معرف تلك الجلسة، حتى تُرسل، و`Recap.optOut()` تحذفها أيضًا. اكتشفه Codex بمراجعة تثبيت حقيقي.

### الترقية إلى 1.3.3

حدّث إصدار الوسم وتجزئة `integrity` الخاصة به (أعلاه)؛ إذا كنت تستضيف ذاتيًا، انسخ `recap.min.js` من الإصدار (`recap-rrweb.min.js` لم يتغير).

- تم الإصلاح: الجلسة الآن تنتهي بعد 30 دقيقة بدون نشاط، والنقرة التالية، التمرير، تغيير الصفحة أو الحدث المخصص يبدأ جلسة جديدة على الصفحة التي يوجد عليها الزائر. من قبل، استمرت جلسة الموقع طالما كانت علامة التبويب مفتوحة: علامة تبويب متروكة ليلًا صنعت جلسة 28 ساعة، وإغلاقها بعد ساعات مدد الجلسة إلى ذلك الحين. `data-session-timeout-minutes` (`sessionTimeoutMs`) يغير الـ 30 دقيقة.

### الترقية إلى 1.3.2

حدّث إصدار الوسم وكلتا تجزئتي `integrity` (أعلاه)؛ إذا كنت تستضيف ذاتيًا، انسخ الملفين من الإصدار.

- جديد: `data-record-exclude-paths` (`recordings.excludePaths`) يحسب الصفحات ولا يسجلها، للصفحات المتروكة مفتوحة طويلًا وتتغير كل ثانية. مشغل تمارين حقيقي ملأ حد زيارته 10 ميجابايت في 15 دقيقة.

### الترقية إلى 1.3.1

إصدار خصوصية وأمان. حدّث إصدار الوسم وكلتا تجزئتي `integrity` (أعلاه)، وإذا كنت تستضيف الملفات بنفسك، انسخ **كلا** `recap.min.js` و `recap-rrweb.min.js` من نفس الإصدار: يُتحقق الآن من المسجل مقابل تجزئة مضمّنة في `recap.min.js`، ويُرفض أي ملف أقدم أو أحدث.

- التسجيلات تُقنّع المناطق القابلة للتحرير (صناديق المحادثة، محررات النصوص الغنية)، الحقول المخفية والملفات، ووسوم meta للرموز، وتزيل سلاسل الاستعلام والهاش من العناوين على موقعك، وليس عنوان الصفحة فقط.
- `data-mask-text` أو `blockSelector` غير صالح يوقف تسجيل تلك الصفحة (مع خطأ في وحدة التحكم).
- `labels: 'attributes'` لم تعد تتبع `aria-labelledby`، ومحددات النقر تتخطى معرفات العناصر التي تبدو كبيانات شخصية (`@`، أو ثلاثة أرقام متتالية).
- `track()` تُسقط الأحداث التي لا يمكن إرسال خصائصها أو تتجاوز 8 كيلوبايت، بدلاً من إيقاف الطابور.
- إلغاء الاشتراك ينهي الجلسة في علامة التبويب هذه؛ الاشتراك مجددًا يبدأ جلسة جديدة.
- بناء الوحدة يتجاهل `window.rrweb` الموجود على الصفحة ما لم يكن `recordings.useGlobalRrweb` صحيحًا.

### الترقية من 1.2

- **كاسر:** بمجرد ذهاب الجلسات إلى لوحة تحكم، لوحة الباحث، اختصارها، واللمس المطول تكون متوقفة ما لم تضبط `panel: true` (`data-panel="true"`). `panel: false` لا يزال يوقفها في كل مكان.
- وبمجرد الإرسال أيضًا، يُوقف التحكم العالمي في الخصوصية (GPC) الالتقاط (`respectGPC: false` لتغيير ذلك)، ولا يعمل شيء داخل إطار مضمّن (`allowInFrames: true`)، ويُرفض مفتاح Supabase السري.
- التسجيلات تحمل rrweb بنفسها: يمكنك إسقاط `<script>` rrweb الذي أضفته قبل Recap.
- مع وسم السكريبت، `window.Recap` الآن هي واجهة البرمجة نفسها، لذا `Recap.init()`، `Recap.optIn()` و `Recap.status()` تعمل كما هو مكتوب هنا. `Recap.Recap` و `Recap.default` لا تزال تعمل أيضًا.
- عناوين الصفحات المسجلة لم تعد تتضمن سلسلة الاستعلام (ما لم يكن `stripQueryParams: false`) أو الهاش.
<!-- rename:keep-end -->

<a id="quick-start"></a>

## بداية سريعة

أضف سطرًا واحدًا لأي نموذج أولي:

```html
<script defer src="https://cdn.jsdelivr.net/gh/Scylark/playback@v2.0.1/dist/playback.min.js"
  integrity="sha384-uNs8nT2do5tAh/tuPMK6BlvNeLdUt4jEYROolHqEGPzBFkl8cOMbVeiiFMVC5DSB" crossorigin="anonymous"></script>
```

هذا كل شيء. يبدأ Playback التسجيل بصمت. عندما تكون جاهزًا للمراجعة، اضغط `Alt+Shift+Y` لفتح لوحة الباحث.

## تصدير تحليل الذكاء الاصطناعي

انقر على **"تصدير للذكاء الاصطناعي"** في لوحة الباحث للحصول على ملخص JSON منظم مُحسّن لتحليل LLM. الصقه في Claude مع قالب الموجّه المرفق للحصول على تحليل UX كامل يغطي نقاط الاحتكاك، أنماط التنقل، ملاحظات إمكانية الوصول، وتوصيات محددة.

الملخص هو سرد بشري قابل للقراءة للجلسة، وليس إحداثيات خام — يمكن للذكاء الاصطناعي التفكير في *"تردد المشارك لمدة 12 ثانية، ثم نقر على عنصر غير مُسمّى ثلاث مرات في تتابع سريع قبل التراجع"* بطريقة لا يمكنه فعلها مع تفريغ قيم `pageX`/`pageY`.

## الاختبارات الحضورية المُدارة (moderated)

عندما تختبر حضورياً وتريد إضافة مشارك آخر، افتح نفس النموذج الأولي في علامة تبويب متصفح جديدة. ينشئ Playback جلسة جديدة لكل علامة تبويب، لذا يتم التقاط كل مشارك بشكل منفصل.

على الهاتف أو الجهاز اللوحي لا توجد لوحة مفاتيح لـ `Alt+Shift+Y` — اضغط **بثلاثة أصابع** على الشاشة لمدة **1.5 ثانية** تقريباً بدلاً من ذلك. إنها إيماءة "مخفية" عمداً (لا يوجد زر على الشاشة)، لذا لا تظهر أبداً كشيء قد يلاحظه المشارك أو ينقر عليه.

لوحة الباحث تتضمن الآن:

- أيقونة مساعدة `Session` مباشرة بجانب التسمية
- تلميح عند التحويم/التركيز مع: "لإضافة مشارك آخر، افتح هذا النموذج الأولي في علامة تبويب جديدة."
- اختصار `Open in new tab` (فتح في علامة تبويب جديدة) داخل التلميح

نص برمجي للتحقق من الاختبار المُدار جاهز للتشغيل موجود في [`examples/in-person-usability-validation.md`](./examples/in-person-usability-validation.md).

## التهيئة

جميع الخيارات هي سمات `data-*` على وسم النص البرمجي. إعدادات الإرسال إلى لوحة التحكم، وبوابة الموقع المباشر، موجودة تحت [إضافة Playback إلى موقع ويب مباشر](#options).

| السمة | الافتراضي | الوصف |
|-----------|---------|-------------|
| `data-session-name` | تلقائي | تسمية لهذه الجلسة، مثل `"participant-04"` |
| `data-show-panel` | `"false"` | إظهار لوحة الباحث عند التحميل |
| `data-panel` | `"true"`، أو `"false"` مع Supabase | لوحة الباحث، اختصارها، واللمس المطول. `"false"` يوقفها؛ `"true"` يبقيها مفعلة عندما تذهب الجلسات أيضاً إلى لوحة التحكم |
| `data-shortcut` | `"alt+shift+y"` | اختصار لوحة المفاتيح للوحة الباحث. التنسيق: مفاتيح التعديل ومفتاح واحد موصولة بـ `+`، مثل `"ctrl+shift+y"`. `"false"` لعدم وجود اختصار |
| `data-labels` | `"text"`، أو `"attributes"` مع Supabase | مصدر تسميات النقر: `"text"`، `"attributes"` أو `"none"` (انظر [تسمية العناصر](#element-labelling)) |
| `data-require-consent` | `"false"` | لا تسجل شيئاً حتى تستدعي الصفحة `Playback.optIn()` |
| `data-shopify-consent` | `"false"` | على متجر Shopify: اتبع لافتة ملفات تعريف الارتباط الخاصة بالمتجر (انظر [Playback على متجر Shopify](./docs/shopify.md)) |
| `data-auto-init` | `"true"` | `"false"` ينتظر استدعاء الصفحة لـ `Playback.init()`، مع إعدادات الوسم تحته |
| `data-playback` | لا شيء | يحدد هذا الوسم كـ Playback، إذا أعدت تسمية الملف. لا يحدد شيئاً على الصفحة: علامات الخصوصية هي `data-playback-private` و `data-playback-mask` |
| `data-supabase-url` | لا شيء | رابط مشروع Supabase الخاص بك. مع `data-supabase-key`، تذهب الجلسات أيضاً إلى لوحة تحكم Playback (انظر [إضافة Playback إلى موقع ويب مباشر](#add-playback-to-a-live-website)) |
| `data-supabase-key` | لا شيء | **مفتاح anon العام أو المفتاح القابل للنشر** في Supabase. مفتاح `service_role` أو `sb_secret_` يُرفض |
| `data-app-id` | اسم مضيف الصفحة | اسم لهذا الموقع في لوحة التحكم، مثل `my-shop-web` |
| `data-app-version` | لا شيء | إصدار موقعك، يظهر في لوحة التحكم |
| `data-recordings` | `"false"` | مع إعداد Supabase: تسجيل الصفحات لإعادة التشغيل في لوحة التحكم. علامات التبويب التي تقع ضمن العينة تحمّل `playback-rrweb.min.js` من بجانب `playback.min.js` |
| `data-mask-text` | لا شيء | مع التسجيلات: `"true"` يستبدل كل النص في عمليات إعادة التشغيل بـ `*`، أو محدد CSS للأجزاء المراد إخفاؤها |
| `data-hosts`, `data-exclude-paths`, `data-respect-gpc`, `data-allow-in-frames`, `data-record-sample`, `data-record-canvas`, `data-record-exclude-paths`, `data-session-timeout-minutes`, `data-recordings-src`, `data-recordings-integrity`, `data-debug` | | انظر [الخيارات](#options) |
| `data-endpoint` | لا شيء | رابط URL لإرسال الأحداث الملتقطة إليه على دفعات (انظر [المتقدمة](#advanced)) |
| `data-strip-query-params` | `"true"` | إزالة سلاسل الاستعلام من عناوين URL المسجلة. اضبط على `"false"` للإبقاء عليها |
| `data-touch-trigger` | `"true"` | اضغط بثلاثة أصابع على الشاشة لفتح/إغلاق اللوحة على أجهزة اللمس |
| `data-touch-trigger-fingers` | `3` | عدد نقاط اللمس المتزامنة المطلوبة |
| `data-touch-trigger-hold-ms` | `1500` | مدة الضغط (مللي ثانية) قبل تبديل اللوحة |

### اختصار لوحة المفاتيح لا يعمل

يتم مطابقة الاختصار على المفتاح الفعلي، لكن تطبيق آخر لا يزال يمكنه المطالبة بمجموعة المفاتيح قبل أن يراها المتصفح. إذا لم يفعل `Alt+Shift+Y` شيئاً:

- **إضافات المتصفح:** افتح `chrome://extensions/shortcuts` في Chrome وابحث عن نفس المجموعة. امسحها أو غيّرها هناك.
- **تطبيقات أخرى:** تحقق من أي أدوات مفاتيح اختصار عالمية، مثل الإملاء، تسجيل الشاشة أو تطبيقات المشغّلات.
- **Windows:** `Alt+Shift` هو مفتاح تبديل لغة لوحة المفاتيح الافتراضي. إذا كان نظامك يستخدمه، اختر اختصاراً مختلفاً.

لاستخدام مفتاح مختلف، اضبط `data-shortcut` على وسم النص البرمجي، مثلاً `data-shortcut="ctrl+shift+y"`.

<a id="element-labelling"></a>

## تسمية العناصر

يُحتسب النقر على العنصر الذي استُهدف: أقرب زر، رابط، عنصر تحكم في نموذج، عنصر بدور قابل للنقر، أو عنصر به `data-ut-label`. النقر على أيقونة داخل زر هو نقرة على الزر.

يُسمّي Playback العنصر من، بالترتيب: `data-ut-label`، `aria-label`، `aria-labelledby`، `title`، `alt`، النص المرئي
(أول 50 حرفاً) و `placeholder`. إعداد `labels` يحد ذلك: `'text'` يستخدمها كلها،
`'attributes'` كل شيء ما عدا النص المرئي و `aria-labelledby` (الذي يشير إلى نص مرئي)، و
`'none'` فقط `data-ut-label`. الافتراضي هو `'text'`
بينما تبقى البيانات في المتصفح و `'attributes'` بمجرد ذهاب الجلسات إلى لوحة التحكم. للعناصر الغامضة،
أضف تسميات صريحة:

```html
<button data-ut-label="Submit assessment">Save</button>
<div data-ut-label="Filter panel">...</div>
```

لإبقاء الأشياء الحساسة خارج التسجيل، استخدم علامة الخصوصية وعلامة الإخفاء:

```html
<section data-playback-private>No taps counted, and left out of recordings</section>
<span data-playback-mask>Never used in labels, and masked in recordings</span>
```

`data-playback-private` (أو `class="playback-private"`) يغطي كل شيء بداخله؛ على `<html>` أو `<body>` يوقف أيضاً عمق التمرير. داخل `data-playback-mask` (أو `class="playback-mask"`)، فقط `data-ut-label` يمكن أن يسمي نقرة:
لا `aria-label` ولا `title` ولا `alt` ولا `aria-labelledby` ولا `placeholder` ولا النص. الأسماء القديمة لا تزال تعمل:
`data-ut-no-track` و `ut-block` تعني نفس `data-playback-private`، و `ut-mask` نفس
`data-playback-mask`.

<a id="advanced"></a>

## المتقدمة

### إرسال الأحداث إلى خادمك الخاص

اضبط `data-endpoint` على وسم النص البرمجي إلى رابط URL تتحكم فيه. يرسل Playback الأحداث الملتقطة إلى ذلك الرابط على دفعات، باستخدام `navigator.sendBeacon` مع بديل `fetch`. لا يُرسل شيء إلا إذا ضُبط هذا الخيار، وتستقبل نقطة النهاية نفس البيانات التي تظهرها اللوحة.

### جلسات الويب في لوحة التحكم

إذا كنت تستخدم لوحة تحكم Playback لتطبيق جوال (انظر [تطبيقات الهاتف](#mobile-apps-beta))، يمكن لمكتبة الويب الإرسال إلى نفس مشروع Supabase: انظر [إضافة Playback إلى موقع ويب مباشر](#add-playback-to-a-live-website). تظهر الصفحات، النقرات، عمق التمرير، وتبديل علامات التبويب في لوحة التحكم مع المنصة `web`. النص المكتوب لا يُلتقط أبداً. بدون إعدادات Supabase لا يتغير شيء: اللوحة والتخزين المحلي يعملان كما كانا دائماً.

## التطوير

```bash
git clone https://github.com/Scylark/playback.git
cd playback
npm install
npm run dev          # Watch mode with example page
npm test             # Run unit tests
npm run build        # Build dist/ bundles
```

تفاصيل هيكل المشروع والعمارة موجودة في [`ARCHITECTURE.md`](./ARCHITECTURE.md).

## الأمان

كيف يتم حماية Playback، الإعدادات التي يجب على كل مالك التحقق منها، وماذا يمكن لشخص يحمل مفتاحك العام أن يفعل وما لا يستطيع: [docs/security.md](./docs/security.md). أبلغ عن المشكلات بشكل خاص من خلال
[تنبيه أمني](https://github.com/Scylark/playback/security/advisories/new).

## المساهمة

المساهمات مرحب بها. يرجى قراءة [`CONTRIBUTING.md`](./CONTRIBUTING.md) قبل فتح طلب سحب. للتغييرات الكبيرة، افتح مشكلة أولاً لمناقشة ما تريد تغييره.

## الترخيص

الشيفرة مرخصة بموجب MIT. راجع [LICENSE](./LICENSE). تميمة الفشار لا يشملها هذا الترخيص: إنها رسوم جاهزة مرخصة من Vecteezy لاستخدام Playback وحده، لذا يُرجى عدم إعادة استخدامها في مشاريع أخرى.

---

<div align="center">
  <sub>صُنع بعناية للمصممين الذين يريدون إطلاق نماذج أولية أفضل.</sub>
</div>
