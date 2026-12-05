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

const publicPosts = document.querySelector("#public-posts");
if (publicPosts) {
  function openPostFromLink() {
    const anchor = location.hash;
    if (!/^#post-[a-f0-9-]{36}$/.test(anchor)) return;
    const post = document.getElementById(anchor.slice(1));
    if (!post) return;
    post.querySelector("details").open = true;
    post.scrollIntoView({ block: "start" });
  }

  window.addEventListener("hashchange", openPostFromLink);
  fetch("posts.json", { cache: "no-cache" })
    .then(response => {
      if (!response.ok) throw new Error("Posts unavailable");
      return response.json();
    })
    .then(posts => {
      if (!Array.isArray(posts) || !posts.length) return;
      const list = publicPosts.querySelector("#public-post-list");
      const visible = new Set();
      function showDuePosts() {
        for (const post of posts) {
          if (visible.has(post.id) || (post.visibleFrom && Date.parse(post.visibleFrom) > Date.now())) continue;
          visible.add(post.id);
          list.append(renderPost(post));
          publicPosts.hidden = false;
          if (location.hash === "#post-" + post.id) openPostFromLink();
        }
        if (visible.size < posts.length) setTimeout(showDuePosts, 15000);
      }
      showDuePosts();
    })
    .catch(() => {
      if (location.hash.startsWith("#post-")) {
        publicPosts.querySelector("#public-post-list").textContent = "Unable to load this post. Refresh to try again.";
        publicPosts.hidden = false;
      }
    });
}
