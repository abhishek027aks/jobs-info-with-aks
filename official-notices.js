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
        (url.origin === "https://www.upsc.gov.in" &&
          ((pdf && path.startsWith("/uploads/")) || path.startsWith("/active-examinations/")));
      if (!official || typeof notice.title !== "string") continue;
      const row = document.createElement("li");
      const link = document.createElement("a");
      link.href = url.href;
      link.textContent = notice.title;
      const organization = document.createElement("small");
      organization.textContent = notice.organization;
      link.append(organization);
      row.append(link);
      list.append(row);
    }
    noticeSection.hidden = !list.childElementCount;
  })
  .catch(error => console.warn(error.message));
