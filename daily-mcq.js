"use strict";
const get = id => document.getElementById(id);
const subject = get("quiz-subject");
const requestedSubject = new URLSearchParams(location.search).get("subject");
if ([...subject.options].some(option => option.value === requestedSubject)) {
  subject.value = requestedSubject;
}
const mode = get("quiz-mode");
const heading = get("quiz-question");
const next = get("quiz-next");
const previous = get("quiz-previous");
const reveal = get("quiz-reveal");
const dateFormat = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata" });
let day = dateFormat.format();
let questions, answers, position, startedAt;
let practiceDays = [];
try { practiceDays = JSON.parse(localStorage.getItem("aks-quiz-days")) || []; } catch {}

function key() {
  return "aks-quiz-v2:" + day + ":" + subject.value + (mode.value === "10" ? ":quick" : "");
}

function save() {
  try {
    localStorage.setItem(key(), JSON.stringify({ answers, position, startedAt }));
  } catch {
    // Continue with in-memory progress.
  }
}

function render(focus = false) {
  const item = questions[position];
  const choice = answers[position];
  const correct = Object.entries(answers).filter(([i,a]) => a === questions[i]?.answer).length;
  get("quiz-progress").textContent = "Question " + (position + 1) + " of " + questions.length + " · " + day + " IST";
  get("quiz-score").textContent = Object.keys(answers).length + " of " + questions.length + " reviewed · " + correct + " correct";
  heading.textContent = item.statement;
  get("quiz-question-hi").textContent = item.hindi;
  get("quiz-meter").max = questions.length;
  get("quiz-meter").value = Object.keys(answers).length;
  get("quiz-options").replaceChildren(...item.options.map(option => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "ABCD"[item.options.indexOf(option)] + ". " + option;
    button.disabled = choice !== undefined;
    if (button.disabled && option === item.answer) button.className = "correct";
    if (button.disabled && option === choice && option !== item.answer) button.className = "incorrect";
    button.addEventListener("click", () => answer(option));
    return button;
  }));
  get("quiz-solution").textContent = choice === undefined ? "" :
    (choice === item.answer ? "Correct. " : "") + "Answer: " + item.answer + ". " + item.solution;
  get("quiz-explanation").hidden = choice === undefined;
  get("quiz-solution-hi").textContent = choice === undefined ? "" :
    (choice === item.answer ? "सही। " : "") + "उत्तर: " + item.answer + "। " + item.solutionHindi;
  previous.disabled = position === 0;
  next.disabled = position === questions.length - 1;
  reveal.disabled = choice !== undefined;
  if (focus) heading.focus();
}

function answer(value) {
  answers[position] = value;
  if (value !== null && !practiceDays.includes(day)) {
    practiceDays = [day, ...practiceDays].slice(0, 400);
    try { localStorage.setItem("aks-quiz-days", JSON.stringify(practiceDays)); } catch {}
  }
  updateSession();
  save();
  render();
  if (next.disabled) heading.focus();
  else next.focus();
}

function start() {
  questions = makeDailyQuestions(subject.value, day).slice(0, Number(mode.value));
  startedAt = Date.now();
  answers = {};
  position = 0;
  try {
    const saved = JSON.parse(localStorage.getItem(key()));
    if (saved && Number.isInteger(saved.position) && questions[saved.position]) {
      answers = saved.answers || {};
      position = saved.position;
      if (Number.isFinite(saved.startedAt)) startedAt = saved.startedAt;
    }
  } catch {
    // Start fresh when browser storage is unavailable.
  }
  render();
  updateSession();
}

function updateSession() {
  let count = 0;
  let stamp = Date.parse(day);
  const dated = offset => new Date(offset).toISOString().slice(0,10);
  if (!practiceDays.includes(day)) stamp -= 86400000;
  while (practiceDays.includes(dated(stamp))) {
    count++;
    stamp -= 86400000;
  }
  const seconds = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));
  const time = Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2,"0");
  get("quiz-session").textContent = "Streak: " + count + " day(s)" + (mode.value === "10" ? " · Elapsed " + time : "");
}

function move(amount) {
  position += amount;
  save();
  render(true);
}
previous.addEventListener("click", () => move(-1));
next.addEventListener("click", () => move(1));
reveal.addEventListener("click", () => answer(null));
subject.addEventListener("change", start);
mode.addEventListener("change", start);
setInterval(() => {
  updateSession();
  const current = dateFormat.format();
  if (current !== day) {
    day = current;
    start();
  }
}, 1000);
start();
