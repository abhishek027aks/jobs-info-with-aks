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

const speedButton = document.querySelector("[data-speed-test]");
const speedOutput = document.querySelector("[data-speed-output]");
const speedNumber = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

speedButton?.addEventListener("click", async () => {
  if (!navigator.onLine) {
    speedOutput.textContent = "Offline. Reconnect and try again.";
    return;
  }

  speedButton.disabled = true;
  speedOutput.textContent = "Measuring…";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const sample = new URL("dashboard-hero.png", location.href);
    sample.searchParams.set("speed", Date.now().toString());
    const started = performance.now();
    const response = await fetch(sample, { cache: "no-store", signal: controller.signal });
    if (!response.ok) throw new Error("Download unavailable");
    const sampleData = await response.arrayBuffer();
    const elapsedMs = performance.now() - started;
    const mbps = sampleData.byteLength * 8 / (elapsedMs * 1000);
    speedOutput.textContent = `≈ ${speedNumber.format(mbps)} Mbps download from this site`;
  } catch {
    speedOutput.textContent = "Speed check unavailable. Try again.";
  } finally {
    clearTimeout(timeout);
    speedButton.disabled = false;
  }
});
