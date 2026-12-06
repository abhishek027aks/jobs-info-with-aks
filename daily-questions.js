"use strict";

const computerFacts = [
  ["CPU", "executes program instructions"],
  ["RAM", "holds active data and loses it when power is removed"],
  ["SSD", "stores data persistently using flash memory"],
  ["ALU", "performs arithmetic and logical operations"],
  ["Operating system", "manages hardware and provides services to applications"],
  ["DNS", "resolves domain names to records such as IP addresses"],
  ["DHCP", "automatically supplies IP configuration to network clients"],
  ["HTTPS", "protects HTTP traffic using TLS"],
  ["Firewall", "filters network traffic according to rules"],
  ["Router", "forwards packets between IP networks"],
  ["Switch", "typically forwards Ethernet frames using MAC addresses"],
  ["Compiler", "translates source code to another representation before execution"],
  ["Cache", "keeps copies of frequently accessed data for faster access"],
  ["Backup", "provides a separate copy for recovery after data loss"],
  ["Spreadsheet", "organizes data in cells and supports formulas"],
  ["Primary key", "uniquely identifies a row in a relational table"],
  ["Foreign key", "references a key in another or the same table"],
  ["SELECT", "retrieves rows using SQL"],
  ["Binary search", "repeatedly halves a sorted search range"],
  ["FIFO queue", "removes items in the order they arrived"],
  ["Stack", "removes the most recently added item first"],
  ["Hash function", "maps input to a digest of fixed length in common cryptographic uses"],
  ["Accessibility alt text", "provides a text alternative for informative images"],
  ["Version control", "records changes to files over time"],
  ["URL", "identifies a resource and how to locate it"],
  ["PDF", "preserves document layout when displayed across devices"],
  ["CSV", "stores tabular records as delimiter-separated text"],
  ["Unicode", "assigns code points to characters from many writing systems"],
  ["MFA", "uses more than one type of evidence to verify identity"],
  ["Recycle Bin", "temporarily holds many locally deleted files for possible restoration"]
];

