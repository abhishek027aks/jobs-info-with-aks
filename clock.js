"use strict";

const istFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true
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
