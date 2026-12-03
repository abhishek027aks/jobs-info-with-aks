"use strict";

const istFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  dateStyle: "medium",
  timeStyle: "medium"
});

function updateClock() {
  const now = new Date();
  document.querySelectorAll("[data-ist]").forEach(clock => {
    clock.dateTime = now.toISOString();
    clock.textContent = istFormatter.format(now) + " IST";
  });
}

updateClock();
setInterval(updateClock, 1000);
