// js/tracker.js — the watchlist page: filter -> sort -> draw

var franchiseId = getParam("franchise") || "dcamu";
var franchise = findFranchise(franchiseId);

// Current choices of the user
var filters = {
  sortBy: "release",
  tier: "all",
  medium: "all",
  search: "",
  spoilerShield: true
};

// true if the entry matches the tier, format and search filters
function passesFilters(entry) {
  var query = filters.search.trim().toLowerCase();

  if (filters.tier === "essential" && entry.tier !== "essential") return false;
  if (filters.tier === "recommended" && entry.tier === "deep-lore") return false;
  if (filters.medium !== "all" && entry.medium !== filters.medium) return false;

  if (query !== "") {
    var inTitle = entry.title.toLowerCase().indexOf(query) !== -1;
    var inArc = entry.arc.toLowerCase().indexOf(query) !== -1;
    if (!inTitle && !inArc) return false;
  }
  return true;
}

// Used by sort(): negative = a first, positive = b first
function compareEntries(a, b) {
  if (filters.sortBy === "chrono") {
    return a.chronoOrder - b.chronoOrder;
  }
  return a.releaseOrder - b.releaseOrder;
}

// Rebuild the whole list from the current filters
function refresh() {
  var visible = [];
  var all = DATA[franchise.id];

  for (var i = 0; i < all.length; i++) {
    if (passesFilters(all[i])) {
      visible.push(all[i]);
    }
  }

  visible.sort(compareEntries);
  renderEntries(visible, franchise.id, filters.sortBy, filters.spoilerShield);
  updateProgress(visible, franchise.id);
}
//Function for rendering franchise logo
function renderFranchiseLogo(currentFranchise) {
  var logoEl = document.getElementById("franchise-logo");
  if (!logoEl) return;

  if (currentFranchise.logoImage) {
    var tone = currentFranchise.logoTone || "color";
    logoEl.classList.remove("d-none");
    logoEl.innerHTML =
      '<img src="' +
      currentFranchise.logoImage +
      '" alt="' +
      currentFranchise.title +
      ' logo" class="logo-tone-' +
      tone +
      '" />';

    var img = logoEl.querySelector("img");
    if (img) {
      img.addEventListener("error", function () {
        if (currentFranchise.iconSvg) {
          logoEl.innerHTML = currentFranchise.iconSvg;
        } else {
          logoEl.classList.add("d-none");
        }
      });
    }
  } else if (currentFranchise.iconSvg) {
    logoEl.classList.remove("d-none");
    logoEl.innerHTML = currentFranchise.iconSvg;
  } else {
    logoEl.classList.add("d-none");
  }
  var shape = currentFranchise.logoShape || "square";
  logoEl.classList.remove("d-none", "logo-shape-square", "logo-shape-wide");
  logoEl.classList.add("logo-shape-" + shape);
}

function init() {
  if (franchise === null) {
    document.getElementById("franchise-title").textContent = "Franchise Not Found";
    return;
  }

  applyTheme(franchise);
  renderFranchiseLogo(franchise);
  document.getElementById("franchise-title").textContent = franchise.title;
  document.getElementById("franchise-subtitle").textContent = franchise.subtitle;
  document.getElementById("franchise-goal").textContent = franchise.targetGoal;

  document.getElementById("search-input").addEventListener("input", function () {
    filters.search = this.value;
    refresh();
  });
  document.getElementById("sort-select").addEventListener("change", function () {
    filters.sortBy = this.value;
    refresh();
  });
  document.getElementById("tier-select").addEventListener("change", function () {
    filters.tier = this.value;
    refresh();
  });
  document.getElementById("medium-select").addEventListener("change", function () {
    filters.medium = this.value;
    refresh();
  });
  document.getElementById("spoiler-toggle").addEventListener("change", function () {
    filters.spoilerShield = this.checked;
    refresh();
  });
  document.getElementById("reset-progress-btn").addEventListener("click", function () {
    resetCompleted(franchise.id);
    refresh();
  });

  refresh();
}

init();
