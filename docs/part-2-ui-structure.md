# Part 2 — UI Structure (HTML / Bootstrap / CSS Variables)

> **المتحدث 2** · المحتوى: بنية الصفحات، نمط الـ placeholders، استخدام Bootstrap، آلية الـ theming، والـ state classes.
> الملف مستقل: لا تحتاج قراءة باقي الأجزاء.

---

## سياق سريع

**LorePrep**: موقع static (5 صفحات HTML + JavaScript بدون frameworks) لتتبع watch/play orders لـ franchises مثل Marvel و Star Wars. الـ data في ملفات JS (`DATA.mcu = [...]`)، والـ progress في `localStorage`. هذا الجزء يشرح **كيف الصفحات مبنية** وكيف يتفاعل الـ JavaScript مع الـ DOM والـ CSS.

---

## 1. خريطة الصفحات

| Page | Query params | Scripts | الدور |
|---|---|---|---|
| `index.html` | — | `registry`, `home` | اختيار universe + featured banner |
| `tracker.html` | `franchise` | registry + data + `common`, `state`, `render`, `tracker` | الـ watchlist |
| `details.html` | `franchise`, `id` | registry + data + `common`, `state`, `details` | entry واحد |
| `login.html` | — | `validation`, `login` | form |
| `signup.html` | — | `validation`, `signup` | form |

كل صفحة تحمّل Bootstrap من CDN ثم `css/style.css` **بعده** (حتى تتغلب قواعدنا عند التعارض):

```html
<html lang="en" data-bs-theme="dark">     <!-- Bootstrap dark mode -->
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="css/style.css">
```

---

## 2. النمط الأساسي: Skeleton + Placeholders

الـ HTML يعطي الهيكل فقط، والـ JS يملأ العناصر عن طريق **id**:

```html
<!-- tracker.html -->
<h1 id="franchise-title">Loading Universe...</h1>
<div id="entries-container" class="row g-3"></div>      <!-- فارغ: يُملأ بالـ JS -->
```
```js
document.getElementById("franchise-title").textContent = franchise.title;
```

الـ `id` هنا هو **العقد (contract)** بين الـ HTML والـ JS — تغيير id في HTML بدون تغييره في JS يكسر الصفحة بصمت.

### DOM hooks لكل صفحة

| Page | IDs |
|---|---|
| `index` | `franchise-grid`, `featured-banner`, `close-banner-btn`, `cd-days` `cd-hours` `cd-mins` `cd-secs` |
| `tracker` | `franchise-title` `franchise-subtitle` `franchise-goal`, `progress-text` `hours-remaining-text` `progress-fill`, `search-input` `sort-select` `tier-select` `medium-select` `spoiler-toggle`, `entries-container`, `reset-progress-btn` |
| `details` | `back-to-tracker`, `details-complete-btn`, `details-arc` `details-title` `details-subtitle` `details-badges` `details-cut-box` `details-why` `details-skip`, `prev-entry-link` `next-entry-link` |
| `login` / `signup` | `login-form` / `signup-form`, `name` `email` `password` `confirm`, `data-toggle-password` |

---

## 3. Bootstrap — ما المستخدم ولماذا

### 3.1 Grid (responsive)

```html
<div class="row g-3">                         <!-- g-3 = gap -->
  <div class="col-12 col-md-6 col-xl-4"> … </div>   <!-- 1 / 2 / 3 columns -->
</div>
```

| Prefix | min-width |
|---|---|
| (none) | 0 |
| `md` | 768px |
| `lg` | 992px |
| `xl` | 1200px |

كل **card** تُغلَّف بـ `col-*` div؛ الـ `row` يتولى الـ wrapping (flex-wrap).

### 3.2 Components المستخدمة

| Need | Bootstrap |
|---|---|
| Top bar | `navbar` |
| Sticky filter bar | `sticky-top` |
| Progress | `.progress` + `.progress-bar` (JS يغير `style.width`) |
| Inputs | `form-control`, `form-select`, `input-group` |
| Validation UI | `.is-invalid` + `.invalid-feedback` |
| Layout helpers | `d-flex`, `justify-content-between`, `gap-*`, `d-none d-md-inline-block` |

### 3.3 Form validation contract (يخدم Part 4)

```html
<div class="mb-3">
  <input type="email" id="email" class="form-control">
  <div class="invalid-feedback"></div>        <!-- نص الخطأ يكتبه JS -->
</div>
```
```js
input.classList.add("is-invalid");            // Bootstrap CSS يُظهر .invalid-feedback
input.parentElement.querySelector(".invalid-feedback").textContent = message;
```

القاعدة في Bootstrap: `.form-control.is-invalid ~ .invalid-feedback { display: block }` (general sibling selector)، فنكتفي بإضافة الـ class. في `input-group` الـ `.invalid-feedback` ما زال sibling لذلك يعمل أيضًا.

---

## 4. الـ Theming: CSS Variables من الـ Data

### 4.1 الـ tokens

