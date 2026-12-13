# Part 3 — Core Logic (State · Filter/Sort Pipeline · Rendering)

> **المتحدث 3** · المحتوى: `common.js`, `state.js`, `tracker.js`, `render.js` — قلب الـ tracker.
> الملف مستقل: لا تحتاج قراءة باقي الأجزاء.

---

## سياق سريع

**LorePrep**: موقع static لتتبع الـ franchises. صفحة `tracker.html?franchise=mcu` تعرض قائمة entries من `DATA.mcu` (array of objects: `id, title, medium, tier, releaseOrder, chronoOrder, hours, arc, ...`). المستخدم يفلتر ويرتب ويعلّم ما أنهاه؛ الـ progress يُحفظ في `localStorage`. لا يوجد backend. الـ scripts كلها classic (global scope) وتُحمَّل بالترتيب: `registry → data/* → common → state → render → tracker`.

---

## 1. نظرة عامة: Pipeline

```
event (input/change/click)
   └─► update filters / localStorage
          └─► refresh():  filter ─► sort ─► renderEntries() ─► updateProgress()
```

مبدأ التصميم: **أي تغيير = تحديث الـ state ثم إعادة رسم كل شيء** من الـ state. لا نعدّل الـ DOM بشكل جزئي، فلا يحدث desync بين الشاشة والبيانات.

---

## 2. `common.js` — helpers

```js
function getParam(name) {                       // "?franchise=mcu" -> "mcu"
  return new URLSearchParams(window.location.search).get(name);
}

function findFranchise(id) {                    // linear search, returns null if absent
  for (var i = 0; i < FRANCHISES.length; i++) {
    if (FRANCHISES[i].id === id) return FRANCHISES[i];
  }
  return null;
}
```
`applyTheme(franchise)` تنسخ الألوان إلى CSS variables (شرحها في Part 2).

---

## 3. `state.js` — Persistence

`localStorage`: key-value store، **strings فقط**، per-origin، synchronous. لذلك نحوّل الـ array إلى JSON.

```js
function getStorageKey(franchiseId) {
  return "loreprep_completed_" + franchiseId;   // key لكل universe
}

function loadCompleted(franchiseId) {
  var saved = localStorage.getItem(getStorageKey(franchiseId));
  if (saved === null) return [];                // أول زيارة
  return JSON.parse(saved);                     // '["a","b"]' -> ["a","b"]
}

function saveCompleted(franchiseId, list) {
  localStorage.setItem(getStorageKey(franchiseId), JSON.stringify(list));
}
```

### Toggle بالـ `indexOf` / `splice`

```js
function toggleCompleted(franchiseId, entryId) {
  var list = loadCompleted(franchiseId);
  var index = list.indexOf(entryId);            // -1 = غير موجود
  if (index === -1) list.push(entryId);         // add
  else              list.splice(index, 1);      // remove 1 element at index
  saveCompleted(franchiseId, list);
}
```

**Stored value مثال:** `loreprep_completed_mcu = ["marvel-xmen-1","marvel-spiderman-1"]`

| ملاحظة | تفصيل |
|---|---|
| Source of truth | الـ localStorage وليس متغير في الذاكرة → الصفحات الأخرى (details) ترى نفس الحالة |
| Complexity | `indexOf` = O(n)؛ مقبول (n ≤ 61) |
| `resetCompleted` | `localStorage.removeItem(key)` — يمسح universe واحد فقط |

---

## 4. `tracker.js` — الـ Controller

### 4.1 الـ state في object واحد

```js
var filters = { sortBy: "release", tier: "all", medium: "all", search: "", spoilerShield: true };
```

### 4.2 Filtering — predicate

```js
function passesFilters(entry) {
  var query = filters.search.trim().toLowerCase();

  if (filters.tier === "essential"   && entry.tier !== "essential") return false;
  if (filters.tier === "recommended" && entry.tier === "deep-lore") return false;
  if (filters.medium !== "all" && entry.medium !== filters.medium)  return false;

  if (query !== "") {
    var inTitle = entry.title.toLowerCase().indexOf(query) !== -1;
    var inArc   = entry.arc.toLowerCase().indexOf(query)   !== -1;
    if (!inTitle && !inArc) return false;
  }
  return true;
}
```

- **Early return** style: أول شرط يفشل → `false`، فالـ entry يجب أن يجتاز **كل** الشروط (AND).
- `recommended` تعني "essential + recommended" = أي شيء غير `deep-lore`.
- البحث case-insensitive بتحويل الطرفين إلى lowercase، ويشمل `title` و `arc` فقط.

### 4.3 Sorting — comparator

```js
function compareEntries(a, b) {
  if (filters.sortBy === "chrono") return a.chronoOrder - b.chronoOrder;
  return a.releaseOrder - b.releaseOrder;
}
```
`Array.sort(fn)`: القيمة السالبة → `a` أولًا، الموجبة → `b` أولًا. بدون comparator يرتب كـ strings (`10 < 2`)، لذلك الـ comparator ضروري للأرقام.

### 4.4 `refresh()`

```js
function refresh() {
  var visible = [];
  var all = DATA[franchise.id];
  for (var i = 0; i < all.length; i++) {
    if (passesFilters(all[i])) visible.push(all[i]);
  }
  visible.sort(compareEntries);
  renderEntries(visible, franchise.id, filters.sortBy, filters.spoilerShield);
  updateProgress(visible, franchise.id);
}
```
نبني array جديدة `visible` فلا نعدل `DATA` الأصلية (الـ sort يعدل الـ array في مكانها — in-place).
Complexity لكل refresh: filter O(n) + sort O(n log n) + render O(n).

