"use strict";
(() => {
  const root = document.documentElement;
  const key = "aks-home-theme";
  function setTheme(dark) {
    root.dataset.theme = dark ? "dark" : "light";
    const button = document.querySelector("[data-theme-toggle]");
    if (button) {
      button.textContent = dark ? "Light mode" : "Dark mode";
      button.setAttribute("aria-pressed", String(dark));
    }
  }
  try { setTheme(localStorage.getItem(key) === "dark"); } catch { setTheme(false); }
  document.addEventListener("DOMContentLoaded", () => {
    let button = document.querySelector("[data-theme-toggle]");
    if (!button) {
      const host = document.querySelector(".site-status-row, .posts-header, body > header, main > header, main");
      if (!host) return;
      button = document.createElement("button");
      button.type = "button";
      button.className = "outline site-theme-toggle";
      button.setAttribute("data-theme-toggle", "");
      if (host.matches("main")) host.prepend(button);
      else host.append(button);
    }
    setTheme(root.dataset.theme === "dark");
    button.addEventListener("click", () => {
      const dark = root.dataset.theme !== "dark";
      setTheme(dark);
      try { localStorage.setItem(key, dark ? "dark" : "light"); } catch {}
    });
  });
  window.addEventListener("storage", event => {
    if (event.key === key) setTheme(event.newValue === "dark");
  });
})();
