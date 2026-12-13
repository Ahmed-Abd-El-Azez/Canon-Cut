// js/render.js — draws the entry cards and the progress bar

function formatTier(tier) {
  if (tier === "essential") return "Essential";
  if (tier === "recommended") return "Recommended";
  return "Deep Lore";
}

function createCard(entry, franchiseId, sortBy, spoilerShield, completed) {
  var isDone = completed.indexOf(entry.id) !== -1;
  var orderNumber = sortBy === "chrono" ? entry.chronoOrder : entry.releaseOrder;
  var blurred = spoilerShield && !isDone;

  var cutHtml = "";
  if (entry.recommendedCut) {
    cutHtml = '<div class="cut-banner"><strong>Recommended Cut:</strong> ' + entry.recommendedCut + "</div>";
  }

  var col = document.createElement("div");
  col.className = "col-12 col-md-6 col-xl-4";
  col.innerHTML = `
    <article class="entry-card ${isDone ? "is-completed" : ""}">
      <div class="card-top">
        <span class="order-badge">#${orderNumber}</span>
        <span class="badge medium-${entry.medium}">${entry.medium.toUpperCase()}</span>
        <span class="badge tier-${entry.tier}">${formatTier(entry.tier)}</span>
        <span class="duration">${entry.hours} hrs</span>
      </div>
      <h3 class="entry-title">${entry.title} <span class="year">(${entry.year})</span></h3>
      <p class="entry-arc">${entry.arc}</p>
      <p class="entry-why ${blurred ? "spoiler-blur" : ""}">${entry.whyItMatters}</p>
      ${cutHtml}
      <div class="card-actions">
        <label class="check-label">
          <input type="checkbox" class="complete-checkbox" ${isDone ? "checked" : ""} />
          <span>${isDone ? "Completed" : "Mark Complete"}</span>
        </label>
        <button type="button" class="btn-details">Details &amp; Skip Guide</button>
      </div>
    </article>
  `;

  // Tick / untick: save, then redraw the page (refresh() is defined in tracker.js)
  col.querySelector(".complete-checkbox").addEventListener("change", function () {
    toggleCompleted(franchiseId, entry.id);
    refresh();
  });

  // Open the details page of this entry
  col.querySelector(".btn-details").addEventListener("click", function () {
    window.location.href = "details.html?franchise=" + franchiseId + "&id=" + entry.id;
  });

  // Click the blurred text to reveal / hide it
  if (blurred) {
    var why = col.querySelector(".entry-why");
    why.addEventListener("click", function () {
      why.classList.toggle("spoiler-blur");
    });
  }

  return col;
}

function renderEntries(entries, franchiseId, sortBy, spoilerShield) {
  var container = document.getElementById("entries-container");
  var completed = loadCompleted(franchiseId);
  container.innerHTML = "";

  if (entries.length === 0) {
    container.innerHTML = '<p class="text-secondary">No matching entries found.</p>';
    return;
  }

  for (var i = 0; i < entries.length; i++) {
    container.appendChild(createCard(entries[i], franchiseId, sortBy, spoilerShield, completed));
  }
}

// Progress text, hours left and the progress bar width (based on the visible entries)
function updateProgress(entries, franchiseId) {
  var completed = loadCompleted(franchiseId);
  var doneCount = 0;
  var hoursLeft = 0;

  for (var i = 0; i < entries.length; i++) {
    if (completed.indexOf(entries[i].id) !== -1) {
      doneCount++;
    } else {
      hoursLeft += Number(entries[i].hours);
    }
  }

  var total = entries.length;
  var percent = 0;
  if (total > 0) {
    percent = Math.round((doneCount / total) * 100);
  }

  document.getElementById("progress-text").textContent =
    doneCount + " / " + total + " Completed (" + percent + "%)";
  document.getElementById("hours-remaining-text").textContent = hoursLeft.toFixed(1) + " hrs remaining";
  document.getElementById("progress-fill").style.width = percent + "%";
}
