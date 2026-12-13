// js/details.js — one entry on its own page

var franchiseId = getParam("franchise") || "dcamu";
var entryId = getParam("id");
var franchise = findFranchise(franchiseId);

function byReleaseOrder(a, b) {
  return a.releaseOrder - b.releaseOrder;
}

function detailsLink(id) {
  return "details.html?franchise=" + franchise.id + "&id=" + id;
}

function init() {
  var titleEl = document.getElementById("details-title");

  if (franchise === null) {
    titleEl.textContent = "Universe Not Found";
    return;
  }

  // Sorted copy of the list, then find the position of this entry
  var entries = DATA[franchise.id].slice();
  entries.sort(byReleaseOrder);

  var index = -1;
  for (var i = 0; i < entries.length; i++) {
    if (entries[i].id === entryId) {
      index = i;
    }
  }
  if (index === -1) {
    titleEl.textContent = "Entry Not Found";
    return;
  }
  var entry = entries[index];

  applyTheme(franchise);
  document.title = entry.title + " (" + entry.year + ") | " + franchise.title;

  var backLink = document.getElementById("back-to-tracker");
  backLink.href = "tracker.html?franchise=" + franchise.id;
  backLink.textContent = "← Back to " + franchise.title;

  document.getElementById("details-arc").textContent = entry.arc;
  titleEl.innerHTML = entry.title + ' <span class="year">(' + entry.year + ")</span>";
  document.getElementById("details-subtitle").textContent = franchise.title + " — " + franchise.targetGoal;

  var artwork = document.getElementById("details-poster");
  var artworkImage = document.getElementById("details-poster-image");
  document.getElementById("details-artwork-title").textContent = entry.title + " (" + entry.year + ")";

  // Use the entry's exact Wikipedia page so similarly named franchise images are not shown.
  var artworkPage = encodeURIComponent(entry.title.replace(/ /g, "_"));
  fetch("https://en.wikipedia.org/api/rest_v1/page/summary/" + artworkPage)
    .then(function (response) {
      if (!response.ok) throw new Error("Artwork lookup failed");
      return response.json();
    })
    .then(function (data) {
      if (!data.thumbnail || !data.thumbnail.source) throw new Error("No artwork found");

      artworkImage.alt = entry.title + " artwork";
      artworkImage.src = data.thumbnail.source;
      document.body.classList.add("has-details-artwork");
    })
    .catch(function () {
      artwork.hidden = true;
    });

  artworkImage.addEventListener("error", function () {
    artwork.hidden = true;
    document.body.classList.remove("has-details-artwork");
  });

  document.getElementById("details-badges").innerHTML = `
    <span class="order-badge">Release #${entry.releaseOrder}</span>
    <span class="order-badge">Chrono #${entry.chronoOrder}</span>
    <span class="badge medium-${entry.medium}">${entry.medium.toUpperCase()}</span>
    <span class="badge tier-${entry.tier}">${entry.tier}</span>
    <span class="duration">${entry.hours} hrs</span>
  `;

  if (entry.recommendedCut) {
    document.getElementById("details-cut-box").innerHTML =
      '<div class="cut-banner"><strong>Recommended Cut:</strong> ' + entry.recommendedCut + "</div>";
  }

  document.getElementById("details-why").textContent = entry.whyItMatters;
  document.getElementById("details-skip").textContent = entry.skipNote;

  // Complete button (uses the same saved list as the tracker page)
  var completeBtn = document.getElementById("details-complete-btn");

  function updateButton() {
    if (isCompleted(franchise.id, entry.id)) {
      completeBtn.textContent = "✓ Completed";
      completeBtn.className = "btn btn-sm rounded-pill px-3 fw-semibold btn-success";
    } else {
      completeBtn.textContent = "Mark Complete";
      completeBtn.className = "btn btn-sm rounded-pill px-3 fw-semibold btn-outline-success";
    }
  }
  updateButton();

  completeBtn.addEventListener("click", function () {
    toggleCompleted(franchise.id, entry.id);
    updateButton();
  });

  // Previous / Next links (hidden at the ends of the list)
  var prevLink = document.getElementById("prev-entry-link");
  var nextLink = document.getElementById("next-entry-link");

  if (index > 0) {
    prevLink.href = detailsLink(entries[index - 1].id);
    prevLink.textContent = "← " + entries[index - 1].title;
  } else {
    prevLink.style.visibility = "hidden";
  }

  if (index < entries.length - 1) {
    nextLink.href = detailsLink(entries[index + 1].id);
    nextLink.textContent = entries[index + 1].title + " →";
  } else {
    nextLink.style.visibility = "hidden";
  }
}

init();