```css
/* css/style.css */
:root {
  --bg-base: #090b10;   --bg-surface: #111520;   --bg-card: #161b29;
  --accent-primary: #6366f1;   --accent-secondary: #a855f7;
  --bg-tint: rgba(99,102,241,.16);
}
.entry-card { background: var(--bg-card); border-left: 4px solid var(--accent-primary); }
```

كل component يقرأ `var(--…)` ولا يستخدم ألوانًا ثابتة.

### 4.2 Runtime override (inline على `<html>`)

```js
// js/common.js
function applyTheme(franchise) {
  var style = document.documentElement.style;
  style.setProperty("--accent-primary", franchise.accentColor);
  style.setProperty("--bg-card", franchise.bgCard);
  // + bgBase, bgSurface, secondaryColor, bgTint
}
```

الـ inline style على `<html>` أعلى أولوية من `:root` الافتراضي → الصفحة كلها تتغير بلا CSS إضافي لكل universe.

### 4.3 Scope مختلف في الـ Home

في `home.js` تُضبط المتغيرات على **كل card فقط** وليس على الصفحة:

```js
card.style.setProperty("--accent-primary", franchise.accentColor);
```

نفس CSS variables تتوارثها العناصر الأبناء (inheritance) → كل card بألوانه والصفحة محايدة. **المفهوم:** CSS variables تتبع الـ cascade/inheritance، فالـ scope = العنصر الذي ضُبط عليه.

---

## 5. State Classes: JS يغيّر Class فقط

الـ JS لا يكتب ألوان أو styles؛ يضيف/يحذف class والـ CSS يقرر الشكل:

| Class | يضيفه | الأثر |
|---|---|---|
| `is-completed` | `render.js` | card مكتمل (border أخضر + gray + strike-through) |
| `spoiler-blur` | `render.js` / click | `filter: blur(5px)` على `.entry-why` |
| `is-invalid` | `validation.js` | حقل خاطئ + إظهار الرسالة |
| `medium-${medium}`, `tier-${tier}` | `render.js` | badge بحسب القيمة (dynamic class names) |

```js
why.classList.toggle("spoiler-blur");           // click to reveal / hide
```

**فصل المسؤوليات:** JS = logic، CSS = presentation. لذلك قيم `medium` و `tier` في الـ data يجب أن تطابق أسماء الـ classes بالضبط.

---

## 6. هيكل الـ Entry Card (يُبنى من `render.js`)

```
col-12 col-md-6 col-xl-4
└─ article.entry-card (.is-completed)
   ├─ .card-top   → .order-badge · .badge.medium-* · .badge.tier-* · .duration
   ├─ h3.entry-title (+ span.year)
   ├─ p.entry-arc
   ├─ p.entry-why (.spoiler-blur)
   ├─ .cut-banner (فقط إذا recommendedCut)
   └─ .card-actions → label.check-label > input.complete-checkbox · button.btn-details
```

### Custom toggle switch (بدون JS إضافي)

```css
#spoiler-toggle { appearance: none; /* يخفي شكل checkbox الأصلي */ }
#spoiler-toggle::after { content:""; transition: transform 180ms; }
#spoiler-toggle:checked::after { transform: translateX(14px); }
```

هو `<input type="checkbox">` حقيقي (accessible + يعطي `.checked`) مع pseudo-element للشكل.

---

## 7. تقنيات CSS مستخدمة في المشروع

| Technique | الاستخدام |
|---|---|
| `color-mix(in srgb, var(--accent-primary) 28%, …)` | اشتقاق borders/hover من لون واحد → يعمل مع كل theme |
| `mask-image: linear-gradient(...)` | تلاشي صورة الـ banner |
| `backdrop-filter: blur()` | الـ command bar عند الـ sticky |
| `position: absolute` + `z-1` | صورة خلفية خلف المحتوى داخل الـ card |
| `@media (max-width: 576px)` | تعديل الـ banner والـ countdown على الموبايل |

---

## 8. أسئلة متوقعة في المناقشة

**لماذا CSS variables وليس ملف CSS لكل universe؟**
ملف واحد + data-driven؛ إضافة universe = إضافة object في registry دون لمس CSS. وتتغير الألوان runtime.

**ما الفرق بين `:root` و inline على `<html>`؟**
نفس العنصر، لكن inline style أعلى specificity → يتغلب على `:root` الافتراضي.

**لماذا نغلف الـ card بـ `col-*` div؟**
Bootstrap grid يتطلب أن يكون الأبناء المباشرون للـ `.row` أعمدة؛ الـ card نفسها تبقى مستقلة عن layout.

**لماذا `textContent` أحيانًا و `innerHTML` أحيانًا؟**
`textContent` يعامل النص كنص (آمن). `innerHTML` نستخدمه فقط لبناء markup من data نملكها نحن (ملفات الـ data)؛ لو الـ data جاءت من مستخدمين لوجب escaping (XSS).

**ما الـ progressive/responsive strategy؟**
Mobile-first: الـ class بدون prefix للموبايل، و `md/lg/xl` تعدل للشاشات الأكبر.
