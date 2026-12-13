"use strict";

const noticeSection = document.querySelector("#official-notices");
const noticeFeed = "https://raw.githubusercontent.com/abhishek027aks/jobs-info-with-aks/main/official-notices.json";

function isOfficialNotice(url) {
  const path = url.pathname.toLowerCase();
  const pdf = path.endsWith(".pdf");
  return (url.origin === "https://vidhansabha.bihar.gov.in" && pdf && path.startsWith("/pdf/recruitment/")) ||
    (url.origin === "https://nta.ac.in" && pdf && path.startsWith("/download/notice/notice_")) ||
    (url.origin === "https://www.uppbpb.gov.in" && pdf && path.startsWith("/filesuploaded/notice/")) ||
    (url.origin === "https://recruitment.sbi.bank.in" && /^\/[a-z0-9-]+\/apply\/?$/.test(path)) ||
    (url.origin === "https://ssc.gov.in" && pdf && path.startsWith("/api/attachment/uploads/masterdata/noticeboards/")) ||
    (url.origin === "https://rrb.indianrailways.gov.in" && /^\/(chandigarh|chennai|mumbai|patna|prayagraj)$/.test(path)) ||
    (url.origin === "https://www.isro.gov.in" && /^\/[a-z0-9_-]*recruitment[a-z0-9_-]*\.html$/.test(path)) ||
    (url.origin === "https://www.upsc.gov.in" &&
      ((pdf && path.startsWith("/uploads/")) || path.startsWith("/active-examinations/")));
}

function noticeCategory(title) {
  if (/answer\s*keys?|response sheets?|उत्तर कुंजी/i.test(title)) return "answers";
  if (/\b(?:results?|merit list|scorecards?|shortlist(?:ed)?)\b|परिणाम/i.test(title)) return "results";
  if (/\b(?:admit cards?|e[- ]?call letters?|exam(?:ination)? city|city intimation|hall tickets?)\b|प्रवेश पत्र/i.test(title)) return "admit";
  if (/\b(?:recruitment|engagement of|advertisement no|apprentice(?:ship)?|applications? (?:form|window))\b/i.test(title)) return "jobs";
  return "other";
}

function makeNoticeRow(notice, sources) {
  const row = document.createElement("li");
  const isRegional = sources.length > 1;
  const title = document.createElement(isRegional ? "strong" : "a");
  title.textContent = notice.title;
  if (!isRegional) title.href = notice.url;
  row.append(title);
  const meta = document.createElement("small");
  meta.textContent = [
    !isRegional && notice.organization,
    notice.published,
    notice.deadline && "Last date " + notice.deadline,
    "Official source"
  ].filter(Boolean).join(" · ");
  row.append(meta);
  if (isRegional) {
    const links = document.createElement("div");
    links.className = "notice-regions";
    for (const source of sources) {
      const link = document.createElement("a");
      link.href = source.url;
      link.textContent = source.organization;
      links.append(link);
    }
    row.append(links);
  }
  return row;
}

fetch(noticeFeed, { cache: "no-cache" })
  .then(response => {
    if (!response.ok) throw new Error("Official notices unavailable");
    return response.json();
  })
  .then(notices => {
    const groups = new Map();
    for (const notice of notices) {
      if (typeof notice?.title !== "string" || typeof notice.url !== "string" ||
          !URL.canParse(notice.url)) continue;
      const url = new URL(notice.url);
      if (!isOfficialNotice(url)) continue;
      const key = url.hostname === "rrb.indianrailways.gov.in"
        ? JSON.stringify([notice.title, notice.published])
        : notice.id || notice.url;
      if (!groups.has(key)) groups.set(key, []);
      const sources = groups.get(key);
      if (!sources.some(source => source.url === notice.url)) sources.push(notice);
    }

    for (const list of document.querySelectorAll("[data-notice-list]")) {
      const notices = [...groups.values()]
        .filter(([notice]) => noticeCategory(notice.title) === list.dataset.noticeList)
        .map(sources => makeNoticeRow(sources[0], sources));
      list.prepend(...notices);
      if (notices.length <= 5) continue;

      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "outline notice-toggle";
      list.after(toggle);
      function showAll(expanded) {
        notices.slice(5).forEach(row => { row.hidden = !expanded; });
        toggle.textContent = expanded ? "Show fewer updates" : "Show " + (notices.length - 5) + " more updates";
        toggle.setAttribute("aria-expanded", String(expanded));
      }
      showAll(false);
      toggle.addEventListener("click", () => showAll(toggle.getAttribute("aria-expanded") !== "true"));
    }
    const status = noticeSection.querySelector("[data-notice-status]");
    const otherCount = noticeSection.querySelector("ul").children.length;
    status.textContent = otherCount ? "" : "No additional notices from connected sources.";
    status.hidden = Boolean(otherCount);
  })
  .catch(() => {
    noticeSection.querySelector("[data-notice-status]").textContent = "The official feed is temporarily unavailable.";
  });
