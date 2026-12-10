"use strict";
const bar = document.querySelector("[data-tracked-form]");
const saveForm = bar.querySelector("[data-save-form]");
const shareForm = bar.querySelector("[data-share-form]");
const countdown = bar.querySelector("[data-form-countdown]");
const stateKey = "aks-tracked-forms";
const formId = bar.dataset.trackedForm;
function readTracker() {
  try { return JSON.parse(localStorage.getItem(stateKey)) || {}; }
  catch { return {}; }
}
function isSaved(tracker) {
  return tracker[formId] && tracker[formId] !== "Not saved";
}
function updateSaveLabel() {
  const saved = Boolean(isSaved(readTracker()));
  saveForm.textContent = saved ? "Saved ✓" : "Save form";
  saveForm.setAttribute("aria-pressed",String(saved));
}
saveForm.addEventListener("click", () => {
  const tracker = readTracker();
  if (isSaved(tracker)) {
    location.href = "applications.html#saved-forms";
    return;
  }
  tracker[formId] = "Saved";
  try { localStorage.setItem(stateKey, JSON.stringify(tracker)); updateSaveLabel(); }
  catch { saveForm.textContent = "Unable to save"; }
});
updateSaveLabel();
const url = document.querySelector('link[rel="canonical"]').href;
shareForm.href = "https://wa.me/?text=" + encodeURIComponent(document.title + "\n" + url);
shareForm.textContent = "Share on WhatsApp";
const today = new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Kolkata"}).format();
const days = (Date.parse(bar.dataset.deadline) - Date.parse(today)) / 86400000;
countdown.textContent = days < 0 ? "Closed" : days === 0 ? "Closes today" : days + (days === 1 ? " day left" : " days left");
if (days < 0) {
  const apply = bar.querySelector("[data-form-apply]");
  apply.href = bar.querySelector('a.outline').href;
  apply.textContent = "View notice";
}
