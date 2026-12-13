// js/home.js — universe cards + Doomsday countdown

// ---------- 1) Universe cards ----------
var grid = document.getElementById("franchise-grid");

for (var i = 0; i < FRANCHISES.length; i++) {
  var franchise = FRANCHISES[i];

  var col = document.createElement("div");
  col.className = "col-12 col-md-6 col-lg-4";

  var card = document.createElement("a");
  card.className = "franchise-card";
  card.href = "tracker.html?franchise=" + franchise.id;

  // Colors set on the card only, so each card has its own universe colors
  card.style.setProperty("--accent-primary", franchise.accentColor);
  card.style.setProperty("--bg-card", franchise.bgCard);
  card.style.setProperty("--bg-tint", franchise.bgTint);

  card.innerHTML = `
    <div class="franchise-banner-art" style="background-image: url('${franchise.bannerImage}');"></div>
    <div class="position-relative z-1">
      <h2 class="h5 fw-bold mb-2">${franchise.title}</h2>
      <p class="text-secondary small mb-0">${franchise.subtitle}</p>
    </div>
    <span class="goal-tag position-relative z-1">${franchise.targetGoal}</span>
  `;

  col.appendChild(card);
  grid.appendChild(col);
  initFeaturedCountdown();
}
// Live Countdown Timer for Featured Banner
function initFeaturedCountdown() {
  const banner = document.getElementById("featured-banner");
  const closeBtn = document.getElementById("close-banner-btn");

  closeBtn?.addEventListener("click", () => {
    banner?.remove();
  });

  // Target release date: December 18, 2026
  const targetDate = new Date("2026-12-16T00:00:00").getTime();

  function updateClock() {
    const now = Date.now();
    const diff = Math.max(0, targetDate - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    const pad = (n) => String(n).padStart(2, "0");

    const dEl = document.getElementById("cd-days");
    const hEl = document.getElementById("cd-hours");
    const mEl = document.getElementById("cd-mins");
    const sEl = document.getElementById("cd-secs");

    if (dEl) dEl.textContent = pad(days);
    if (hEl) hEl.textContent = pad(hours);
    if (mEl) mEl.textContent = pad(mins);
    if (sEl) sEl.textContent = pad(secs);
  }

  updateClock();
  setInterval(updateClock, 1000);
initFeaturedCountdown();
}

// ---------- 2) Countdown ----------
var targetDate = new Date("2026-12-16T00:00:00").getTime();   // milliseconds

function pad(number) {
  return String(number).padStart(2, "0");   // 5 -> "05"
}

function updateClock() {
  var diff = targetDate - Date.now();
  if (diff < 0) {
    diff = 0;
  }

  var days = Math.floor(diff / (1000 * 60 * 60 * 24));
  var hours = Math.floor(diff / (1000 * 60 * 60)) % 24;
  var minutes = Math.floor(diff / (1000 * 60)) % 60;
  var seconds = Math.floor(diff / 1000) % 60;

  document.getElementById("cd-days").textContent = pad(days);
  document.getElementById("cd-hours").textContent = pad(hours);
  document.getElementById("cd-mins").textContent = pad(minutes);
  document.getElementById("cd-secs").textContent = pad(seconds);
}

updateClock();
setInterval(updateClock, 1000);   // run again every second

// ---------- 3) Close button of the banner ----------
document.getElementById("close-banner-btn").addEventListener("click", function () {
  document.getElementById("featured-banner").remove();
});