const grammarItems = [
  ["She ___ to school every day.", "goes", "go", "going", "gone", "Use goes with third-person singular she in the simple present."],
  ["They ___ ready yesterday.", "were", "was", "are", "is", "The plural subject they takes were in the past."],
  ["I have ___ my work.", "finished", "finish", "finishing", "finishes", "Have takes a past participle in the present perfect."],
  ["He is ___ honest person.", "an", "a", "these", "some", "Honest begins with a vowel sound because the h is silent."],
  ["She is ___ university student.", "a", "an", "some", "these", "University begins with the consonant sound /y/."],
  ["Neither of these roads ___ open today.", "is", "are", "were", "have", "Neither is treated as singular in this formal sentence."],
  ["You ___ wear a seat belt. It is required.", "must", "might", "could", "would", "Must expresses an obligation."],
  ["He speaks English ___.", "fluently", "fluent", "fluency", "more fluency", "An adverb modifies the verb speaks."],
  ["This book is ___ than that one.", "better", "best", "good", "well", "Better is the comparative form of good."],
  ["The ball was ___ by Ravi.", "thrown", "threw", "throw", "throwing", "Passive voice uses was plus the past participle."],
  ["She has worked here ___ 2020.", "since", "for", "during", "until", "Since introduces a starting point in time."],
  ["She has worked here ___ three years.", "for", "since", "at", "into", "For introduces a duration."],
  ["There ___ two books on the desk.", "are", "is", "was", "has", "Use are with the plural noun books."],
  ["My brother and I ___ playing chess now.", "are", "is", "am", "was", "Two subjects joined by and take are here."],
  ["I ___ seen this film before.", "have", "has", "was", "am", "Use have with I to form the present perfect."],
  ["What is the plural of child?", "children", "childs", "childes", "childrens", "Children is the irregular plural of child."],
  ["What is the past tense of write?", "wrote", "written", "writing", "writed", "Wrote is the simple past. Written is the past participle."],
  ["I would like some ___ about the exam.", "information", "informations", "inform", "informing", "Information is normally uncountable in English."],
  ["How ___ water do you need?", "much", "many", "few", "several", "Use much with the uncountable noun water."],
  ["How ___ students are here?", "many", "much", "little", "less", "Use many with countable plural nouns."],
  ["He arrived ___ Monday.", "on", "in", "at", "by the", "Use on before a day of the week."],
  ["The exam starts ___ 9 am.", "at", "on", "in", "into", "Use at before an exact clock time."],
  ["She was born ___ July.", "in", "on", "at", "onto", "Use in before a month."],
  ["The teacher asked ___ to sit down.", "us", "we", "our", "ours", "Use the object pronoun us after asked."],
  ["This pen belongs to her. It is ___.", "hers", "her", "she", "herself", "Hers is the possessive pronoun used on its own."],
  ["They completed the task by ___.", "themselves", "their", "themselfs", "theirselves", "Themselves is the standard reflexive pronoun for they."],
  ["The ___ books were on the shelf. (owned by one student)", "student’s", "students’", "students", "students’s", "Use apostrophe plus s for singular possession."],
  ["I stayed home ___ I was ill.", "because", "although", "unless", "despite", "Because introduces the reason."],
  ["___ it was raining, we went outside.", "Although", "Because of", "Despite of", "During", "Although can introduce a full clause expressing concession."],
  ["If you heat ice above its melting point, it ___.", "melts", "melting", "melt", "will melting", "A general fact takes the simple present in a zero conditional."],
  ["I enjoy ___ books.", "reading", "read", "reads", "to reading", "Enjoy takes an -ing form when followed by a verb."],
  ["She decided ___ early.", "to leave", "leaving", "leave", "left", "Decide is followed by a to-infinitive here."],
  ["Please ___ the door before leaving.", "close", "closes", "closed", "closing", "Use the base verb for an imperative."],
  ["The dog wagged ___ tail.", "its", "it’s", "their", "it", "Its shows possession. It’s means it is or it has."],
  ["___ going to the library. (They are)", "They’re", "Their", "There", "Theirs", "They’re is the contraction of they are."],
  ["Which word means the opposite of scarce?", "abundant", "rare", "limited", "insufficient", "Abundant means plentiful, the opposite of scarce."],
  ["Which word is closest in meaning to rapid?", "fast", "calm", "late", "slow", "Rapid and fast both describe speed."],
  ["One of my friends ___ a pilot.", "is", "are", "were", "have", "One is the subject and takes a singular verb."],
  ["Each student ___ a notebook.", "has", "have", "were", "having", "Each student is singular."],
  ["The news ___ surprising.", "is", "are", "were", "have", "News takes a singular verb."],
  ["The scissors ___ on the table.", "are", "is", "has", "was", "Scissors is plural in this construction."],
  ["I look forward to ___ you.", "meeting", "meet", "met", "meets", "To is a preposition in look forward to, so use the -ing form."],
  ["We need to leave ___ the bus arrives. (earlier than)", "before", "after", "unless", "because", "Before marks the earlier action."],
  ["She sings more ___ than I do.", "clearly", "clear", "clearness", "clearer", "Use the adverb clearly after more to describe how she sings."],
  ["The manager, along with her assistants, ___ present.", "was", "were", "have", "are", "The subject is the singular manager. The added phrase does not change agreement."],
  ["The person ___ called you is my aunt.", "who", "which", "where", "when", "Who refers to a person and serves as the subject of called."],
  ["That is the house ___ I grew up.", "where", "who", "whose", "when", "Where refers to the place in which someone grew up."],
  ["This is the student ___ bag was lost.", "whose", "who", "which", "when", "Whose introduces a clause showing possession."],
  ["The train had left ___ we arrived. (by that moment)", "by the time", "until", "so that", "even though", "By the time identifies the point before which the train had already left."],
  ["He ___ his keys and cannot open the door.", "has lost", "have lost", "losing", "was lose", "Has lost shows a completed event with a present consequence."],
  ["Would you mind ___ the window?", "opening", "open", "opened", "to open", "Mind is followed by an -ing form."],
  ["I am interested ___ learning French.", "in", "on", "to", "for", "Interested in is the standard preposition pattern."],
  ["She is good ___ mathematics.", "at", "on", "in to", "from", "Good at describes skill in a subject or activity."],
  ["There are ___ cars today than yesterday.", "fewer", "less", "least", "little", "Use fewer for a countable plural noun."],
  ["His answer was different ___ mine.", "from", "of", "for", "at", "Different from is standard in this sentence."],
  ["They have lived here ___ a decade.", "for", "since", "on", "at", "A decade is a period of time and takes for."],
  ["We ___ dinner when the phone rang.", "were eating", "eating", "are eating", "has eaten", "The past continuous gives the background action."],
  ["No sooner had we arrived ___ it started raining.", "than", "then", "when", "so", "The standard pair is no sooner … than."],
  ["She gave me ___ advice.", "some", "an", "many", "these", "Advice is uncountable, so some fits."],
  ["He asked whether I ___ ready. (reported speech in the past)", "was", "were", "be", "being", "Use was with I in this past reported question."]
];

