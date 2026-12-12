// js/tracker.js
import { FRANCHISES } from "../data/registry.js";
import { createTrackerState } from "./state.js";
import { renderEntries, updateProgressStats } from "./render.js";


async function initTracker() {
  const params = new URLSearchParams(window.location.search);
  const franchiseId = params.get("franchise") || "dcamu";
  const franchise = FRANCHISES.find((f) => f.id === franchiseId);

  if (!franchise) {
    document.getElementById("franchise-title").textContent = "Franchise Not Found";
    return;
  }

  document.documentElement.style.setProperty("--bg-base", franchise.bgBase || "#0b0f19");
  document.documentElement.style.setProperty("--bg-surface", franchise.bgSurface || "#111827");
  document.documentElement.style.setProperty("--bg-card", franchise.bgCard || "#161f33");
  document.documentElement.style.setProperty("--accent-primary", franchise.accentColor);
  document.documentElement.style.setProperty("--accent-secondary", franchise.secondaryColor);
  document.documentElement.style.setProperty("--bg-tint", franchise.bgTint);

  document.getElementById("franchise-title").textContent = franchise.title;
  document.getElementById("franchise-subtitle").textContent = franchise.subtitle;
  document.getElementById("franchise-goal").textContent = franchise.targetGoal;

  const tracker = createTrackerState(franchise.id);
  let allEntries = [];

  try {
    const module = await import(franchise.dataFile);
    allEntries = module.ENTRIES;
  } catch (error) {
    console.error("Failed to load franchise data:", error);
    return;
  }

  function refreshUI() {
    const { state } = tracker;
    const query = state.search.trim().toLowerCase();

    const filtered = allEntries.filter((entry) => {
      const matchesTier =
        state.tier === "all" ||
        (state.tier === "essential" && entry.tier === "essential") ||
        (state.tier === "recommended" && (entry.tier === "essential" || entry.tier === "recommended"));

      const matchesMedium = state.medium === "all" || entry.medium === state.medium;

      const matchesSearch =
        !query ||
        entry.title.toLowerCase().includes(query) ||
        entry.arc.toLowerCase().includes(query);

      return matchesTier && matchesMedium && matchesSearch;
    });

    const sorted = [...filtered].sort((a, b) =>
      state.sortBy === "chrono" ? a.chronoOrder - b.chronoOrder : a.releaseOrder - b.releaseOrder
    );

    renderEntries(sorted, {
      sortBy: state.sortBy,
      completedSet: state.completedSet,
      spoilerShield: state.spoilerShield,
      onToggleComplete: (id) => {
        tracker.toggleCompleted(id);
        refreshUI();
      }
    });

    updateProgressStats(sorted, state.completedSet);
  }

  document.getElementById("search-input")?.addEventListener("input", (e) => {
    tracker.updateFilter("search", e.target.value);
    refreshUI();
  });

  document.getElementById("sort-select")?.addEventListener("change", (e) => {
    tracker.updateFilter("sortBy", e.target.value);
    refreshUI();
  });

  document.getElementById("tier-select")?.addEventListener("change", (e) => {
    tracker.updateFilter("tier", e.target.value);
    refreshUI();
  });

  document.getElementById("medium-select")?.addEventListener("change", (e) => {
    tracker.updateFilter("medium", e.target.value);
    refreshUI();
  });

  document.getElementById("spoiler-toggle")?.addEventListener("change", (e) => {
    tracker.updateFilter("spoilerShield", e.target.checked);
    refreshUI();
  });

  document.getElementById("reset-progress-btn")?.addEventListener("click", () => {
    tracker.resetProgress();
    refreshUI();
  });

  const modal = document.getElementById("entry-modal");
  document.getElementById("close-modal-btn")?.addEventListener("click", () => modal?.close());
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) modal.close();
  });

  refreshUI();
}

initTracker();