"use strict";

const list = document.querySelector("#saved-card-list");
function drawSavedForms() {
  const saved = readSavedForms();
  if (!saved.length) {
    list.replaceChildren(element("p","No bookmarks yet."),anchor("Browse latest forms",siteUrl("latest-forms/")));
    return;
  }
  list.replaceChildren(...saved.map(item => {
    const row = element("div","","guide-card");
    const entry = initialForms.find(form => form.id === item.id) || item;
    const link = anchor(item.title, detailUrl(entry));
    const status = element("label","Application status");
    const select = element("select");
    for (const value of ["Pending","Applied","Fee paid","Admit card downloaded"]) select.add(new Option(value,value));
    select.value = item.status || "Pending";
    status.append(select);
    const remove = element("button","Remove bookmark","outline");
    remove.type = "button";
    const days = daysLeft(item.deadline);
    const note = days === null ? "" : days < 0 ? "Closed" : days === 0 ? "Closes today" :
      days <= 3 ? "Deadline reminder: " + days + (days === 1 ? " day left." : " days left.") : "Last date: " + formatDay(item.deadline);
    select.addEventListener("change", () => {
      saveValue(savedKey,readSavedForms().map(form => form.id === item.id ? {...form,status:select.value} : form));
    });
    remove.addEventListener("click", () => {
      saveValue(savedKey,readSavedForms().filter(form => form.id !== item.id));
      drawSavedForms();
    });
    row.append(link,status,element("p",note),remove);
    return row;
  }));
}
drawSavedForms();
