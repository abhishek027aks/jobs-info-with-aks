"use strict";

const homeMenu = document.querySelector("#home-menu");
const homeNav = document.querySelector("#home-nav");
function toggleHomeMenu(open) {
  homeMenu.setAttribute("aria-expanded", String(open));
  homeNav.classList.toggle("home-menu-open", open);
}
homeMenu.addEventListener("click", () => toggleHomeMenu(homeMenu.getAttribute("aria-expanded") !== "true"));
homeNav.addEventListener("click", event => {
  if (event.target.closest("a,button")) toggleHomeMenu(false);
});

const themeButton = document.querySelector("#home-theme");
function setHomeTheme(dark) {
  document.body.classList.toggle("home-dark", dark);
  themeButton.setAttribute("aria-pressed", String(dark));
  themeButton.textContent = dark ? "Light mode" : "Dark mode";
}
try {
  setHomeTheme(localStorage.getItem("aks-home-theme") === "dark");
} catch {
  setHomeTheme(false);
}
themeButton.addEventListener("click", () => {
  const dark = !document.body.classList.contains("home-dark");
  setHomeTheme(dark);
  try { localStorage.setItem("aks-home-theme", dark ? "dark" : "light"); } catch {}
});

function showClosingForms() {
  const strip = document.querySelector("#home-deadlines");
  const closing = [...document.querySelectorAll(".home-post-card")]
    .map(card => ({ ...card.dataset, days: deadlineDays(card.dataset.deadline) }))
    .filter(entry => entry.days !== null && entry.days >= 0 && entry.days <= 7)
    .sort((a,b) => a.days - b.days).slice(0, 3);
  strip.hidden = !closing.length;
  strip.querySelector("ul").replaceChildren(...closing.map(entry => {
    const row = document.createElement("li");
    const link = document.createElement("a");
    link.href = entry.url;
    const time = entry.days === 0 ? "Closes today" : entry.days === 1 ? "1 day left" : entry.days + " days left";
    link.textContent = time + " · " + entry.title;
    row.append(link);
    return row;
  }));
}
document.addEventListener("home-posts-updated", showClosingForms);
showClosingForms();

const alertsButton = document.querySelector("#home-alerts");
const alertsStatus = document.querySelector("#home-alert-status");
let alertTimer;
let knownPostIds;
let alertBusy = false;
let alertsEnabled = false;

function updateAlertsButton(enabled) {
  alertsEnabled = enabled;
  alertsButton.textContent = enabled ? "Turn off browser alerts" : "Enable browser alerts";
  alertsStatus.textContent = enabled
    ? "Alerts enabled. Keep this page open to check for new posts."
    : "Browser alerts check for new posts while this page is open.";
}

async function checkPostAlerts() {
  if (alertBusy || Notification.permission !== "granted") return;
  alertBusy = true;
  try {
    const response = await fetch("posts.json", { cache: "no-cache" });
    if (!response.ok) throw new Error("Posts unavailable");
    const posts = (await response.json()).filter(post => !(Date.parse(post.visibleFrom) > Date.now()));
    if (!alertsEnabled) return;
    if (knownPostIds) {
      const fresh = posts.filter(post => !knownPostIds.has(post.id));
      if (fresh.length) {
        const notice = new Notification("Jobs Info With AKS", { body: fresh.length === 1 ? fresh[0].title : fresh.length + " new posts" });
        notice.onclick = () => { window.focus(); location.hash = "post-" + fresh[0].id; location.reload(); };
      }
    }
    knownPostIds = new Set(posts.map(post => post.id));
  } catch {
    alertsStatus.textContent = "Browser alerts could not check for posts. You can still browse the latest updates here.";
  } finally {
    alertBusy = false;
  }
}

if (!("Notification" in window)) {
  alertsButton.hidden = true;
  alertsStatus.textContent = "Browser alerts are unavailable on this device.";
} else {
  alertsButton.addEventListener("click", async () => {
    if (alertsEnabled) {
      clearInterval(alertTimer);
      knownPostIds = undefined;
      updateAlertsButton(false);
      return;
    }
    try {
      if (await Notification.requestPermission() !== "granted") {
        alertsStatus.textContent = "Notification permission is unavailable. Check your browser settings.";
        return;
      }
      // Some mobile browsers expose the API but require push infrastructure.
      const confirmation = new Notification("Jobs Info With AKS", { body: "Browser alerts enabled while this page is open." });
      setTimeout(() => confirmation.close(), 4000);
      updateAlertsButton(true);
      checkPostAlerts();
      alertTimer = setInterval(checkPostAlerts, 300000);
    } catch {
      alertsStatus.textContent = "This browser cannot send alerts from this page.";
    }
  });
}
