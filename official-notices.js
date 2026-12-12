"use strict";

const noticeSection = document.querySelector("#official-notices");
// GitHub Actions updates this feed independently of the Pages deployment.
const noticeFeed = "https://raw.githubusercontent.com/abhishek027aks/jobs-info-with-aks/main/official-notices.json";

fetch(noticeFeed, { cache: "no-cache" })
  .then(response => {
    if (!response.ok) throw new Error("Official notices unavailable");
    return response.json();
  })
  .then(notices => {
    const list = noticeSection.querySelector("ul");
    for (const notice of notices) {
      if (!URL.canParse(notice.url)) continue;
      const url = new URL(notice.url);
      const path = url.pathname.toLowerCase();
      const pdf = path.endsWith(".pdf");
      const official =
        (url.origin === "https://vidhansabha.bihar.gov.in" && pdf && path.startsWith("/pdf/recruitment/")) ||
        (url.origin === "https://nta.ac.in" && pdf && path.startsWith("/download/notice/notice_")) ||
        (url.origin === "https://www.uppbpb.gov.in" && pdf && path.startsWith("/filesuploaded/notice/")) ||
        (url.origin === "https://recruitment.sbi.bank.in" && /^\/[a-z0-9-]+\/apply\/?$/.test(path)) ||
        (url.origin === "https://ssc.gov.in" && pdf && path.startsWith("/api/attachment/uploads/masterdata/noticeboards/")) ||
        (url.origin === "https://rrb.indianrailways.gov.in" && /^\/(chandigarh|chennai|mumbai|patna|prayagraj)$/.test(path)) ||
        (url.origin === "https://www.isro.gov.in" && /^\/[a-z0-9_-]*recruitment[a-z0-9_-]*\.html$/.test(path)) ||
        (url.origin === "https://www.upsc.gov.in" &&
          ((pdf && path.startsWith("/uploads/")) || path.startsWith("/active-examinations/")));
      if (!official || typeof notice.title !== "string") continue;
      const row = document.createElement("li");
      const link = document.createElement("a");
      link.href = url.href;
      link.textContent = notice.title;
      const organization = document.createElement("small");
      organization.textContent = [notice.organization, notice.published, notice.deadline && "Last date " + notice.deadline, "Official source"].filter(Boolean).join(" · ");
      link.append(organization);
      row.append(link);
      list.append(row);
    }
    const status = noticeSection.querySelector("[data-notice-status]");
    const rows = [...list.children];
    const toggle = noticeSection.querySelector("[data-notice-more]");
    if (status) status.textContent = rows.length ? rows.length + " official notices" : "No new notices from connected sources yet.";
    if (rows.length > 6 && toggle) {
      function showAll(all) {
        rows.slice(6).forEach(row => { row.hidden = !all; });
        toggle.textContent = all ? "Show fewer notices" : "Show all notices";
        toggle.setAttribute("aria-expanded", String(all));
      }
      toggle.hidden = false;
      showAll(false);
      toggle.addEventListener("click", () => showAll(toggle.getAttribute("aria-expanded") !== "true"));
    }
  })
  .catch(() => {
    const status = noticeSection.querySelector("[data-notice-status]");
    if (status) status.textContent = "The notice feed is temporarily unavailable.";
  });
