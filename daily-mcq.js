"use strict";
const get = id => document.getElementById(id);
const subject = get("quiz-subject");
const requestedSubject = new URLSearchParams(location.search).get("subject");
if ([...subject.options].some(option => option.value === requestedSubject)) {
  subject.value = requestedSubject;
}
const heading = get("quiz-question");
const next = get("quiz-next");
const previous = get("quiz-previous");
const reveal = get("quiz-reveal");
const dateFormat = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata" });
let day = dateFormat.format();
let questions, answers, position;

function key() {
  return "aks-quiz-v2:" + day + ":" + subject.value;
}

function save() {
  try {
    localStorage.setItem(key(), JSON.stringify({ answers, position }));
  } catch {
    // Continue with in-memory progress.
  }
}

function render(focus = false) {
  const item = questions[position];
  const choice = answers[position];
  const correct = Object.entries(answers).filter(([i,a]) => a === questions[i]?.answer).length;
  get("quiz-progress").textContent = "Question " + (position + 1) + " of 50 · " + day + " IST";
  get("quiz-score").textContent = Object.keys(answers).length + " of 50 reviewed · " + correct + " correct";
  heading.textContent = item.statement;
  get("quiz-question-hi").textContent = item.hindi;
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
  save();
  render();
  if (next.disabled) heading.focus();
  else next.focus();
}

function start() {
  questions = makeDailyQuestions(subject.value, day);
  answers = {};
  position = 0;
  try {
    const saved = JSON.parse(localStorage.getItem(key()));
    if (saved && Number.isInteger(saved.position) && questions[saved.position]) {
      answers = saved.answers || {};
      position = saved.position;
    }
  } catch {
    // Start fresh when browser storage is unavailable.
  }
  render();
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
setInterval(() => {
  const current = dateFormat.format();
  if (current !== day) {
    day = current;
    start();
  }
}, 1000);
start();
