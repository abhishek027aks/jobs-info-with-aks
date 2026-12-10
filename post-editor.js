"use strict";

const postForm = document.querySelector("#post-form");
const publishPanel = document.querySelector("#publish-panel");
const publishButton = document.querySelector("#publish-post");
const tokenField = document.querySelector("#publish-key");
const postStatus = document.querySelector("#post-status");
const publishedLink = document.querySelector("#published-link");
const contentsUrl = "https://api.github.com/repos/abhishek027aks/jobs-info-with-aks/contents/posts.json";
let draft;
let editingPost;
let restoredPoster = "";
const draftKey = "aks-post-editor-draft";
const manageList = document.querySelector("#manage-posts");
const editorTitle = document.querySelector("#editor-title");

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
    const poster = await readPoster(fields.get("poster")) || (fields.get("removePoster") ? "" : restoredPoster);
    const schedule = fields.get("schedule");
    const visibleFrom = schedule ? new Date(schedule + ":00+05:30").toISOString() : "";
    draft = {
      id: editingPost?.id || crypto.randomUUID(),
      title, organization, details, poster,
      category: fields.get("category"),
      deadline: fields.get("deadline"),
      notice: officialUrl(fields.get("notice")),
      noticeLabel: editingPost?.noticeLabel,
      apply: officialUrl(fields.get("apply")),
      publishedAt: editingPost?.publishedAt || new Date().toISOString(),
      sector: editingPost?.sector,
      age: editingPost?.age,
      pay: editingPost?.pay,
      verifiedAt: editingPost?.verifiedAt,
      state: editingPost?.state,
      qualification: editingPost?.qualification,
      qualifications: editingPost?.qualifications,
      vacancies: editingPost?.vacancies,
      initials: editingPost?.initials,
      walkIn: editingPost?.walkIn,
      officialSource: true,
      updatedAt: new Date().toISOString(),
      visibleFrom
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


function githubHeaders() {
  const token = tokenField.value.trim();
  if (!token) {
    tokenField.focus();
    throw new Error("Enter your GitHub publish token.");
  }
  return { Authorization: "Bearer " + token, Accept: "application/vnd.github+json" };
}

async function readPosts(headers) {
  const current = await fetch(contentsUrl + "?ref=main", { headers, cache: "no-store" });
  if (!current.ok) throw new Error("Could not load posts. Check the GitHub token and repository access.");
  const { sha, content, encoding } = await current.json();
  if (encoding === "base64" && content) {
    const json = new TextDecoder().decode(Uint8Array.from(atob(content), character => character.charCodeAt(0)));
    return { sha, posts: JSON.parse(json) };
  }
  const raw = await fetch(contentsUrl + "?ref=main", {
    headers: { ...headers, Accept: "application/vnd.github.raw+json" }, cache: "no-store"
  });
  if (!raw.ok) throw new Error("Could not read posts from GitHub.");
  return { sha, posts: await raw.json() };
}

async function writePosts(headers, sha, posts, message) {
  const response = await fetch(contentsUrl, {
    method: "PUT",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({
      branch: "main", sha, message,
      content: encodeFile(JSON.stringify(posts, null, 2) + "\n")
    })
  });
  if (response.status === 409 || response.status === 422) throw new Error("GitHub rejected the update. Reload posts and try again.");
  if (!response.ok) throw new Error("Could not save. Check the token's Contents permission.");
}

function notifyOwner(message) {
  postStatus.textContent = message;
  postStatus.scrollIntoView({ block: "nearest" });
}

let busy = false;
async function runGitHub(action) {
  if (busy) return;
  busy = true;
  manageList.inert = true;
  postForm.inert = true;
  publishButton.disabled = true;
  try {
    const headers = githubHeaders();
    notifyOwner("Working with GitHub…");
    await action(headers);
  } catch (error) {
    notifyOwner(error.message);
  } finally {
    busy = false;
    manageList.inert = false;
    postForm.inert = false;
    publishButton.disabled = false;
  }
}

function scheduleInput(iso) {
  if (!iso) return "";
  return new Date(Date.parse(iso) + 330 * 60000).toISOString().slice(0, 16);
}

function fillEditor(values = {}, basePost, poster = "") {
  postForm.reset();
  for (const name of ["title", "category", "organization", "deadline", "details", "notice", "apply", "schedule"]) {
    if (values[name] != null) postForm.elements[name].value = values[name];
  }
  postForm.elements.verified.checked = values.verified === true;
  editingPost = basePost;
  restoredPoster = poster;
  document.querySelector("#remove-poster-label").hidden = !poster;
  editorTitle.textContent = editingPost ? "Edit post" : "Add a post";
  publishPanel.hidden = true;
  publishedLink.hidden = true;
  draft = undefined;
}

function showManagedPosts(posts) {
  manageList.replaceChildren();
  if (!posts.length) {
    const empty = document.createElement("li");
    empty.textContent = "No dashboard posts yet.";
    manageList.append(empty);
  }
  for (const post of posts) {
    const row = document.createElement("li");
    const scheduled = Date.parse(post.visibleFrom) > Date.now();
    row.append(document.createTextNode(post.title + (scheduled ? " · Scheduled" : " · Published") + " "));
    const edit = document.createElement("button");
    edit.textContent = "Edit";
    edit.addEventListener("click", () => {
      fillEditor({ ...post, schedule: scheduleInput(post.visibleFrom) }, post, post.poster);
      editorTitle.scrollIntoView({ block: "start" });
    });
    const remove = document.createElement("button");
    remove.textContent = "Delete";
    remove.addEventListener("click", () => {
      if (!window.confirm("Delete this post from the website?\n\n" + post.title)) return;
      runGitHub(async headers => {
        const current = await readPosts(headers);
        const latest = current.posts.find(item => item.id === post.id);
        if (JSON.stringify(latest) !== JSON.stringify(post)) throw new Error("This post changed. Reload the list before deleting it.");
        const remaining = current.posts.filter(item => item.id !== post.id);
        await writePosts(headers, current.sha, remaining, "Delete post: " + post.title);
        if (editingPost?.id === post.id) fillEditor();
        showManagedPosts(remaining);
        notifyOwner("Post deleted in GitHub. The homepage updates after GitHub Pages deploys.");
      });
    });
    row.append(edit, remove);
    manageList.append(row);
  }
}

document.querySelector("#load-posts").addEventListener("click", () => runGitHub(async headers => {
  const { posts } = await readPosts(headers);
  showManagedPosts(posts);
  notifyOwner("Posts loaded.");
}));

document.querySelector("#new-post").addEventListener("click", () => {
  if (postForm.elements.title.value && !window.confirm("Clear the current editor? Save a draft first if needed.")) return;
  fillEditor();
});

document.querySelector("#save-draft").addEventListener("click", async () => {
  const saveButton = document.querySelector("#save-draft");
  saveButton.disabled = true;
  try {
    const fields = new FormData(postForm);
    const values = Object.fromEntries([...fields].filter(([, value]) => typeof value === "string"));
    values.verified = fields.has("verified");
    const poster = await readPoster(fields.get("poster")) || (fields.has("removePoster") ? "" : restoredPoster);
    localStorage.setItem(draftKey, JSON.stringify({ values, poster, editingPost }));
    notifyOwner("Draft saved in this browser.");
  } catch (error) {
    notifyOwner("Could not save draft. " + error.message);
  } finally {
    saveButton.disabled = false;
  }
});

document.querySelector("#restore-draft").addEventListener("click", () => {
  try {
    const stored = JSON.parse(localStorage.getItem(draftKey));
    if (!stored) return notifyOwner("No saved draft in this browser.");
    if (postForm.elements.title.value && !window.confirm("Replace the current editor with the saved draft?")) return;
    fillEditor(stored.values, stored.editingPost, stored.poster);
    notifyOwner("Draft restored.");
  } catch (error) {
    notifyOwner("Could not restore the draft. " + error.message);
  }
});

document.querySelector("#clear-draft").addEventListener("click", () => {
  if (!window.confirm("Delete the draft saved in this browser?")) return;
  try {
    localStorage.removeItem(draftKey);
    notifyOwner("Saved draft cleared.");
  } catch (error) {
    notifyOwner("Could not clear the saved draft. " + error.message);
  }
});

publishButton.addEventListener("click", () => {
  const post = draft;
  const basePost = editingPost;
  if (!post) return;
  runGitHub(async headers => {
    const current = await readPosts(headers);
    const latest = current.posts.find(item => item.id === post.id);
    const samePost = JSON.stringify(latest) === JSON.stringify(post);
    if (!samePost && JSON.stringify(latest) !== JSON.stringify(basePost)) {
      throw new Error("This post changed in GitHub. Reload it before editing again.");
    }
    const posts = latest
      ? current.posts.map(item => item.id === post.id ? post : item)
      : [post, ...current.posts];
    if (!samePost) await writePosts(headers, current.sha, posts, (basePost ? "Edit post: " : "Publish post: ") + post.title);
    fillEditor();
    showManagedPosts(posts);
    publishedLink.href = "./#post-" + post.id;
    publishedLink.hidden = Date.parse(post.visibleFrom) > Date.now();
    notifyOwner(publishedLink.hidden
      ? "Saved to GitHub. The post appears at the scheduled time after GitHub Pages deploys."
      : "Saved to GitHub. The homepage updates after GitHub Pages deploys.");
  });
});