### 4.5 ربط الـ events (في `init()`)

| Element | Event | الفعل |
|---|---|---|
| `#search-input` | `input` | `filters.search = this.value` |
| `#sort-select` | `change` | `filters.sortBy = this.value` |
| `#tier-select` | `change` | `filters.tier = this.value` |
| `#medium-select` | `change` | `filters.medium = this.value` |
| `#spoiler-toggle` | `change` | `filters.spoilerShield = this.checked` |
| `#reset-progress-btn` | `click` | `resetCompleted(id)` |
| (الكل) | | ثم `refresh()` |

```js
document.getElementById("tier-select").addEventListener("change", function () {
  filters.tier = this.value;     // this = العنصر الذي وقع عليه الـ event
  refresh();
});
```

### 4.6 Guard

```js
var franchise = findFranchise(getParam("franchise") || "dcamu");
if (franchise === null) { /* "Franchise Not Found" */ return; }   // داخل init()
```
`|| "dcamu"` = default value لو الـ parameter غير موجود.

---

## 5. `render.js` — الرسم

### 5.1 `createCard` — Template literal + dynamic classes

```js
var isDone = completed.indexOf(entry.id) !== -1;
var blurred = spoilerShield && !isDone;          // المكتمل لا يُبلَّر

col.innerHTML = `
  <article class="entry-card ${isDone ? "is-completed" : ""}">
    <span class="badge medium-${entry.medium}">${entry.medium.toUpperCase()}</span>
    <p class="entry-why ${blurred ? "spoiler-blur" : ""}">${entry.whyItMatters}</p>
    ...
  </article>`;
```
`${expression}` داخل backticks يُقيَّم ويُدرج. الـ ternary `cond ? a : b` يختار الـ class.

### 5.2 Event listeners لكل card + Closure

```js
col.querySelector(".complete-checkbox").addEventListener("change", function () {
  toggleCompleted(franchiseId, entry.id);   // entry و franchiseId "محفوظان" من createCard
  refresh();                                // function معرّفة في tracker.js (global)
});
```
الـ callback يتذكر `entry` الخاص بتلك الـ card لأنه معرّف داخل `createCard` (**closure**). لذلك أنشأنا `createCard` كدالة منفصلة: لو كتبنا الـ listeners داخل `for` مباشرة مع `var i` لانتهت كل الـ callbacks تشير لآخر عنصر.

### 5.3 `renderEntries`

```js
container.innerHTML = "";                         // clear
if (entries.length === 0) { /* "No matching entries" */ return; }
for (var i = 0; i < entries.length; i++) {
  container.appendChild(createCard(entries[i], ...));
}
```

### 5.4 `updateProgress` — حسابات

```js
for (var i = 0; i < entries.length; i++) {
  if (completed.indexOf(entries[i].id) !== -1) doneCount++;
  else hoursLeft += Number(entries[i].hours);     // مجموع ساعات غير المكتمل
}
var percent = total > 0 ? Math.round((doneCount / total) * 100) : 0;   // تجنب القسمة على 0
bar.style.width = percent + "%";
```

الحساب على **الـ visible entries** (بعد الفلاتر)، فاختيار "Essential Only" يعرض تقدمك في الـ essentials فقط.

---

## 6. تتبع حدث كامل: تعليم entry

```
1. user يضغط checkbox        → event "change"
2. callback في createCard    → toggleCompleted("mcu", id)  → يكتب في localStorage
3. refresh()                 → filter → sort
4. renderEntries()           → card جديدة بـ class is-completed (بدون blur)
5. updateProgress()          → النسبة والساعات تتغير
6. إعادة تحميل الصفحة        → loadCompleted() يقرأ نفس القائمة → الحالة محفوظة
```

---

## 7. قرارات التصميم والـ Trade-offs

| القرار | الميزة | العيب |
|---|---|---|
| Full re-render عند كل تغيير | بسيط، لا desync | يعيد بناء كل الـ cards (مقبول لـ ≤ 61) |
| الـ localStorage = source of truth | تتشارك الصفحات الحالة | قراءة/parse متكررة (رخيصة هنا) |
| `refresh` global يستدعيه `render.js` | بدون مكتبات events | coupling بين الملفين؛ البديل: callback parameter |
| Filters في object واحد | مكان واحد للـ state | لا يُحفظ بين الزيارات (فقط الـ progress يُحفظ) |

---

## 8. أسئلة متوقعة في المناقشة

**لماذا `JSON.stringify/parse`؟**
`localStorage` يقبل strings فقط؛ نحوّل الـ array إلى نص ونرجعه.

**ماذا يحدث لو الـ localStorage فارغ أو ممسوح؟**
`getItem` يرجع `null` → نرجع `[]` → كل شيء "غير مكتمل".

**لماذا نعمل `visible.sort` على array جديدة؟**
`sort` تعدل الأصل؛ لو رتبنا `DATA.mcu` نفسها لتغير ترتيب البيانات الأصلية لكل الاستخدامات.

**ما الفرق بين `input` و `change`؟**
`input` يُطلق مع كل حرف (مناسب للـ search الفوري)؛ `change` عند اختيار قيمة/تغيير checkbox.

**كيف نحسّن الأداء لو صارت القائمة آلاف؟**
debounce للـ search، incremental rendering/virtual list، وتحويل `completed` إلى object/Set للبحث O(1).

**لماذا `Number(entry.hours)`؟**
حماية: لو القيمة string يصبح الجمع concatenation بدل جمع رياضي.
