/**
    @param {Array} entries
    @param {Object} option
 */
export function renderEntries(entries, { sortBy, completedSet, spoilerShield, onToggleComplete }) {
  const container = document.getElementById("entries-container");
  container.innerHTML = "";
  if (entries.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>No matching entries found</h3>
        <p>Try clearing your search or switching to "Full Completionist" path.</p>
      </div>
    `;
    return;
  }

  entries.forEach((entry) => {
    const isComplete = completedSet.has(entry.id);
    const orderNumber = sortBy === "chrono" ? entry.chronoOrder : entry.releaseOrder;
    const shouldBlur = spoilerShield && !isComplete;

    const col = document.createElement("div");
    col.className = "col-12 col-md-6 col-xl-4";
    const card = document.createElement("article");
    card.className = `entry-card ${isComplete ? "is-completed" : ""}`;

    card.innerHTML = `
      <div class="card-top">
        <span class="order-badge">#${orderNumber}</span>
        <span class="badge medium-${entry.medium}">${entry.medium.toUpperCase()}</span>
        <span class="badge tier-${entry.tier}">${formatTierLabel(entry.tier)}</span>
        <span class="duration">${entry.hours} hrs</span>
      </div>

      <h3 class="entry-title">${entry.title} <span class="year">(${entry.year})</span></h3>
      <p class="entry-arc">${entry.arc}</p>

      <p class="entry-why ${shouldBlur ? "spoiler-blur" : ""}" title="${shouldBlur ? "Click to reveal spoiler" : ""}">
        ${entry.whyItMatters}
      </p>

      ${entry.recommendedCut ? `<div class="cut-banner"><strong>Recommended Cut:</strong> ${entry.recommendedCut}</div>` : ""}

      <div class="card-actions">
        <label class="check-label">
          <input type="checkbox" class="complete-checkbox" ${isComplete ? "checked" : ""} />
          <span>${isComplete ? "Completed" : "Mark Complete"}</span>
        </label>
        <button type="button" class="btn-details">Details &amp; Skip Guide</button>
      </div>
    `;
    col.appendChild(card);
    container.appendChild(col);
    
    card.querySelector(".complete-checkbox").addEventListener("change", () => {
      onToggleComplete(entry.id);
    });
    const franchiseId = new URLSearchParams(window.location.search).get("franchise") || "dcamu";

    card.querySelector(".btn-details").addEventListener("click", () => {
      window.location.href = `details.html?franchise=${encodeURIComponent(franchiseId)}&id=${encodeURIComponent(entry.id)}`;
    });
    const whyText = card.querySelector(".entry-why");
    if (shouldBlur) {
      whyText.addEventListener("click", () => {
        whyText.classList.toggle("spoiler-blur");
      });
    }

    card.querySelector(".btn-details").addEventListener("click", () => {
      openEntryModal(entry, sortBy);
    });

    container.appendChild(card);
  });
}

function formatTierLabel(tier) {
  if (tier === "essential") return "Essential";
  if (tier === "recommended") return "Recommended";
  return "Deep Lore";
}

export function updateProgressStats(visibleEntries, completedSet) {
  const totalCount = visibleEntries.length;
  const completedCount = visibleEntries.filter((e) => completedSet.has(e.id)).length;
  const percentage = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const remainingHours = visibleEntries
    .filter((e) => !completedSet.has(e.id))
    .reduce((sum, e) => sum + (Number(e.hours) || 0), 0);

  const progressText = document.getElementById("progress-text");
  const hoursText = document.getElementById("hours-remaining-text");
  const progressFill = document.getElementById("progress-fill");

  if (progressText) {
    progressText.textContent = `${completedCount} / ${totalCount} Completed (${percentage}%)`;
  }
  if (hoursText) {
    hoursText.textContent = `${remainingHours.toFixed(1)} hrs remaining`;
  }
  if (progressFill) {
    progressFill.style.width = `${percentage}%`;
  }
}
