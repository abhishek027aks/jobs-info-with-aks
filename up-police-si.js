"use strict";

const checklist = document.getElementById("si-checklist");
const items = [...checklist.querySelectorAll("input")];
const checklistKey = "aks-up-police-si-2026-checklist";

try {
  const savedItems = JSON.parse(localStorage.getItem(checklistKey) || "[]");
  if (Array.isArray(savedItems)) items.forEach(item => { item.checked = savedItems.includes(item.value); });
} catch {
  // Keep the checklist usable when browser storage is unavailable.
}

checklist.addEventListener("change", () => {
  try {
    localStorage.setItem(checklistKey, JSON.stringify(items.filter(item => item.checked).map(item => item.value)));
  } catch {
    // The checkmarks still work while this page is open.
  }
});

const breakdown = document.querySelector(".si-breakdown");
let breakdownWasOpen = false;
window.addEventListener("beforeprint", () => {
  breakdownWasOpen = breakdown.open;
  breakdown.open = true;
});
window.addEventListener("afterprint", () => { breakdown.open = breakdownWasOpen; });
