"use strict";

(() => {
  const byId = id => document.getElementById(id);

  function revealSection(hash, scroll = false) {
    if (!hash || hash === "#") return;
    const target = byId(hash.slice(1));
    if (!target) return;
    if (target.id === "ccl-apprenticeship") target.hidden = false;
    const panel = target.closest("details");
    if (panel) panel.open = true;
    if (scroll) target.scrollIntoView();
  }

  document.addEventListener("click", event => {
    const link = event.target.closest('a[href^="#"]');
    if (link) revealSection(link.hash);
    if (event.target.closest("#saved")) revealSection("#jobs");
  }, true);
  window.addEventListener("hashchange", () => revealSection(location.hash, true));
  revealSection(location.hash, true);
  const categoryNav = document.querySelector(".category-grid");
  categoryNav.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (!link) return;
    savedOnly = false;
    resetFilters();
    query.value = link.dataset.keyword ?? "";
    if (link.dataset.sector) sector.value = link.dataset.sector;
    showSources();
  });

  const search = byId("site-search");
  const siteQuery = byId("site-query");
  const searchResults = byId("site-results");
  const pageLinks = [...document.querySelectorAll(
    ".home-trending a, .home-prep-grid a, #latest-jobs li a, #important-notices li a, #admit-cards li a, #exam-results li a, #form-help li a, #answer-keys li a, .desk-tools a, #resources article a"
  )].map(link => ({
    title: (link.querySelector("strong") ?? link).textContent.trim(),
    text: link.textContent + " " + (link.closest("section")?.querySelector("h2")?.textContent ?? ""),
    url: link.href
  }));
  const searchable = [...pageLinks, ...sources.map(([id, title, category, qualifications, description, url]) => ({
    title, text: [id, title, category, ...qualifications, description].join(" "),
    url: applicationRoutes[id][0] ?? url
  }))];
  search.addEventListener("submit", event => {
    event.preventDefault();
    const value = siteQuery.value.trim();
    const qualification = byId("home-qualification").value;
    const state = byId("home-state").value;
    const deadline = byId("home-deadline").value;
    const terms = value.toLowerCase().split(/\s+/).filter(Boolean);
    const cards = [...document.querySelectorAll(".home-post-card")].map(card => ({
      title: card.dataset.title, url: card.dataset.url, text: card.textContent,
      qualifications: card.dataset.qualifications.split("|"), state: card.dataset.state,
      days: deadlineDays(card.dataset.deadline)
    }));
    const collection = qualification || state || deadline ? cards : [...cards, ...searchable];
    const matches = [...new Map(collection.filter(item =>
      terms.every(term => item.text.toLowerCase().includes(term)) &&
      (!qualification || item.qualifications.includes(qualification)) &&
      (!state || item.state === state) &&
      (!deadline || (item.days !== null && item.days >= 0 && item.days <= Number(deadline)))
    ).map(item => [new URL(item.url, location.href).href, item])).values()];
    byId("site-search-list").replaceChildren(...matches.map(item => {
      const row = document.createElement("li");
      const link = document.createElement("a");
      link.href = item.url;
      link.textContent = item.title;
      row.append(link);
      return row;
    }));
    byId("site-search-status").textContent = matches.length
      ? matches.length + (matches.length === 1 ? " result" : " results")
      : "No matching results. Try a broader search or clear a filter.";
    searchResults.hidden = false;
    byId("site-results-title").focus();
  });

  byId("close-search").addEventListener("click", () => {
    searchResults.hidden = true;
    siteQuery.focus();
  });
  byId("site-search-list").addEventListener("click", event => {
    if (event.target.closest('a[href*="#"]')) searchResults.hidden = true;
  });

  const profileDialog = byId("profile-dialog");
  const profileName = byId("profile-name");
  const profileButton = byId("open-profile");
  const profileStatus = byId("profile-status");
  const profileKey = "aks-profile-name";
  let currentName = "";
  try {
    currentName = localStorage.getItem(profileKey) ?? "";
  } catch {
    // The profile can still be used in the current tab.
  }

  function updateProfileLabel() {
    profileButton.textContent = currentName ? "Profile ✓" : "My profile";
  }

  function storeProfile(name) {
    currentName = name;
    try {
      if (name) localStorage.setItem(profileKey, name);
      else localStorage.removeItem(profileKey);
      profileStatus.textContent = name ? "Profile saved in this browser." : "Display name cleared.";
    } catch {
      profileStatus.textContent = "Browser storage is unavailable. Changes apply to this tab.";
    }
    updateProfileLabel();
  }

  profileButton.addEventListener("click", () => {
    profileName.value = currentName;
    profileStatus.textContent = "";
    profileDialog.showModal();
    profileName.focus();
  });
  byId("profile-form").addEventListener("submit", event => {
    event.preventDefault();
    const name = profileName.value.trim();
    if (name) storeProfile(name);
  });
  byId("clear-profile").addEventListener("click", () => {
    profileName.value = "";
    storeProfile("");
  });
  updateProfileLabel();
})();
