// js/common.js — helpers shared by the pages

// Read a value from the address bar: tracker.html?franchise=mcu  ->  getParam("franchise") = "mcu"
function getParam(name) {
  var params = new URLSearchParams(window.location.search);
  return params.get(name);
}

// Find one universe in FRANCHISES by its id (returns null if not found)
function findFranchise(id) {
  for (var i = 0; i < FRANCHISES.length; i++) {
    if (FRANCHISES[i].id === id) {
      return FRANCHISES[i];
    }
  }
  return null;
}

// Copy the univ erse colors into the CSS variables of the page
function applyTheme(franchise) {
  var style = document.documentElement.style;
  style.setProperty("--bg-base", franchise.bgBase);
  style.setProperty("--bg-surface", franchise.bgSurface);
  style.setProperty("--bg-card", franchise.bgCard);
  style.setProperty("--accent-primary", franchise.accentColor);
  style.setProperty("--accent-secondary", franchise.secondaryColor);
  style.setProperty("--bg-tint", franchise.bgTint);
}
