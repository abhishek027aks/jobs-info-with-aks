"use strict";

function renderPost(post, preview = false) {
  const article = document.createElement("article");
  article.className = "post-entry";
  if (!preview) article.id = "post-" + post.id;
  const details = document.createElement("details");
  details.open = preview;
  const title = document.createElement("summary");
  title.textContent = post.title;
  details.append(title);
  const meta = document.createElement("p");
  const deadline = /^\d{4}-\d{2}-\d{2}$/.test(post.deadline)
    ? new Date(post.deadline + "T00:00:00Z").toLocaleDateString("en-IN", { timeZone: "UTC", dateStyle: "long" })
    : "";
  meta.textContent = [post.category, post.organization, deadline && "Last date " + deadline].filter(Boolean).join(" · ");
  const body = document.createElement("p");
  body.textContent = post.details;
  details.append(meta, body);
  if (typeof post.poster === "string" && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(post.poster)) {
    const image = document.createElement("img");
    image.src = post.poster;
    image.alt = post.title + " recruitment poster";
    image.loading = "lazy";
    details.append(image);
  }
  for (const [label, value] of [[post.noticeLabel || "Official notice", post.notice], ["Apply on official site", post.apply]]) {
    if (!value) continue;
    const url = URL.canParse(value) ? new URL(value) : null;
    if (url?.protocol !== "https:" || url.username || url.password) continue;
    const link = document.createElement("a");
    link.href = url.href;
    link.textContent = label;
    details.append(link);
  }
  article.append(details);
  return article;
}

function deadlineDays(date, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "")) return null;
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata" }).format(now);
  return (Date.parse(date) - Date.parse(today)) / 86400000;
}

function homeDate(date) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" })
    .format(new Date(date));
}

function decoratePostCard(article, post, destination) {
  article.classList.add("home-post-card");
  article.dataset.title = post.title;
  article.dataset.deadline = post.deadline || "";
  article.dataset.state = post.state || "";
  article.dataset.qualifications = (post.qualifications || []).join("|");
  article.dataset.url = destination;

  const top = document.createElement("div");
  top.className = "home-post-top";
  const icon = document.createElement("span");
  icon.className = "home-org-icon";
  icon.textContent = post.initials || (post.organization || "AKS").split(/\s+/).filter(Boolean).slice(0, 3).map(word => word[0]).join("").toUpperCase();
  icon.setAttribute("aria-hidden", "true");
  top.append(icon);

  const days = deadlineDays(post.deadline);
  const age = Date.now() - Date.parse(post.publishedAt);
  const status = days !== null && days < 0 ? "Closed" :
    days === 0 ? "Last date today" :
    days !== null && days <= 7 ? "Last date soon" :
    post.walkIn ? "Walk-in" :
    age >= 0 && age < 72 * 3600000 ? "New" : "";
  if (status) {
    const badge = document.createElement("span");
    badge.className = "home-post-badge";
    badge.textContent = status;
    top.append(badge);
  }

  const title = document.createElement("h3");
  title.textContent = post.title;
  const meta = document.createElement("p");
  meta.className = "home-post-meta";
  meta.textContent = [post.vacancies, post.deadline && "Last date " + homeDate(post.deadline),
    post.qualification || post.organization].filter(Boolean).join(" · ");

  const source = document.createElement("p");
  source.className = "home-post-source";
  const updated = post.updatedAt || post.publishedAt;
  source.textContent = [post.officialSource && "✓ Official source", updated && "Updated " + homeDate(updated)].filter(Boolean).join(" · ");

  const action = document.createElement("a");
  action.className = "outline home-post-action";
  action.href = destination;
  action.textContent = days !== null && days < 0 ? "View notice" : "Apply / Details";
  article.prepend(top, title, meta, source, action);
  const share = document.createElement("a");
  share.className = "home-share";
  share.href = "https://wa.me/?text=" + encodeURIComponent(post.title + "\n" + new URL(destination, location.href).href);
  share.textContent = "Share on WhatsApp";
  action.after(share);
  source.hidden = !source.textContent;
  return article;
}

const featuredForms = [
  { title: "UP Police SI Recruitment 2026", url: "up-police-si-2026.html", initials: "UPP", vacancies: "1,668 posts",
    deadline: "2027-01-04", qualifications: ["Graduate"], qualification: "Graduation", state: "Uttar Pradesh",
    officialSource: true, updatedAt: "2026-12-05" },
  { title: "CCL Apprenticeship 2026–27", url: "ccl-apprenticeship.html", initials: "CCL", vacancies: "1,181 seats",
    deadline: "2026-12-22", qualifications: ["10th", "12th", "ITI", "Diploma", "Graduate"],
    qualification: "Qualification by trade", state: "Jharkhand", officialSource: true, updatedAt: "2026-12-06" }
];
const publicPosts = document.querySelector("#public-posts");
if (publicPosts) {
  const list = publicPosts.querySelector("#public-post-list");
  list.append(...featuredForms.map(form => decoratePostCard(document.createElement("article"), form, form.url)));

  function openPostFromLink() {
    const anchor = location.hash;
    if (!/^#post-[a-f0-9-]{36}$/.test(anchor)) return;
    const post = document.getElementById(anchor.slice(1));
    if (!post) return;
    post.querySelector("details").open = true;
    post.scrollIntoView({ block: "start" });
  }

  window.addEventListener("hashchange", openPostFromLink);
  list.addEventListener("click", event => {
    const action = event.target.closest(".home-post-action");
    if (action?.hash === location.hash && action.hash) openPostFromLink();
  });
  fetch("posts.json", { cache: "no-cache" })
    .then(response => {
      if (!response.ok) throw new Error("Posts unavailable");
      return response.json();
    })
    .then(posts => {
      if (!Array.isArray(posts) || !posts.length) return;
      const visible = new Set();
      function showDuePosts() {
        for (const post of posts) {
          if (visible.has(post.id) || (post.visibleFrom && Date.parse(post.visibleFrom) > Date.now())) continue;
          visible.add(post.id);
          const card = decoratePostCard(renderPost(post), post, "#post-" + post.id);
          card.querySelector("summary").textContent = "Read full details";
          list.append(card);
          publicPosts.hidden = false;
          if (location.hash === "#post-" + post.id) openPostFromLink();
        }
        document.dispatchEvent(new Event("home-posts-updated"));
        if (visible.size < posts.length) setTimeout(showDuePosts, 15000);
      }
      showDuePosts();
    })
    .catch(() => {
      if (location.hash.startsWith("#post-")) {
        const message = document.createElement("p");
        message.textContent = "Unable to load this post. Refresh to try again.";
        list.append(message);
        publicPosts.hidden = false;
      }
    });
}
