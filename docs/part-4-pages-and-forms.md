# Part 4 — Home, Details & Forms Validation

> **المتحدث 4** · المحتوى: `home.js`, `details.js`, `validation.js`, `login.js`, `signup.js`.
> الملف مستقل: لا تحتاج قراءة باقي الأجزاء.

---

## سياق سريع

**LorePrep**: موقع static لتتبع الـ franchises (Marvel, DC, Star Wars…). الـ data في `DATA.<id>` (array of entries)، و `FRANCHISES` (metadata + ألوان) في `data/registry.js`. الـ progress في `localStorage` تحت المفتاح `loreprep_completed_<franchiseId>` كـ JSON array من الـ entry ids. الدوال المشتركة المستخدمة هنا: `getParam(name)`, `findFranchise(id)`, `applyTheme(f)`, `isCompleted(fid, id)`, `toggleCompleted(fid, id)`. الـ scripts classic (global scope) بدون modules. صفحات login/signup **validation فقط** بدون authentication.

---

## 1. `home.js` — الصفحة الرئيسية

ثلاث وظائف: بناء الـ cards، الـ countdown، إغلاق الـ banner.

### 1.1 بناء الـ cards من الـ data

```js
for (var i = 0; i < FRANCHISES.length; i++) {
  var franchise = FRANCHISES[i];

  var card = document.createElement("a");
  card.href = "tracker.html?franchise=" + franchise.id;      // routing بالـ query string
  card.style.setProperty("--accent-primary", franchise.accentColor);   // scoped theme

  card.innerHTML = `<h2>${franchise.title}</h2> ...`;
  grid.appendChild(col);
}
```

**Data-driven UI:** إضافة universe جديد في `registry.js` تُظهر card تلقائيًا بلا تعديل HTML.

### 1.2 Countdown — الرياضيات

```js
var targetDate = new Date("2026-12-18T00:00:00").getTime();   // ms منذ 1970 (Unix epoch)

function updateClock() {
  var diff = targetDate - Date.now();                         // ms المتبقية
  if (diff < 0) diff = 0;                                     // بعد الموعد: يتوقف عند 00

  var days    = Math.floor(diff / (1000 * 60 * 60 * 24));
  var hours   = Math.floor(diff / (1000 * 60 * 60)) % 24;
  var minutes = Math.floor(diff / (1000 * 60)) % 60;
  var seconds = Math.floor(diff / 1000) % 60;
  // pad: 5 -> "05"
  document.getElementById("cd-secs").textContent = String(seconds).padStart(2, "0");
}
updateClock();                     // رسم فوري (بدون انتظار أول ثانية)
setInterval(updateClock, 1000);    // تكرار كل 1000ms
```

| الجزء | الفكرة |
|---|---|
| `Math.floor` | قص الكسور |
| `% 24`, `% 60` | الباقي بعد خصم الوحدات الأكبر (ساعات داخل اليوم، إلخ) |
| `setInterval` | callback دوري يُجدول عبر الـ event loop، ليس thread منفصل |
| التاريخ | **hard-coded** في الكود (ليس محسوبًا من data) |

### 1.3 إغلاق الـ banner

```js
closeBtn.addEventListener("click", function () {
  document.getElementById("featured-banner").remove();   // يُحذف من الـ DOM؛ يعود عند refresh
});
```

---

## 2. `details.js` — صفحة entry واحد

### 2.1 Flow

```
getParam("franchise"), getParam("id")
  → findFranchise → (null?) "Universe Not Found"
  → DATA[id].slice().sort(byReleaseOrder)
  → loop لإيجاد index الـ entry   → (-1?) "Entry Not Found"
  → ملء الصفحة → ربط زر الـ complete → ربط prev/next
```

### 2.2 نسخة مرتبة + بحث عن الـ index

```js
var entries = DATA[franchise.id].slice();          // slice() = copy (لا نعدل الأصل)
entries.sort(byReleaseOrder);

var index = -1;
for (var i = 0; i < entries.length; i++) {
  if (entries[i].id === entryId) index = i;
}
```
نحتاج الـ **index** وليس الـ object فقط لأن prev/next = `index - 1` و `index + 1`.

### 2.3 Prev / Next

```js
if (index > 0) {
  prevLink.href = "details.html?franchise=" + franchise.id + "&id=" + entries[index - 1].id;
  prevLink.textContent = "← " + entries[index - 1].title;
} else {
  prevLink.style.visibility = "hidden";            // أول عنصر: لا يوجد سابق
}
// نفس المنطق للـ next: index < entries.length - 1
```
`visibility: hidden` يُبقي مكان الزر (لا يتحرك الـ layout)، بخلاف `display: none`.

### 2.4 زر Complete — حالة مشتركة

```js
function updateButton() {
  if (isCompleted(franchise.id, entry.id)) { /* "✓ Completed" + btn-success */ }
  else                                      { /* "Mark Complete" + btn-outline-success */ }
}
completeBtn.addEventListener("click", function () {
  toggleCompleted(franchise.id, entry.id);          // نفس الدالة ونفس الـ key كالـ tracker
  updateButton();
});
```
التعليم من الـ tracker يظهر هنا والعكس، لأن الاثنين يقرآن من نفس الـ localStorage key.

### 2.5 `textContent` vs `innerHTML`

