// js/details.js
import { FRANCHISES } from "../data/registry.js";
import { createTrackerState } from "./state.js";

async function initDetails() {
  const params = new URLSearchParams(window.location.search);
  const franchiseId = params.get("franchise") || "dcamu";
  const entryId = params.get("id");

  const franchise = FRANCHISES.find((f) => f.id === franchiseId);
  const titleEl = document.getElementById("details-title");
  const backLink = document.getElementById("back-to-tracker");

  if (!franchise) {
    titleEl.textContent = "Universe Not Found";
    return;
  }

  backLink.href = `tracker.html?franchise=${encodeURIComponent(franchise.id)}`;
  backLink.textContent = `← Back to ${franchise.title}`;
  document.title = `${franchise.title} | Entry Details`;

  // Apply full-page universe theme
  const root = document.documentElement;
  root.dataset.franchise = franchise.id;
  root.style.setProperty("--bg-base", franchise.bgBase || "#0b0f19");
  root.style.setProperty("--bg-surface", franchise.bgSurface || "#111827");
  root.style.setProperty("--bg-card", franchise.bgCard || "#161f33");
  root.style.setProperty("--accent-primary", franchise.accentColor);
  root.style.setProperty("--accent-secondary", franchise.secondaryColor);
  root.style.setProperty("--bg-tint", franchise.bgTint);

  let entries = [];
  try {
    const mod = await import(franchise.dataFile);
    entries = [...(mod.ENTRIES || [])].sort((a, b) => a.releaseOrder - b.releaseOrder);
  } catch (err) {
    console.error("Failed to load franchise entries:", err);
    titleEl.textContent = "Failed to Load Entry Data";
    return;
  }

  const index = entries.findIndex((item) => item.id === entryId);
  if (index === -1) {
    titleEl.textContent = "Entry Not Found";
    return;
  }

  const entry = entries[index];
  const tracker = createTrackerState(franchise.id);

  document.getElementById("details-arc").textContent = entry.arc || "";
  titleEl.innerHTML = `${entry.title} <span class="year">(${entry.year})</span>`;
  document.getElementById("details-subtitle").textContent = `${franchise.title} — ${franchise.targetGoal}`;
  document.title = `${entry.title} (${entry.year}) | ${franchise.title}`;

  document.getElementById("details-badges").innerHTML = `
    <span class="order-badge">Release #${entry.releaseOrder}</span>
    <span class="order-badge">Chrono #${entry.chronoOrder}</span>
    <span class="badge medium-${entry.medium}">${entry.medium.toUpperCase()}</span>
    <span class="badge tier-${entry.tier}">${entry.tier}</span>
    <span class="duration">${entry.hours} hrs</span>
  `;

  const cutBox = document.getElementById("details-cut-box");
  cutBox.innerHTML = entry.recommendedCut
    ? `<div class="cut-banner"><strong>Recommended Cut:</strong> ${entry.recommendedCut}</div>`
    : "";

  document.getElementById("details-why").textContent = entry.whyItMatters || "No lore notes provided.";
  document.getElementById("details-skip").textContent = entry.skipNote || "No skip notes provided.";

  // Completion toggle synced with localStorage
  const completeBtn = document.getElementById("details-complete-btn");
  function syncCompleteButton() {
    const done = tracker.state.completedSet.has(entry.id);
    completeBtn.textContent = done ? "✓ Completed" : "Mark Complete";
  }
  syncCompleteButton();

  completeBtn.addEventListener("click", () => {
    tracker.toggleCompleted(entry.id);
    syncCompleteButton();
  });

  // Previous / Next navigation
  const prevLink = document.getElementById("prev-entry-link");
  const nextLink = document.getElementById("next-entry-link");

  if (index > 0) {
    const prev = entries[index - 1];
    prevLink.href = `details.html?franchise=${encodeURIComponent(franchise.id)}&id=${encodeURIComponent(prev.id)}`;
    prevLink.textContent = `← ${prev.title}`;
  } else {
    prevLink.style.visibility = "hidden";
  }

  if (index < entries.length - 1) {
    const next = entries[index + 1];
    nextLink.href = `details.html?franchise=${encodeURIComponent(franchise.id)}&id=${encodeURIComponent(next.id)}`;
    nextLink.textContent = `${next.title} →`;
  } else {
    nextLink.style.visibility = "hidden";
  }
}

initDetails();