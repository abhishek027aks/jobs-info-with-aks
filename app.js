"use strict";

const sources = [
  ["ssc", "Staff Selection Commission", "Government", ["10th / 12th", "Graduate"], "Central government exams including CGL, CHSL, MTS and GD. Check notices for post-specific criteria.", "https://ssc.gov.in/"],
  ["railway", "Railway Recruitment Board, Chandigarh", "Government", ["10th / 12th", "ITI / Diploma", "Graduate"], "Read official RRB Chandigarh recruitment notices for technician, assistant loco pilot and other railway posts.", "https://www.rrbcdg.gov.in/employment-notices.php"],
  ["upsc", "Union Public Service Commission", "Government", ["Graduate"], "Find national exam notifications, previous papers, timetables and results.", "https://www.upsc.gov.in/"],
  ["banking", "Institute of Banking Personnel Selection", "Banking", ["Graduate"], "Find participating bank recruitment notices for PO, Specialist Officer and Customer Service Associate roles.", "https://www.ibps.in/"],
  ["uppsc", "Uttar Pradesh Public Service Commission", "Government", ["Graduate"], "Find Uttar Pradesh state recruitment, including teaching and specialist posts when advertised.", "https://uppsc.up.nic.in/"],
  ["ncs", "National Career Service", "Public & private", ["10th / 12th", "ITI / Diploma", "Graduate"], "Explore listings, job fairs and work from home opportunities through India's public employment portal.", "https://ncs.gov.in/"],
  ["tcs", "TCS Careers", "Private", ["Graduate"], "Find entry-level and experienced roles in technology and business services.", "https://www.tcs.com/careers/india"],
  ["apprentice", "Apprenticeship India", "Apprenticeship", ["10th / 12th", "ITI / Diploma", "Graduate"], "Browse trade apprenticeships and check eligibility, stipend and duration for each opportunity.", "https://www.apprenticeshipindia.gov.in/"],
  ["nats", "National Apprenticeship Training Scheme", "Apprenticeship", ["ITI / Diploma", "Graduate"], "Explore training opportunities for eligible diploma holders and graduates.", "https://nats.education.gov.in/"]
];

const applicationRoutes = {
  ssc: ["https://ssc.gov.in/home/apply", "Open SSC Apply", "Select the exam in Apply. Sign in or complete One-Time Registration if required."],
  railway: ["https://www.rrbapply.gov.in/", "Open RRB Apply", "Match the CEN number and application dates to the official railway notice before signing in."],
  upsc: ["https://upsconline.nic.in/", "Open UPSC Apply", "Use the current UPSC application portal. Select the exam or recruitment post listed in the notice."],
  banking: [null, "Open IBPS recruitment", "Select the relevant CRP on IBPS and follow the application link for that recruitment cycle."],
  uppsc: [null, "Open UPPSC advertisements", "On UPPSC, choose All Notifications/Advertisements, click Apply beside the post, and authenticate with OTR."],
  ncs: [null, "Find jobs on NCS", "Open Jobseekers, then Find Domestic Jobs. Follow the instructions on the individual listing and verify the employer."],
  tcs: [null, "Browse TCS openings", "Choose Entry Level & Internships or Lateral Hiring. Follow the application link on the relevant TCS listing."],
  apprentice: [null, "Open NAPS candidate portal", "On Apprenticeship India, choose the Candidate option. Check the employer notice for any additional application step."],
  nats: ["https://nats.education.gov.in/student_type.php", "Open NATS student portal", "Use the Students section to enroll or sign in. Follow the employer notice for the opportunity you choose."]
};

