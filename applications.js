"use strict";

const applications = {
  up: { title:"UP Police SI", url:"up-police-si-2026.html", deadline:"2027-01-04", cutoff:"2026-07-01", seats:"1,668", age:"Civil Police SI: 21 to under 28 (standard)", pay:"Level 6 · ₹35,400–₹1,12,400", qualification:"Bachelor’s degree" },
  ccl: { title:"CCL Apprenticeship", url:"ccl-apprenticeship.html", deadline:"2026-12-22", cutoff:"", seats:"1,181", age:"Varies by trade and scheme", pay:"₹8,200–₹12,300 monthly stipend by trade and stage", qualification:"Varies by trade and scheme" },
  bihar: { title:"Bihar Vidhan Sabha Office Attendant", url:"./#post-e0197e8f-aa66-40e9-9f64-9438ca12ac56", deadline:"2026-12-06", cutoff:"2026-08-01", seats:"5", age:"18–37 / 40 / 42 by category", pay:"Level 1 · ₹18,000–₹56,900", qualification:"Class 10 or equivalent" }
};
const el = id => document.getElementById(id);
const form = el("eligibility-form");
const matchToday = () => new Intl.DateTimeFormat("sv-SE", {timeZone:"Asia/Kolkata"}).format();
function loadSaved(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function saveValue(key, value, status) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { if (status) status.textContent = "Changes apply to this tab. Browser storage is unavailable."; }
}
function completedYears(dob, cutoff) {
  const first = new Date(dob);
  const last = new Date(cutoff);
  if (!(first <= last)) return null;
  const beforeBirthday = last.getUTCMonth() < first.getUTCMonth() ||
    (last.getUTCMonth() === first.getUTCMonth() && last.getUTCDate() < first.getUTCDate());
  return last.getUTCFullYear() - first.getUTCFullYear() - Number(beforeBirthday);
}

form.elements.cutoff.value = matchToday();
form.elements.form.addEventListener("change", () => {
  const entry = applications[form.elements.form.value];
  form.elements.cutoff.value = entry?.cutoff || matchToday();
  form.elements.cutoff.readOnly = Boolean(entry?.cutoff);
  el("eligibility-output").textContent = "";
});
form.addEventListener("submit", event => {
  event.preventDefault();
  const { form: key, dob, cutoff, qualification, category, gender, domicile } = Object.fromEntries(new FormData(form));
  const age = completedYears(dob, cutoff);
  if (age === null) {
    el("eligibility-output").textContent = "Enter a date of birth on or before the cutoff date.";
    return;
  }
  let details = "";
  if (key === "up") {
    const fee = ["SC","ST"].includes(category) ? "₹400" : ["General","EWS","OBC"].includes(category) ? "₹500" : "see official notice";
    const matches = dob >= "1998-07-02" && dob <= "2005-07-01";
    details = " Civil Police SI: " + (matches ? "within the standard date-of-birth range." : "outside the standard date-of-birth range. Read the notice for applicable relaxation.") +
      (qualification ? (qualification === "degree" ? " Graduation selected." : " Bachelor’s degree is required.") : " Select your qualification to check the degree requirement.") + " Fee: " + fee + ".";
  }
  if (key === "bihar") {
    const max = ["SC","ST"].includes(category) ? 42 : gender === "female" || ["OBC","EBC"].includes(category) ? 40 : 37;
    const fee = domicile === "no" ? "₹400" : domicile === "yes" ? (gender === "female" || ["SC","ST"].includes(category) ? "₹100" : category === "PwD" ? "₹100 with qualifying disability of at least 40%; otherwise see notice" : "₹400") : "select Bihar domicile to check";
    details = " Notice deadline: 6 Dec 2026. " + (domicile === "yes" && category !== "PwD" ? (age >= 18 && age <= max ? "Within the standard age range of 18–" + max + "." : "Outside the standard age range of 18–" + max + ". Check any applicable relaxation.") : "Check domicile and applicable relaxation rules.") +
      " Matric or equivalent is required. Fee: " + fee + ".";
  }
  if (key === "ccl") details = " CCL uses trade-specific education and age rules. Open the CCL guide to check your trade and apprenticeship scheme.";
  el("eligibility-output").textContent = "Age at cutoff: " + age + " completed years." + details;
});

const stateKey = "aks-tracked-forms";
const tracked = loadSaved(stateKey, {});
const trackList = el("tracked-forms");
for (const [key, entry] of Object.entries(applications)) {
  const box = document.createElement("div");
  box.className = "guide-card";
  const title = document.createElement("a");
  title.href = entry.url;
  title.textContent = entry.title;
  const label = document.createElement("label");
  label.textContent = "Application status";
  const select = document.createElement("select");
  for (const status of ["Not saved","Saved","Form submitted","Fee paid","Admit card downloaded"]) {
    select.add(new Option(status,status));
  }
  select.value = tracked[key] || "Not saved";
  label.append(select);
  const output = document.createElement("p");
  output.setAttribute("role","status");
  const days = (Date.parse(entry.deadline) - Date.parse(matchToday())) / 86400000;
  function showReminder() {
    output.textContent = days < 0 ? "Closed" : "Last date: " + entry.deadline + (select.value !== "Not saved" && days <= 3 ? (days === 0 ? " · closes today" : " · " + days + " day(s) left") : "");
  }
  select.addEventListener("change", () => {
    tracked[key] = select.value;
    showReminder();
    saveValue(stateKey, tracked, output);
  });
  showReminder();
  box.append(title,label,output);
  trackList.append(box);
  for (const id of ["compare-a","compare-b"]) el(id).add(new Option(entry.title,key));
}

el("compare-b").selectedIndex = 1;
function compare() {
  const first = applications[el("compare-a").value];
  const second = applications[el("compare-b").value];
  const table = el("comparison");
  table.replaceChildren();
  for (const [label,key] of [["Form","title"],["Vacancies","seats"],["Last date","deadline"],["Age","age"],["Qualification","qualification"],["Published pay / stipend","pay"]]) {
    const row = table.insertRow();
    const heading = document.createElement("th");
    heading.scope = "row";
    heading.textContent = label;
    row.append(heading);
    row.insertCell().textContent = first[key];
    row.insertCell().textContent = second[key];
  }
}
el("compare-a").addEventListener("change",compare);
el("compare-b").addEventListener("change",compare);
compare();

const fileChecks = [...el("job-documents").querySelectorAll("input")];
const checked = loadSaved("aks-job-document-checklist",[]);
for (const field of fileChecks) {
  field.checked = checked.includes(field.value);
  field.addEventListener("change", () => saveValue("aks-job-document-checklist", fileChecks.filter(item=>item.checked).map(item=>item.value)));
}

el("marks-form").addEventListener("submit", event => {
  event.preventDefault();
  const numbers = Object.fromEntries([...new FormData(event.currentTarget)].map(([key,value]) => [key,Number(value)]));
  const marks = numbers.correct * numbers.perCorrect - numbers.incorrect * numbers.penalty;
  el("marks-output").textContent = "Estimated raw marks: " + new Intl.NumberFormat("en-IN", {maximumFractionDigits: 4}).format(marks);
});
