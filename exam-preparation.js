"use strict";
const examSearch = document.querySelector("#exam-query");
const examRows = [...document.querySelectorAll("#exam-list tr")];
examSearch.addEventListener("input", () => {
  const terms = examSearch.value.trim().toLowerCase().split(/\s+/);
  let count = 0;
  for (const row of examRows) {
    row.hidden = !terms.every(term => row.textContent.toLowerCase().includes(term));
    if (!row.hidden) count++;
  }
  document.querySelector("#exam-result").textContent = count ? count + " श्रेणियाँ मिलीं" : "कोई परीक्षा नहीं मिली। दूसरा शब्द खोजें।";
});