```js
document.getElementById("details-why").textContent = entry.whyItMatters;   // نص فقط
titleEl.innerHTML = entry.title + ' <span class="year">(' + entry.year + ")</span>";  // يحتاج markup
```

---

## 3. Forms: `validation.js` (Client-side validation فقط)

> **النطاق:** لا يوجد authentication ولا تخزين حسابات ولا security. الصفحات تتحقق من صحة المدخلات ثم تنتقل لصفحة أخرى.

### 3.1 Email — Regular Expression

```js
function isValidEmail(email) {
  var pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return pattern.test(email);
}
```

| الجزء | المعنى |
|---|---|
| `^` ... `$` | يطابق **كل** النص (من البداية للنهاية) |
| `[^\s@]+` | حرف أو أكثر ليس مسافة وليس `@` |
| `@` | علامة `@` واحدة حرفيًا |
| `\.` | نقطة حرفية (بدون `\` تعني "أي حرف") |

| Input | النتيجة |
|---|---|
| `a@b.co` | ✅ |
| `a@b` | ❌ لا يوجد dot |
| `a b@c.d` | ❌ مسافة |
| `@x.com` | ❌ لا شيء قبل @ |

**حدود:** regex بسيط يتحقق من *الشكل* فقط، لا يضمن أن الإيميل موجود فعلًا.

### 3.2 Validators — return boolean + UI feedback

```js
function validateEmail(input) {
  var value = input.value.trim();                   // trim: إزالة المسافات الطرفية
  if (value === "")          { showError(input, "Email is required.");          return false; }
  if (!isValidEmail(value))  { showError(input, "Enter a valid email address."); return false; }
  clearError(input);
  return true;
}

function validatePassword(input, minLength) {       // login: 1 ، signup: 8
  if (input.value === "")              { showError(input, "Password is required."); return false; }
  if (input.value.length < minLength)  { showError(input, "Password must be at least " + minLength + " characters."); return false; }
  clearError(input);
  return true;
}
```

الـ password **لا** يُعمل له `trim` (المسافات قد تكون جزءًا من كلمة المرور).

### 3.3 عرض الخطأ

```js
function showError(input, message) {
  input.classList.add("is-invalid");                                      // Bootstrap
  input.parentElement.querySelector(".invalid-feedback").textContent = message;
}
```

### 3.4 Signup — قواعد إضافية

```js
function validateName()    { /* name.trim().length >= 2 */ }
function validateConfirm() { return confirmInput.value === passwordInput.value; }
```

### 3.5 Submit flow

```js
form.addEventListener("submit", function (event) {
  event.preventDefault();                           // يمنع reload الافتراضي للصفحة

  var nameOk     = validateName();                  // نستدعي الكل (وليس &&) ليظهر كل الأخطاء معًا
  var emailOk    = validateEmail(emailInput);
  var passwordOk = validatePassword(passwordInput, 8);
  var confirmOk  = validateConfirm();

  if (nameOk && emailOk && passwordOk && confirmOk) {
    window.location.href = "login.html";            // login → "index.html"
  }
});
```

**نقطة مهمة:** لو كتبنا `if (validateName() && validateEmail(...))` مباشرة، فإن `&&` يتوقف عند أول `false` (short-circuit) ولن يرى المستخدم إلا أول خطأ؛ لذلك نخزن النتائج في متغيرات أولًا.

### 3.6 Show / Hide password

```js
input.type = (input.type === "password") ? "text" : "password";
```
الزر يحمل `data-toggle-password="password"` (id الحقل المستهدف) ويُقرأ بـ `this.dataset.togglePassword` (تحويل `kebab-case` إلى `camelCase`).

### 3.7 ما الذي ينقص لنظام حقيقي (للنقاش)

| غير موجود | يتطلب |
|---|---|
| التحقق من الحساب/كلمة المرور | backend + database |
| تخزين كلمة المرور بأمان | hashing على الـ server (bcrypt / Argon2) |
| Session | cookies / tokens |
| Server-side validation | الـ client validation يمكن تجاوزه بسهولة |

---

## 4. أسئلة متوقعة في المناقشة

**لماذا `event.preventDefault()`؟**
الـ `submit` الافتراضي يعيد تحميل الصفحة؛ نوقفه لنتحكم بالـ validation والتنقل بأنفسنا.

**لماذا يبقى الـ validation في الـ client رغم أنه غير آمن؟**
هدفه UX (ردّ فعل فوري). الأمان يتطلب server-side validation لأن المستخدم يستطيع تعطيل الـ JS.

**ما الفرق بين `slice()` و الإشارة المباشرة للـ array؟**
`b = a` ينسخ **reference** فقط (تعديل `b` يعدل `a`)، بينما `a.slice()` ينشئ نسخة جديدة.

**هل `setInterval` دقيق؟**
تقريبي (قد يتأخر إذا كان الـ main thread مشغولًا). للدقة نحسب الفرق من `Date.now()` كل مرة بدل زيادة عداد، وهذا ما نفعله.

**لماذا الـ prev/next تعتمد على الترتيب بـ release order؟**
اخترنا ترتيبًا ثابتًا للتنقل؛ يمكن تغييره لـ chrono بتغيير الـ comparator فقط.

**أين تُحفظ بيانات الـ signup؟**
لا تُحفظ؛ الصفحة demo للـ validation. لحفظها نحتاج backend.
