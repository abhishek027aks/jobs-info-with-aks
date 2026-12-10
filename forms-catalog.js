"use strict";

const siteBase = new URL("./", document.currentScript.src);
const istDay = date => new Intl.DateTimeFormat("sv-SE", { timeZone:"Asia/Kolkata" }).format(date);
const todayKey = istDay(new Date());
const savedKey = "aks-saved-job-cards";
const formsFeed = "https://raw.githubusercontent.com/abhishek027aks/jobs-info-with-aks/main/official-notices.json";
const initialForms = [
  {id:"up", title:"UP Police SI Recruitment 2026", organization:"Uttar Pradesh Police Recruitment and Promotion Board", initials:"UPP",
   category:"Job", sector:"Government", age:"21 to under 28 for Civil Police SI (standard)", pay:"Level 6 · ₹35,400–₹1,12,400", qualification:"Graduation", qualifications:["Graduate"], state:"Uttar Pradesh", vacancies:"1,668 posts", deadline:"2027-01-04",
   detail:"up-police-si-2026.html", apply:"https://apply.upprpb.in/", notice:"https://www.uppbpb.gov.in/FilesUploaded/Notice/1-%20Application%20Form%20Vigyapti%20Dated-04.12.20261e36f29e-6d40-44e1-afef-f0d3ddc6d69f.pdf", publishedAt:"2026-12-05", officialSource:true},
  {id:"ccl", title:"CCL Apprenticeship 2026–27", organization:"Central Coalfields Limited", initials:"CCL",
   category:"Job", sector:"Government", stream:"Apprenticeship", age:"Varies by trade and scheme", pay:"₹8,200–₹12,300 monthly stipend", qualification:"By apprentice trade", qualifications:["10th","12th","ITI","Diploma","Graduate"], state:"Jharkhand", vacancies:"1,181 seats", deadline:"2026-12-22",
   detail:"ccl-apprenticeship.html", apply:"ccl-apprenticeship.html#apply", notice:"https://www.centralcoalfields.in/ccl/", publishedAt:"2026-12-06", officialSource:true}
];

function siteUrl(path) {
  return new URL(path, siteBase).href;
}

function element(tag, content, className) {
  const item = document.createElement(tag);
  if (content) item.textContent = content;
  if (className) item.className = className;
  return item;
}

function safeExternal(value) {
  if (!value || !URL.canParse(value)) return "";
  const url = new URL(value);
  return url.protocol === "https:" && !url.username && !url.password ? url.href : "";
}

function anchor(text, href, className) {
  const item = element("a", text, className);
  item.href = href;
  return item;
}

function dateKey(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value || "") && Number.isFinite(Date.parse(value)) ? value : "";
}

function daysLeft(deadline) {
  return dateKey(deadline) ? (Date.parse(deadline) - Date.parse(todayKey)) / 86400000 : null;
}

function formatDay(value) {
  if (!dateKey(value)) return "";
  return new Intl.DateTimeFormat("en-IN", {dateStyle:"medium",timeZone:"UTC"}).format(new Date(value));
}

function readSavedForms() {
  try {
    const data = JSON.parse(localStorage.getItem(savedKey));
    return Array.isArray(data) ? data : [];
  } catch { return []; }
}

function noticeId(url) {
  let hash = 2166136261;
  for (const char of url) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return "notice-" + (hash >>> 0).toString(36);
}

function verifiedFeedLink(value) {
  const address = safeExternal(value);
  if (!address) return "";
  const { hostname, pathname } = new URL(address);
  const path = pathname.toLowerCase();
  const pdf = path.endsWith(".pdf");
  const allowed =
    (hostname === "vidhansabha.bihar.gov.in" && pdf && path.startsWith("/pdf/recruitment/")) ||
    (hostname === "nta.ac.in" && pdf && path.startsWith("/download/notice/notice_")) ||
    (hostname === "www.uppbpb.gov.in" && pdf && path.startsWith("/filesuploaded/notice/")) ||
    (hostname === "recruitment.sbi.bank.in" && /^\/[a-z0-9-]+\/apply\/?$/.test(path)) ||
    (hostname === "www.upsc.gov.in" && ((pdf && path.startsWith("/uploads/")) || path.startsWith("/active-examinations/")));
  return allowed ? address : "";
}

async function getJson(url) {
  const response = await fetch(url, {cache:"no-cache"});
  if (!response.ok) throw new Error("Feed unavailable");
  const data = await response.json();
  if (!Array.isArray(data)) throw new Error("Invalid feed");
  return data;
}

async function getFormCatalog() {
  const results = await Promise.allSettled([getJson(siteUrl("posts.json")), getJson(formsFeed)]);
  const [posts, notices] = results.map(result => result.status === "fulfilled" ? result.value : []);
  const seen = new Set(initialForms.flatMap(item => [item.notice,item.apply]));
  const publicPosts = posts.filter(item => item.id && item.title && !(Date.parse(item.visibleFrom) > Date.now()));
  for (const item of publicPosts) {
    if (item.notice) seen.add(item.notice);
    if (item.apply) seen.add(item.apply);
  }
  const automatic = notices.flatMap(item => {
    const address = verifiedFeedLink(item.url);
    if (!address || !item.title || seen.has(address)) return [];
    seen.add(address);
    const sbi = new URL(address).hostname === "recruitment.sbi.bank.in";
    const policeRecruitment = item.organization?.startsWith("UP Police") && /सीधी भर्ती|recruitment/i.test(item.title) &&
      !/परिणाम|अंक|result|admit card|परीक्षा|cutoff/i.test(item.title);
    const upscRecruitment = item.organization === "UPSC" && /^Advertisement No\./i.test(item.title);
    const seededDate = /Notice_Constable_2026/i.test(address) || /crpd-sco-2026-27-(33|35)\/apply/i.test(address) ? "2026-12-10" : "";
    return [{...item, id:noticeId(address), category:sbi || policeRecruitment || upscRecruitment ? "Job" : "Notice",
      sector:sbi ? "Banking" : policeRecruitment || upscRecruitment ? "Government" : "", officialSource:true, publishedAt:item.publishedAt || item.detectedAt || seededDate, notice:address, apply:sbi ? address : "", state:policeRecruitment ? "Uttar Pradesh" : ""}];
  });
  return {items:[...initialForms,...publicPosts,...automatic], incomplete:results.some(result => result.status === "rejected")};
}

