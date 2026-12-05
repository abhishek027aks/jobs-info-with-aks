"use strict";

const postForm = document.querySelector("#post-form");
const publishPanel = document.querySelector("#publish-panel");
const publishButton = document.querySelector("#publish-post");
const tokenField = document.querySelector("#publish-key");
const postStatus = document.querySelector("#post-status");
const publishedLink = document.querySelector("#published-link");
const contentsUrl = "https://api.github.com/repos/abhishek027aks/jobs-info-with-aks/contents/posts.json";
let draft;

function officialUrl(value) {
  if (!value) return "";
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password) {
    throw new Error("Use the official HTTPS link.");
  }
  return url.href;
}

function readPoster(file) {
  if (!file.size) return Promise.resolve("");
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 350000) {
    throw new Error("Choose a JPG, PNG or WebP poster under 350 KB.");
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read this poster."));
    reader.readAsDataURL(file);
  });
}

postForm.addEventListener("input", () => {
  if (!publishButton.disabled) {
    draft = undefined;
    publishPanel.hidden = true;
  }
});

postForm.addEventListener("submit", async event => {
  event.preventDefault();
  const submit = postForm.querySelector("button");
  submit.disabled = true;
  postStatus.textContent = "";
  publishedLink.hidden = true;
  try {
    const fields = new FormData(postForm);
    const title = fields.get("title").trim();
    const organization = fields.get("organization").trim();
    const details = fields.get("details").trim();
    if (!title || !organization || !details) throw new Error("Fill in the title, organization and details.");
    const poster = await readPoster(fields.get("poster"));
    draft = {
      id: crypto.randomUUID(),
      title, organization, details, poster,
      category: fields.get("category"),
      deadline: fields.get("deadline"),
      notice: officialUrl(fields.get("notice")),
      apply: officialUrl(fields.get("apply")),
      publishedAt: new Date().toISOString()
    };
    document.querySelector("#preview").replaceChildren(renderPost(draft, true));
    publishPanel.hidden = false;
    publishPanel.scrollIntoView({ block: "start" });
  } catch (error) {
    postStatus.textContent = error.message;
  } finally {
    submit.disabled = false;
  }
});

function encodeFile(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 16384) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 16384));
  }
  return btoa(binary);
}

publishButton.addEventListener("click", async () => {
  const post = draft;
  const token = tokenField.value.trim();
  if (!post || !token) {
    postStatus.textContent = "Enter your GitHub publish token.";
    tokenField.focus();
    return;
  }
  publishButton.disabled = true;
  postForm.inert = true;
  tokenField.value = "";
  postStatus.textContent = "Publishing to GitHub…";
  const headers = {
    Authorization: "Bearer " + token,
    Accept: "application/vnd.github+json"
  };
  try {
    const current = await fetch(contentsUrl + "?ref=main", { headers, cache: "no-store" });
    if (!current.ok) throw new Error("GitHub could not open the posts file. Check the token and repository access.");
    const { sha, content, encoding } = await current.json();
    let json;
    if (encoding === "base64" && content) {
      json = new TextDecoder().decode(Uint8Array.from(atob(content), character => character.charCodeAt(0)));
    } else {
      const raw = await fetch(contentsUrl + "?ref=main", { headers: { ...headers, Accept: "application/vnd.github.raw+json" }, cache: "no-store" });
      if (!raw.ok) throw new Error("GitHub could not read the posts. Try again.");
      json = await raw.text();
    }
    const posts = JSON.parse(json);
    if (!posts.some(existing => existing.id === post.id)) {
      const response = await fetch(contentsUrl, {
        method: "PUT",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({
          branch: "main", sha, message: "Publish post: " + post.title,
          content: encodeFile(JSON.stringify([post, ...posts], null, 2) + "\n")
        })
      });
      if (response.status === 409 || response.status === 422) {
        throw new Error("GitHub rejected the update. Re-enter the token and retry. Your preview is still available.");
      }
      if (!response.ok) throw new Error("GitHub could not publish. Check that the token has Contents: Read and write.");
    }
    postForm.reset();
    publishPanel.hidden = true;
    draft = undefined;
    publishedLink.href = "./#post-" + post.id;
    publishedLink.hidden = false;
    postStatus.textContent = "Saved to GitHub. The post will appear after GitHub Pages deploys.";
  } catch (error) {
    postStatus.textContent = error.message;
  } finally {
    postForm.inert = false;
    publishButton.disabled = false;
  }
});