function shuffle(items, random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function question(statement, answer, alternatives, solution) {
  return { statement, answer, alternatives, solution };
}

function numeric(statement, answer, solution) {
  return question(statement, answer, [answer + 1, answer + 2, answer + 4], solution);
}

const formulas = {
  reasoning: [
    (a, b) => numeric(`Complete the series: ${a}, ${a+b}, ${a+2*b}, ${a+3*b}, ?`, a+4*b, `Add ${b} at each step.`),
    (a, b) => numeric(`Find the next term: ${a}, ${2*a}, ${4*a}, ${8*a}, ?`, 16*a, `Multiply each term by 2. The next term is ${8*a} × 2.`),
    (a, b) => numeric(`Asha is at rank ${a} from the left and rank ${b} from the right. How many people are in the row?`, a+b-1, `Add the two ranks and subtract 1 because Asha is counted twice.`),
    (a, b) => numeric(`Walk ${a+b} m east, then ${b} m west. How far east of the start are you?`, a, `Opposite directions subtract: ${a+b} − ${b} = ${a} m.`),
    (a, b) => numeric(`Start with ${a}. After each term, add successive multiples of ${b}: first ${b}, then ${2*b}, then ${3*b}. What is the fourth term?`, a+6*b, `Add ${b}, ${2*b} and ${3*b} to ${a}.`),
    (a, b) => numeric(`The code for a number is twice that number plus ${b}. What number is coded as ${2*a+b}?`, a, `Subtract ${b}, then divide by 2 to undo the code.`)
  ],
  quant: [
    (a, b) => numeric(`What is ${5*b}% of ${20*a}?`, a*b, `Multiply ${20*a} by ${5*b}/100.`),
    (a, b) => numeric(`Find the mean of ${a}, ${a+b} and ${a+2*b}.`, a+b, `The values are equally spaced, so the mean is the middle value.`),
    (a, b) => numeric(`A vehicle covers ${a*b} km in ${b} hours. What is its average speed in km/h?`, a, `Divide distance by time: ${a*b} ÷ ${b}.`),
    (a, b) => numeric(`A shop buys an item for ₹${100*a} and sells it for ₹${100*a+a*b}. Find the profit percentage.`, b, `Profit is ₹${a*b}. Divide by cost ₹${100*a}, then multiply by 100.`),
    (a, b) => numeric(`Find the simple interest in rupees on ₹${100*a} at ${b}% per year for 2 years.`, 2*a*b, `Use principal × rate × time ÷ 100.`),
    (a, b) => numeric(`Two quantities are in the ratio ${a}:${b} and total ${3*(a+b)}. Find the first quantity.`, 3*a, `The total contains ${a+b} parts. One part is 3, so take ${a} parts.`)
  ],
  computer: [
    (a, b) => numeric(`Convert binary ${(a*b).toString(2)} to decimal.`, a*b, `Add the powers of 2 corresponding to 1 bits. The sum is ${a*b}.`),
    (a, b) => numeric(`How many bytes are in ${8*a*b} bits?`, a*b, `One byte is 8 bits. Divide ${8*a*b} by 8.`),
    (a, b) => numeric(`Cell A1 contains ${a} and B1 contains ${b}. What does =SUM(A1:B1) return?`, a+b, `SUM adds the two cells: ${a} + ${b}.`)
  ],
  electrical: [
    (a, b) => numeric(`A ${b} Ω resistor carries ${a} A. Find the voltage in volts.`, a*b, `Ohm’s law gives V = IR = ${a} × ${b}.`),
    (a, b) => numeric(`A ${a*b} V supply drives ${a} A through a resistor. Find resistance in ohms.`, b, `Rearrange V = IR to R = V/I.`),
    (a, b) => numeric(`Find the total resistance of ${a} Ω and ${b} Ω resistors in series.`, a+b, `Series resistances add directly.`),
    (a, b) => numeric(`Two identical ${2*a} Ω resistors are in parallel. Find their equivalent resistance in ohms.`, a, `Two equal parallel resistors have half the resistance of either resistor.`),
    (a, b) => numeric(`A DC load takes ${a} A at ${b} V. Find its power in watts.`, a*b, `DC power equals voltage × current.`),
    (a, b) => numeric(`An ideal transformer has ${100*a} primary turns and ${100*a*b} secondary turns. The primary is ${a} V AC. Find the secondary voltage.`, a*b, `The turns ratio is ${b}. Multiply the primary voltage by that ratio.`),
    (a, b) => numeric(`A constant ${a} kW load runs for ${b} h. Find the energy in kWh.`, a*b, `Energy equals power × time.`),
    (a, b) => numeric(`A capacitor stores ${a*b} μC at ${b} V. Find its capacitance in μF.`, a, `Use C = Q/V. Dividing μC by V gives μF.`)
  ]
};

function makeDailyQuestions(subject, day) {
  let seed = Number(day.replaceAll("-", "")) ^ [...subject].reduce((sum, letter) => sum * 31 + letter.charCodeAt(0), 0);
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) | 0;
    return (seed >>> 0) / 4294967296;
  };
  let pool = [];
  if (subject === "english") {
    pool = grammarItems.map(([statement, answer, a, b, c, solution]) => question(statement, answer, [a,b,c], solution));
  } else {
    const patterns = formulas[subject];
    if (subject === "computer") {
      pool = computerFacts.map(([answer, definition]) => question(
        `Which term describes something that ${definition}?`, answer,
        shuffle(computerFacts.filter(([term]) => term !== answer), random).slice(0, 3).map(([term]) => term),
        `${answer} ${definition}.`
      ));
    }
    const seen = new Set(pool.map(item => item.statement));
    while (pool.length < 50) {
      const pattern = patterns[Math.floor(random() * patterns.length)];
      const item = pattern(2 + Math.floor(random() * 38), 2 + Math.floor(random() * 17));
      if (seen.has(item.statement)) continue;
      seen.add(item.statement);
      pool.push(item);
    }
  }
  return shuffle(pool, random).slice(0, 50).map(item => ({
    ...item, options: shuffle([item.answer, ...item.alternatives], random)
  }));
}
