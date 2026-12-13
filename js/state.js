// js/state.js — saves which entries the user finished (in the browser's localStorage)
// Stored as JSON text, one key per universe:  loreprep_completed_mcu = '["marvel-xmen-1","..."]'

function getStorageKey(franchiseId) {
  return "loreprep_completed_" + franchiseId;
}

// Returns an array of finished entry ids ([] if nothing saved yet)
function loadCompleted(franchiseId) {
  var saved = localStorage.getItem(getStorageKey(franchiseId));
  if (saved === null) {
    return [];
  }
  return JSON.parse(saved);
}

function saveCompleted(franchiseId, list) {
  localStorage.setItem(getStorageKey(franchiseId), JSON.stringify(list));
}

function isCompleted(franchiseId, entryId) {
  return loadCompleted(franchiseId).indexOf(entryId) !== -1;
}

// Add the id if it is not in the list, remove it if it is
function toggleCompleted(franchiseId, entryId) {
  var list = loadCompleted(franchiseId);
  var index = list.indexOf(entryId);
  if (index === -1) {
    list.push(entryId);
  } else {
    list.splice(index, 1);
  }
  saveCompleted(franchiseId, list);
}

function resetCompleted(franchiseId) {
  localStorage.removeItem(getStorageKey(franchiseId));
}
