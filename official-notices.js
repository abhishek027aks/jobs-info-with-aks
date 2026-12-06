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
      if (url.origin !== "https://vidhansabha.bihar.gov.in" ||
          !url.pathname.toLowerCase().startsWith("/pdf/recruitment/") ||
          !url.pathname.toLowerCase().endsWith(".pdf")) continue;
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
