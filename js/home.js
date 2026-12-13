import { FRANCHISES } from "../data/registry.js";

const grid = document.getElementById("franchise-grid");

FRANCHISES.forEach((franchise) => {
  const col = document.createElement("div");
  col.className = "col-12 col-md-6 col-lg-4";
  const card = document.createElement("a");
  card.className = "franchise-card";
  card.href = `tracker.html?franchise=${franchise.id}`;
  card.style.setProperty("--accent-primary", franchise.accentColor);
    card.style.setProperty("--bg-card", franchise.bgCard);
    card.style.setProperty("--bg-tint", franchise.bgTint);

  const bannerArtHtml = franchise.bannerImage
  ? `<div class="franchise-banner-art" style="background-image: url('${franchise.bannerImage}');"></div>`
  : "";

  card.innerHTML = `
  ${bannerArtHtml}
  <div class="position-relative z-1">
    <div class="d-flex align-items-center gap-2 mb-2">
      <h2 class="h5 fw-bold mb-0">${franchise.title}</h2>
    </div>
    <p class="text-secondary small mb-0">${franchise.subtitle}</p>
  </div>
  <span class="goal-tag position-relative z-1">${franchise.targetGoal}</span>
  `;

  col.appendChild(card);
  grid.appendChild(col);
});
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
}

initFeaturedCountdown();
