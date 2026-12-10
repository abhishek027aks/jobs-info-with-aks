"use strict";

const board = document.querySelector("[data-catalog]");
const kind = board.dataset.catalog;

function showHome(items, incomplete) {
  const allJobs = orderForms(items.filter(item => item.category === "Job"));
  const jobs = allJobs.filter(item => item.sector === "Government" || item.sector === "Banking");
  const dateTags = items.flatMap(item => [item.publishedAt, item.detectedAt, item.verifiedAt, item.updatedAt])
    .filter(value => Number.isFinite(Date.parse(value))).sort((a,b) => Date.parse(b) - Date.parse(a));
  if (dateTags.length) {
    const updated = document.querySelector("#board-last-updated");
    const latest = dateTags[0];
    updated.textContent = "Last updated " + (dateKey(latest) ? formatDay(latest) :
      new Intl.DateTimeFormat("en-IN",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Kolkata"}).format(new Date(latest)) + " IST");
    updated.hidden = false;
  }
  const stats = document.querySelector("#board-stats");
  stats.append(
    anchor(jobs.length + " public-sector listings",siteUrl("latest-forms/?sector=Public&type=Job")),
    anchor(allJobs.filter(item => item.sector === "Private").length + " private listings",siteUrl("latest-forms/?sector=Private&type=Job"))
  );

  try {
    const days = JSON.parse(localStorage.getItem("aks-quiz-days")) || [];
    let date = Date.parse(todayKey);
    if (!days.includes(todayKey)) date -= 86400000;
    let streak = 0;
    while (days.includes(new Date(date).toISOString().slice(0,10))) { streak++; date -= 86400000; }
    const label = document.querySelector("#home-quiz-progress");
    if (streak) {
      label.textContent = "🔥 " + streak + (streak === 1 ? " day" : " days") + " practice streak";
      label.hidden = false;
    }
  } catch {}
  const suggestions = document.querySelector("#home-suggestions");
  const terms = [...new Set(jobs.flatMap(item => [item.title,item.qualification,item.state]).filter(Boolean))];
  suggestions.append(...terms.slice(0,30).map(term => new Option(term,term)));
  const newCount = jobs.filter(item => Number.isFinite(Date.parse(item.publishedAt)) && istDay(new Date(item.publishedAt)) === todayKey).length;
  const counter = document.querySelector("#new-forms-count");
  counter.textContent = newCount ? "New today: " + newCount : "";
  counter.hidden = !newCount;

  const strip = document.querySelector("#closing-soon");
  const closing = orderForms(jobs,"deadline").filter(item => {
    const days = daysLeft(item.deadline);
    return days !== null && days >= 0 && days <= 7;
  });
  strip.hidden = !closing.length;
  strip.querySelector(".board-deadline-strip").append(...closing.map(item => {
    const days = daysLeft(item.deadline);
    const card = anchor("",detailUrl(item),"deadline-card");
    card.append(element("strong",days === 0 ? "Closes today" : days + (days === 1 ? " day left" : " days left")),
      element("span",readableTitle(item.title)),element("span",formatDay(item.deadline)));
    return card;
  }));
  const grid = document.querySelector("#forms-grid");
  grid.replaceChildren(...jobs.slice(0,6).map(buildJobCard));
  grid.setAttribute("aria-busy", "false");
  const status = document.querySelector("#forms-status");
  status.textContent = incomplete ? "Some sources could not load. Showing available forms." : "";
  status.hidden = !status.textContent;
}

function matchingForms(items, filters) {
  const keyword = String(filters.q || "").toLowerCase();
  const terms = keyword.split(/\s+/).filter(term => term && term !== "pass");
  return items.filter(item => {
    const text = [item.title, item.organization, item.state, item.qualification, ...(item.qualifications || [])].join(" ").toLowerCase();
    const days = daysLeft(item.deadline);
    return terms.every(term => text.includes(term)) &&
      (!filters.qualification || (item.qualifications || []).includes(filters.qualification)) &&
      (!filters.state || item.state === filters.state) &&
      (!filters.type || item.category === filters.type) &&
      (!filters.sector || (filters.sector === "Public" ? item.sector === "Government" || item.sector === "Banking" : item.sector === filters.sector)) &&
      (!filters.organization || item.organization === filters.organization) &&
      (!filters.deadline || (days !== null && days >= 0 && days <= Number(filters.deadline)));
  });
}

function showDirectory(items, incomplete) {
  const filter = document.querySelector("#forms-filter");
  const query = filter.elements.q;
  const sort = document.querySelector("#forms-sort");
  const grid = document.querySelector("#forms-grid");
  const status = document.querySelector("#forms-status");
  const load = document.querySelector("#forms-more");
  let limit = 12;
  const params = new URLSearchParams(location.search);
  query.value = params.get("q") || "";
  for (const name of ["sector","type"]) {
    const selected = params.get(name);
    if ([...filter.elements[name].options].some(option => option.value === selected)) filter.elements[name].value = selected;
  }
  for (const organization of [...new Set(items.map(item => item.organization).filter(Boolean))].sort()) {
    filter.elements.organization.add(new Option(organization,organization));
  }
  for (const state of [...new Set(items.map(item => item.state).filter(Boolean))].sort()) {
    filter.elements.state.add(new Option(state,state));
  }

  function renderDirectory() {
    const results = orderForms(matchingForms(items,Object.fromEntries(new FormData(filter))),sort.value);
    grid.replaceChildren(...results.slice(0,limit).map(buildJobCard));
    grid.setAttribute("aria-busy","false");
    load.hidden = results.length <= limit;
    status.replaceChildren(document.createTextNode(results.length
      ? "Showing " + Math.min(limit, results.length) + " of " + results.length
      : "No matching listings. Try an official recruitment portal."));
    if (!results.length) status.append(" ",anchor("Browse portals",siteUrl("portals.html")));
    if (incomplete) status.append(" · Some sources could not load.");
  }
  function refresh() { limit = 12; renderDirectory(); }
  filter.addEventListener("input",refresh);
  filter.addEventListener("submit",event => {event.preventDefault();refresh();});
  filter.addEventListener("reset",() => setTimeout(refresh,0));
  sort.addEventListener("change",refresh);
  load.addEventListener("click",() => {limit += 12;renderDirectory();});
  renderDirectory();
}

function showDetail(items) {
  const id = new URLSearchParams(location.search).get("id");
  const entry = items.find(item => item.id === id);
  const target = document.querySelector("#form-detail");
  if (!entry) {
    target.textContent = "This listing could not be loaded. Check Latest Forms for current notices.";
    return;
  }
  if (entry.detail) { location.replace(detailUrl(entry)); return; }
  document.title = readableTitle(entry.title) + " | Jobs Info With AKS";
  document.querySelector("meta[name=description]").content = [readableTitle(entry.title),entry.organization,entry.vacancies,entry.qualification,entry.deadline && "Last date " + formatDay(entry.deadline)].filter(Boolean).join(" · ");
  const top = element("section","","job-detail-summary");
  top.append(element("h1",readableTitle(entry.title)),element("p",entry.organization));
  const facts = element("dl","","job-detail-facts");
  for (const [label,value] of [
    ["Vacancies",entry.vacancies],["Closing date",formatDay(entry.deadline)],["Qualification",entry.qualification],
    ["Fee",entry.fee],["Age",entry.age],["Pay",entry.pay]
  ]) {
    const fact = element("div");
    fact.append(element("dt",label),element("dd",value || "See official notice"));
    facts.append(fact);
  }
  top.append(facts);
  const source = safeExternal(entry.notice);
  if (entry.officialSource && source) top.append(anchor("✓ Official source",source,"job-verified"));
  if (daysLeft(entry.deadline) < 0) top.append(element("span","Closed","job-status closed"));
  const tabs = element("nav","","job-detail-tabs");
  tabs.setAttribute("aria-label","On this page");
  for (const [slug,label] of [["overview","Overview"],["eligibility","Eligibility"],["apply","How to apply"],["documents","Documents"]]) tabs.append(anchor(label,"#"+slug));
  const overview = element("section","","job-detail-summary");
  overview.id = "overview";
  overview.append(element("h2","Overview"),element("p",entry.details || "Open the issuing organization's notice for the complete recruitment information.","job-overview-text"));
  if (typeof entry.poster === "string" && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(entry.poster)) {
    const image = element("img");
    image.src = entry.poster;
    image.alt = entry.title + " poster";
    image.loading = "lazy";
    overview.append(image);
  }
  const eligibility = element("section","","job-detail-summary");
  eligibility.id = "eligibility";
  eligibility.append(element("h2","Eligibility"),element("p",entry.qualification || "Read the notice for qualification, age, category rules and trade-specific requirements."));
  const apply = applicationUrl(entry);
  const applySection = element("section","","job-detail-summary");
  applySection.id = "apply";
  applySection.append(element("h2","How to apply"),element("p",apply ? "Verify the notice, then open the application portal and follow its instructions." : "Check the official notice for the application route and current status."));
  if (source) applySection.append(anchor(entry.noticeLabel || "Open source",source,"outline"));
  const docs = element("section","","job-detail-summary");
  docs.id = "documents";
  docs.append(element("h2","Documents"),element("p","Check the official notice for the required documents and upload specifications."),
    anchor("Document checklist",siteUrl("applications.html#application-documents"),"outline")," ",anchor("Photo and signature editor",siteUrl("tools.html#photo"),"outline"));
  const bar = element("nav","","job-detail-actions");
  bar.setAttribute("aria-label","Job actions");
  if (apply) bar.append(anchor("Apply now",apply,"primary"));
  if (source) bar.append(anchor("Source",source,"outline"));
  bar.append(saveButton(entry), anchor("Report wrong info",siteUrl("contact.html"),"outline"));
  target.replaceChildren(top,tabs,overview,eligibility,applySection,docs,bar);
  document.body.classList.add("has-job-detail-actions");
}

if (kind === "home" && /^#post-[\w-]+$/.test(location.hash)) {
  location.replace(siteUrl("form/?id=" + encodeURIComponent(location.hash.slice(6))));
} else if (kind === "home" && location.hash === "#jobs") {
  location.replace(siteUrl("portals.html#jobs"));
} else if (kind === "home" && location.hash === "#official-notices") {
  location.replace(siteUrl("latest-forms/"));
} else {
  getFormCatalog().then(({items,incomplete}) => {
    if (kind === "detail") showDetail(items);
    else if (kind === "directory") showDirectory(items,incomplete);
    else showHome(items,incomplete);
  });
}
