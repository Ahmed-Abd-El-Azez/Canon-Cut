# Part 1 — Architecture & Data Layer

> **المتحدث 1** · المحتوى: فكرة المشروع، الـ architecture، ترتيب تحميل الـ scripts، وطبقة الـ data.
> الملف مستقل: لا تحتاج قراءة باقي الأجزاء.

---

## سياق سريع

**LorePrep** هو موقع static لتتبع الـ franchises (Marvel, DC, Star Wars, Assassin's Creed, Metal Gear Solid). المستخدم يختار universe، يرتب الـ entries (release / chronological)، يفلتر (tier, medium, search)، ويعلّم ما أنهاه. الـ progress يُحفظ في `localStorage`.

| العنصر | التقنية |
|---|---|
| Structure | HTML5 (5 صفحات) |
| UI | Bootstrap 5.3.3 (CDN) + custom CSS |
| Logic | Vanilla JavaScript — **classic scripts** (بدون modules / frameworks) |
| Data | ملفات `.js` ثابتة (بدون database أو backend) |
| Persistence | `localStorage` |

---

## 1. الـ Architecture

```
 Pages (HTML)  ──loads──►  Scripts (js/)  ──reads──►  Data (data/)
                               │
                               └──read/write──►  localStorage
```

- **MPA** (Multi-Page App): كل صفحة ملف HTML منفصل، والتنقل بـ `<a href>` عادي.
- **Routing بالـ query string** بدل router:

| URL | المعنى |
|---|---|
| `tracker.html?franchise=mcu` | عرض universe واحد |
| `details.html?franchise=mcu&id=marvel-xmen-1` | عرض entry واحد |

```js
// js/common.js
function getParam(name) {
  var params = new URLSearchParams(window.location.search);
  return params.get(name);          // "?franchise=mcu" -> "mcu"
}
```

صفحة `tracker.html` واحدة تخدم 6 universes؛ الـ id في الـ URL يحدد أي data تُعرض.

---

## 2. هيكل المشروع

```
Canon-Cut/
├── index.html  tracker.html  details.html  login.html  signup.html
├── css/   style.css  auth.css
├── js/    common  state  render  tracker  details  home  validation  login  signup
├── data/  registry.js  mcu  dcamu  dceu  sw  ac  mgs
└── photos/
```

| ملف | المسؤولية |
|---|---|
| `data/registry.js` | تعريف `DATA` و `FRANCHISES` (metadata + theme colors) |
| `data/<id>.js` | الـ entries الخاصة بكل universe |
| `js/common.js` | helpers مشتركة: `getParam`, `findFranchise`, `applyTheme` |
| `js/state.js` | قراءة/كتابة الـ progress في localStorage |
| `js/render.js` | رسم الـ cards وحساب الـ progress |
| `js/tracker.js` | filters + sort + ربط الـ events (صفحة tracker) |
| `js/details.js` | صفحة entry واحدة |
| `js/home.js` | الـ universe cards + countdown |
| `js/validation.js`, `login.js`, `signup.js` | validation للـ forms |

---

## 3. تحميل الـ scripts (Global scope)

بدون `import/export` — كل script يشارك نفس الـ **global scope**، فـ **الترتيب مهم**:

```html
<!-- tracker.html -->
<script src="data/registry.js"></script>   <!-- 1) defines DATA + FRANCHISES -->
<script src="data/mcu.js"></script>        <!-- 2) DATA.mcu = [...]          -->
<script src="data/dcamu.js"></script> ... (dceu, sw, ac, mgs)
<script src="js/common.js"></script>       <!-- 3) helpers                   -->
<script src="js/state.js"></script>        <!-- 4) storage functions         -->
<script src="js/render.js"></script>       <!-- 5) drawing                   -->
<script src="js/tracker.js"></script>      <!-- 6) entry point (runs init()) -->
```

- لو حُمّل `mcu.js` قبل `registry.js` → `DATA is not defined`.
- `tracker.js` آخر ملف لأنه ينفذ `init()` فورًا ويحتاج كل ما قبله.
- `index.html` يحمّل `registry.js` + `home.js` فقط (لا يحتاج الـ entries).

**Trade-off:** بسيط وبدون tooling، لكن الـ globals قد تتعارض بالأسماء (namespace pollution) — يُحل لاحقًا بـ ES modules أو bundler.

---

## 4. طبقة الـ Data

### 4.1 نمط التسجيل: `DATA` object

```js
// data/registry.js
var DATA = {};

// data/mcu.js
DATA.mcu = [ { ... }, { ... } ];

// usage (tracker.js)
var all = DATA[franchise.id];      // dynamic lookup by id
```

كل ملف data يسجل نفسه في `DATA` تحت مفتاح الـ franchise id → lookup بـ `O(1)`.

### 4.2 Entry schema (12 field)

```js
{
  id: "mgs-03",                 // unique داخل الملف — يُستخدم في URL وفي localStorage
  title: "Metal Gear Solid",
  year: 1998,
  medium: "game",               // "movie" | "series" | "game"
  releaseOrder: 3,              // ترتيب الإصدار
  chronoOrder: 8,               // ترتيب القصة
  hours: 11.5,                  // number — لحساب remaining hours
  tier: "essential",            // "essential" | "recommended" | "deep-lore"
  arc: "Solid Snake / Shadow Moses (2005)",
  recommendedCut: null,         // string أو null
  whyItMatters: "...",          // spoiler-shielded
  skipNote: "..."               // يظهر في details page
}
```

**Invariants** (الكود يعتمد عليها):
- `id` فريد داخل الـ franchise.
- `medium` و `tier` من القيم المسموحة فقط (تُستخدم في CSS class names مثل `medium-game`, `tier-essential` وفي الـ filters).
- `releaseOrder` / `chronoOrder` أرقام (لأن الـ sort يطرح `a - b`).

### 4.3 Franchise schema (registry)

```js
{
  id: "mcu", title: "...", subtitle: "...", targetGoal: "...",
  bannerImage: "photos/marvel.jpg",
  bgBase, bgSurface, bgCard,         // background tokens
  accentColor, secondaryColor,       // accent tokens
  bgTint                             // rgba glow
}
```

الألوان هي **data وليست CSS**: `applyTheme()` تحقنها في CSS variables وقت التشغيل (Part 2).

### 4.4 الأرقام

| Franchise | id | Entries | Essential |
|---|---|---|---|
| Marvel (MCU) | `mcu` | 61 | 29 |
| DC Animated | `dcamu` | 16 | 8 |
| DC Extended | `dceu` | 21 | 11 |
| Star Wars | `sw` | 31 | 13 |
| Assassin's Creed | `ac` | 14 | 9 |
| Metal Gear Solid | `mgs` | 10 | 7 |
| **Total** | | **153** | **77** |

### 4.5 لماذا ملفات JS وليس JSON أو database؟

| الخيار | المشكلة |
|---|---|
| Database + backend | server + hosting + API — زيادة غير مبررة لبيانات للقراءة فقط |
| JSON + `fetch()` | يحتاج HTTP server (`fetch` لا يعمل مع `file://`) |
| **JS file + `<script>`** ✅ | يعمل بدون أي setup، والبيانات read-only ومحدودة الحجم |

العيب: المستخدم لا يستطيع إضافة data، والملفات تُحمّل كلها في tracker/details (6 ملفات، أكبرها `mcu.js` ≈ 880 سطر).

### 4.6 إضافة franchise جديد

```js
// 1) data/zelda.js
DATA.zelda = [ { id: "zelda-01", title: "...", /* 12 fields */ } ];

// 2) data/registry.js  → أضف object إلى FRANCHISES (id: "zelda" + الألوان)
// 3) أضف <script src="data/zelda.js"> في tracker.html و details.html
```

`home.js` يرسم الـ card تلقائيًا (loop على `FRANCHISES`).

---

## 5. أسئلة متوقعة في المناقشة

**لماذا بدون framework (React/Vue)؟**
حجم المشروع صغير؛ الهدف تعلّم الـ DOM والـ fundamentals. الـ framework يضيف build step ولا يحل مشكلة حقيقية هنا.

**أين تُخزَّن بيانات المستخدم؟**
فقط الـ progress في `localStorage` للـ browser نفسه (per-browser, per-origin). لا يوجد أي server.

**ما عيب الـ global scope؟**
تعارض الأسماء وترتيب تحميل حساس. الحل: ES modules.

**كيف نضيف backend لاحقًا؟**
نستبدل `DATA` بـ `fetch('/api/entries')` ونستبدل دوال `state.js` بـ API calls؛ باقي الكود لا يتغير لأن الواجهة معزولة بدوال (`loadCompleted`, `saveCompleted`).

**لماذا `id` مهم؟**
هو المفتاح في 3 أماكن: الـ URL، الـ localStorage، وبحث الـ prev/next في details.