function detailUrl(entry) {
  return siteUrl(entry.detail || "form/?id=" + encodeURIComponent(entry.id));
}

function applicationUrl(entry) {
  if (daysLeft(entry.deadline) < 0) return "";
  if (entry.id === "ccl") return siteUrl(entry.apply);
  return safeExternal(entry.apply);
}

function saveButton(entry) {
  const button = element("button", "", "job-save");
  button.type = "button";
  const refresh = () => {
    const saved = readSavedForms().some(item => item.id === entry.id);
    button.textContent = saved ? "★" : "☆";
    button.title = saved ? "Remove saved form" : "Save form";
    button.setAttribute("aria-label", button.title + ": " + entry.title);
    button.setAttribute("aria-pressed", String(saved));
  };
  button.addEventListener("click", () => {
    const items = readSavedForms();
    const exists = items.some(item => item.id === entry.id);
    const updated = exists ? items.filter(item => item.id !== entry.id) :
      [...items,{id:entry.id,title:entry.title,deadline:entry.deadline || "",status:"Pending"}];
    try { localStorage.setItem(savedKey, JSON.stringify(updated)); refresh(); }
    catch { button.title = "Browser storage unavailable"; }
  });
  refresh();
  return button;
}

function readableTitle(value) {
  return /[A-Z]{10}/.test(value) && value === value.toUpperCase()
    ? value.toLowerCase().replace(/^\w/, first => first.toUpperCase()).replace(/\bcrpd\//g,"CRPD/").replace(/\/sco\//g,"/SCO/")
    : value;
}

function buildJobCard(entry) {
  const card = element("article","","job-card");
  const days = daysLeft(entry.deadline);
  if (days !== null && days < 0) card.classList.add("job-closed");
  const top = element("div","","job-card-top");
  const initials = entry.initials || (entry.organization || "AKS").split(/\s+/).slice(0,3).map(word => word[0]).join("").toUpperCase();
  top.append(element("span",initials,"job-icon"));
  if (days !== null) {
    const type = days < 0 ? "closed" : days <= 7 ? "soon" : "open";
    const label = days < 0 ? "Closed" : days === 0 ? "Closes today" : days <= 7 ? days + (days === 1 ? " day left" : " days left") : "Open";
    top.append(element("span",label,"job-status " + type));
  }
  top.append(saveButton(entry));
  card.append(top, element("h3",readableTitle(entry.title)),element("p",entry.organization,"job-organization"));
  const facts = element("dl","","job-facts");
  for (const [label,text] of [
    ["Vacancies",entry.vacancies],
    ["Last date",formatDay(entry.deadline)],
    ["Qualification",entry.qualification],
    ["Age",entry.age],
    ["Pay",entry.pay]
  ]) {
    if (!text && ["Age","Pay"].includes(label)) continue;
    const cell = element("div");
    cell.append(element("dt",label),element("dd",text || "See notice"));
    facts.append(cell);
  }
  card.append(facts);
  const stream = entry.stream || entry.sector;
  if (stream) top.append(element("span",stream,"job-sector"));
  const badge = entry.officialSource && safeExternal(entry.notice)
    ? anchor("✓ Official source", safeExternal(entry.notice), "job-verified")
    : element("span",entry.category === "News" ? "Career update" : "Source details on next page","job-source-note");
  const trust = element("div","","job-card-trust");
  trust.append(badge);
  if (entry.verifiedAt) trust.append(element("span","Verified " + formatDay(entry.verifiedAt),"job-verified-date"));
  card.append(trust);
  const actions = element("div","","job-actions");
  const details = detailUrl(entry);
  const apply = applicationUrl(entry);
  if (apply) actions.append(anchor("Apply now ↗",apply,"primary"));
  else actions.append(element("span",days !== null && days < 0 ? "Closed" : "See notice","job-no-apply"));
  actions.append(anchor("View details",details,"outline"));
  const share = anchor("↗","https://wa.me/?text=" + encodeURIComponent(entry.title + "\n" + details),"outline");
  share.setAttribute("aria-label","Share " + entry.title + " on WhatsApp");
  share.title = "Share on WhatsApp";
  actions.append(share);
  card.append(actions);
  return card;
}

function orderForms(items, sort = "newest") {
  const order = entry => daysLeft(entry.deadline) < 0 ? 1 : 0;
  const closing = entry => dateKey(entry.deadline) || "9999-12-31";
  const published = entry => entry.publishedAt ? Date.parse(entry.publishedAt) || 0 : 0;
  return [...items].sort((a,b) => order(a)-order(b) || (sort === "deadline"
    ? closing(a).localeCompare(closing(b)) : published(b)-published(a)));
}