const get = id => document.getElementById(id);
const query = get("query");
const sector = get("sector");
const study = get("study");
const savedToggle = get("saved");
let savedOnly = false;
let saved = new Set();
try {
  const stored = JSON.parse(localStorage.getItem("aks-sources"));
  if (Array.isArray(stored)) saved = new Set(stored);
} catch {
  // Bookmarks still work for this session when storage is unavailable.
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function showSources() {
  const words = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = sources.filter(([id, title, category, qualifications, description]) => {
    const searchable = [id, title, category, ...qualifications, description].join(" ").toLowerCase();
    return (!savedOnly || saved.has(id))
      && (sector.selectedIndex === 0 || sector.value === category || (id === "ncs" && ["Government", "Private"].includes(sector.value)))
      && (study.selectedIndex === 0 || qualifications.includes(study.value))
      && words.every(word => searchable.includes(word));
  });
  savedToggle.setAttribute("aria-pressed", String(savedOnly));
  document.querySelectorAll("#topics button").forEach(button => {
    button.setAttribute("aria-pressed", String(button.textContent.toLowerCase() === query.value.trim().toLowerCase()));
  });
  get("count").textContent = matches.length
    ? `${matches.length} ${savedOnly ? "saved " : ""}${matches.length === 1 ? "source" : "sources"}`
    : "No sources match. Try clearing filters or switching off Saved sources.";
  get("results").replaceChildren(...matches.map(buildCard));
}

function buildCard([id, title, category, qualifications, description, url]) {
  const article = element("article");
  const meta = element("div", "", "meta");
  const bookmark = element("button", saved.has(id) ? "Saved" : "Save", "chip bookmark");
  bookmark.type = "button";
  bookmark.setAttribute("aria-label", `Save ${title}`);
  bookmark.setAttribute("aria-pressed", String(saved.has(id)));
  bookmark.addEventListener("click", () => {
    if (saved.has(id)) saved.delete(id);
    else saved.add(id);
    try {
      localStorage.setItem("aks-sources", JSON.stringify([...saved]));
    } catch {
      // Keep the in-memory selection.
    }
    if (savedOnly) {
      showSources();
      (get("results").querySelector(".bookmark") || savedToggle).focus();
    } else {
      bookmark.textContent = saved.has(id) ? "Saved" : "Save";
      bookmark.setAttribute("aria-pressed", String(saved.has(id)));
    }
  });
  meta.append(element("span", category, "tag"), bookmark);
  const [applicationUrl, applicationLabel, instructions] = applicationRoutes[id];
  const actions = element("div", "", "card-actions");
  const apply = element("a", applicationLabel, "primary");
  apply.href = applicationUrl ?? url;
  actions.append(apply);
  if (applicationUrl) {
    const notice = element("a", "Official notices");
    notice.href = url;
    notice.setAttribute("aria-label", `Official notices for ${title}`);
    actions.append(notice);
  }

  article.append(meta, element("h3", title), element("p", description),
    element("p", `Search tags · ${qualifications.join(" · ")}`),
    element("p", instructions, "apply-instructions"), actions);
  return article;
}

function resetFilters() {
  get("search").reset();
}

savedToggle.addEventListener("click", () => {
  savedOnly = !savedOnly;
  resetFilters();
  showSources();
  get("jobs").scrollIntoView();
});
document.querySelector(".reset").addEventListener("click", () => {
  savedOnly = false;
  resetFilters();
  showSources();
});
get("search").addEventListener("submit", event => {
  event.preventDefault();
  showSources();
});
query.addEventListener("input", showSources);
[sector, study].forEach(field => field.addEventListener("change", showSources));
["Railway", "SSC", "Banking", "Teaching", "Work from home", "Apprenticeship"].forEach(topic => {
  const button = element("button", topic, "chip");
  button.type = "button";
  button.addEventListener("click", () => {
    savedOnly = false;
    resetFilters();
    query.value = topic;
    showSources();
  });
  get("topics").append(button);
});
showSources();

const chat = get("chat");
const messages = get("messages");
const message = get("message");
const guides = [
  [/fake|scam|fraud|verify|asli|nakli/, "Open the employer's recruitment portal yourself and search for the exact notice number. Check the application link and fee there. Avoid payments to personal accounts and never share OTPs."],
  [/admit|result|syllabus|hall ticket|calendar/, "Open the recruiting body's official site and go to its notices, admit cards or results section. Match the exam name and notice number. Keep your registration number handy. See Exam resources on this page."],
  [/resume|\bcv\b|interview/, "For a first resume, use one page. Add education, skills and two projects or achievements. Start each bullet with an action and include the outcome. Before an interview, prepare two examples of how you solved a problem."],
  [/document|apply|application|kaise|form/, "Apply karne se pehle official notice padhein. Check the deadline, age limit, education and fee. Prepare your ID, certificates, photograph and signature in the required format, and keep the submitted receipt."],
  [/eligible|eligibility|qualification|age limit|\biti\b|diploma|10th|12th|graduate/, "Use the qualification filter to shortlist sources. Check the exact post notice for subject, age cutoff, category relaxations and required certificates. A portal may list posts at several education levels."],
  [/govt|government|sarkari|railway|ssc|bank|private|remote|intern|apprentice|\bjob\b|\bjobs\b/, "Keyword aur sector filters se shuru karein. Try SSC or Railway for government exams, NCS for private and remote jobs, or Apprenticeship India for trade training. Open the official portal for current notices."]
];

function respond(text) {
  const cleaned = text.trim();
  if (!cleaned) return;
  const answer = guides.find(([pattern]) => pattern.test(cleaned.toLowerCase()));
  messages.append(element("p", cleaned, "bubble user"), element("p",
    answer?.[1] ?? "Try asking about eligibility, jobs, resumes, admit cards, application documents or spotting a fake job offer.", "bubble"));
  messages.scrollTop = messages.scrollHeight;
  message.value = "";
  message.focus();
}

document.querySelectorAll(".chat-open").forEach(button => {
  button.addEventListener("click", () => {
    chat.showModal();
    message.focus();
  });
});
["Eligibility", "Resume tips", "Verify a job"].forEach(prompt => {
  const button = element("button", prompt, "chip");
  button.type = "button";
  button.addEventListener("click", () => respond(prompt));
  get("prompts").append(button);
});
get("chat-form").addEventListener("submit", event => {
  event.preventDefault();
  respond(message.value);
});
