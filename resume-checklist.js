"use strict";

const documentChecklist = document.querySelector("#resume-checklist");
const documentChecks = [...documentChecklist.querySelectorAll('input[type="checkbox"]')];
const documentProgress = document.querySelector("#resume-checklist-progress");
const documentCount = document.querySelector("#resume-checklist-count");
const checklistMessage = document.querySelector("#resume-checklist-message");
const checklistStorageKey = "aks-resume-checklist-v1";

function updateDocumentCount() {
  const checked = documentChecks.filter(input => input.checked);
  documentProgress.value = checked.length;
  documentCount.textContent = checked.length + "/" + documentChecks.length;
  return checked;
}

try {
  const saved = JSON.parse(localStorage.getItem(checklistStorageKey));
  if (Array.isArray(saved)) {
    documentChecks.forEach(input => { input.checked = saved.includes(input.value); });
  }
} catch {
  // The checklist still works in the current page.
}
updateDocumentCount();

documentChecklist.addEventListener("change", () => {
  const checked = updateDocumentCount();
  try {
    localStorage.setItem(checklistStorageKey, JSON.stringify(checked.map(input => input.value)));
  } catch {
    checklistMessage.textContent = "इस browser में checklist save नहीं हो सकी।";
  }
});

document.querySelector("#copy-resume-checklist").addEventListener("click", async () => {
  const lines = documentChecks.map(input =>
    (input.checked ? "[x] " : "[ ] ") + input.nextElementSibling.textContent
  );
  try {
    await navigator.clipboard.writeText("Job Documents Checklist\n" + lines.join("\n"));
    checklistMessage.textContent = "Checklist copy हो गई।";
  } catch {
    checklistMessage.textContent = "Clipboard access नहीं मिला। Browser permission देखकर फिर कोशिश करें।";
  }
});
