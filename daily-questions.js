"use strict";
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

const grammarHindi = [
  "वह रोज स्कूल जाती है। • सामान्य वर्तमान काल में she के साथ go का रूप goes होता है।",
  "वे कल तैयार थे। • भूतकाल में बहुवचन they के साथ were आता है।",
  "मैंने अपना काम पूरा कर लिया है। • Present perfect में have के बाद क्रिया का तीसरा रूप finished आता है।",
  "वह एक ईमानदार व्यक्ति है। • Honest का h मौन है। शुरुआत स्वर की ध्वनि से होती है, इसलिए an लगेगा।",
  "वह विश्वविद्यालय की छात्रा है। • University की शुरुआत ‘य’ की ध्वनि से होती है, इसलिए a लगेगा।",
  "इन दोनों सड़कों में से कोई भी आज खुली नहीं है। • औपचारिक अंग्रेज़ी में neither को यहाँ एकवचन मानते हैं, इसलिए is आता है।",
  "सीट बेल्ट पहनना अनिवार्य है। • Must किसी बाध्यता को व्यक्त करता है।",
  "वह धाराप्रवाह अंग्रेज़ी बोलता है। • बोलने का तरीका बताने के लिए क्रिया speaks के साथ adverb fluently आएगा।",
  "यह किताब उस किताब से बेहतर है। • दो चीज़ों की तुलना में good का comparative रूप better है।",
  "गेंद रवि द्वारा फेंकी गई। • Passive voice में was के बाद throw का past participle thrown आता है।",
  "वह 2020 से यहाँ काम कर रही है। • Since किसी निश्चित शुरुआती समय के लिए आता है।",
  "वह तीन साल से यहाँ काम कर रही है। • For समय की अवधि बताता है।",
  "मेज पर दो किताबें हैं। • Books बहुवचन है, इसलिए there are आएगा।",
  "मेरा भाई और मैं अभी शतरंज खेल रहे हैं। • And से जुड़े दोनों कर्ता मिलकर बहुवचन हैं, इसलिए are आएगा।",
  "मैं यह फिल्म पहले देख चुका हूँ। • Present perfect में I के साथ have आता है।",
  "Child का बहुवचन क्या है? • Children अनियमित बहुवचन है। इसमें सामान्य -s नहीं जुड़ता।",
  "Write का सरल भूतकाल क्या है? • Wrote सरल भूतकाल है। Written तीसरा रूप है।",
  "मुझे परीक्षा के बारे में कुछ जानकारी चाहिए। • Information अगणनीय संज्ञा है, इसलिए सामान्य प्रयोग में informations नहीं लिखते।",
  "आपको कितना पानी चाहिए? • Water अगणनीय है, इसलिए much का प्रयोग करें।",
  "यहाँ कितने छात्र हैं? • Students गिनी जा सकने वाली बहुवचन संज्ञा है, इसलिए many आएगा।",
  "वह सोमवार को पहुँचा। • सप्ताह के दिन से पहले on आता है।",
  "परीक्षा सुबह नौ बजे शुरू होती है। • निश्चित समय से पहले at आता है।",
  "उसका जन्म जुलाई में हुआ था। • किसी महीने से पहले in आता है।",
  "शिक्षक ने हमें बैठने के लिए कहा। • Asked का कर्म होने के कारण we की जगह us लिखते हैं।",
  "यह कलम उसकी है। • संज्ञा दोहराए बिना स्वामित्व बताने के लिए hers आता है।",
  "उन्होंने स्वयं काम पूरा किया। • They का reflexive pronoun themselves है।",
  "एक छात्र की किताबें शेल्फ़ पर थीं। • एकवचन में स्वामित्व दिखाने के लिए student के बाद apostrophe और s जोड़ें।",
  "बीमार होने के कारण मैं घर पर रहा। • Because कारण बताने वाला पूरा उपवाक्य जोड़ता है।",
  "बारिश के बावजूद हम बाहर गए। • Although विरोध दिखाने वाले पूरे उपवाक्य को जोड़ता है।",
  "बर्फ को गलनांक से ऊपर गर्म करने पर वह पिघलती है। • सार्वभौमिक तथ्य में दोनों clauses में simple present आता है।",
  "मुझे किताबें पढ़ना पसंद है। • Enjoy के बाद क्रिया का -ing रूप reading आता है।",
  "उसने जल्दी जाने का फैसला किया। • Decide के बाद यहाँ to और क्रिया का मूल रूप आता है।",
  "जाने से पहले कृपया दरवाज़ा बंद करें। • आदेश या अनुरोध में क्रिया का मूल रूप close आता है।",
  "कुत्ते ने अपनी पूँछ हिलाई। • Its स्वामित्व बताता है। It’s का अर्थ it is या it has है।",
  "वे पुस्तकालय जा रहे हैं। • They’re, they are का संक्षिप्त रूप है।",
  "Scarce का विलोम क्या है? • Scarce का अर्थ कम उपलब्ध और abundant का अर्थ भरपूर है।",
  "Rapid के सबसे करीब कौन-सा शब्द है? • Rapid का अर्थ तेज़ है, इसलिए fast सही है।",
  "मेरे दोस्तों में से एक पायलट है। • मुख्य कर्ता one है, इसलिए is आता है।",
  "हर छात्र के पास एक नोटबुक है। • Each student एकवचन है, इसलिए has आता है।",
  "यह खबर आश्चर्यजनक है। • News का अंत s से होता है, फिर भी इसे एकवचन मानते हैं।",
  "कैंची मेज पर है। • अंग्रेज़ी में scissors को यहाँ बहुवचन मानते हैं, इसलिए are आएगा।",
  "मैं आपसे मिलने की प्रतीक्षा कर रहा हूँ। • Look forward to में to preposition है, इसलिए meeting आता है।",
  "बस आने से पहले हमें निकलना है। • Before पहले होने वाली क्रिया का समय बताता है।",
  "वह मुझसे अधिक स्पष्ट गाती है। • Sings का तरीका बताने के लिए more के बाद adverb clearly आएगा।",
  "प्रबंधक अपने सहायकों के साथ उपस्थित थी। • मुख्य कर्ता manager है। Along with से उसके वचन में बदलाव नहीं होता।",
  "जिस व्यक्ति ने आपको फ़ोन किया, वह मेरी चाची है। • व्यक्ति को दर्शाने और called का कर्ता बनने के लिए who आएगा।",
  "यह वही घर है जहाँ मैं बड़ा हुआ। • स्थान बताने वाले relative clause में where आता है।",
  "यह वही छात्र है जिसका बैग खो गया। • Whose स्वामित्व बताता है।",
  "हमारे पहुँचने तक ट्रेन जा चुकी थी। • By the time वह समय बताता है जिसके पहले ट्रेन जा चुकी थी।",
  "उसने चाबियाँ खो दी हैं और दरवाज़ा नहीं खोल सकता। • Has lost बीती घटना का वर्तमान परिणाम बताता है।",
  "क्या आप खिड़की खोल देंगे? • Would you mind के बाद opening जैसा -ing रूप आता है।",
  "मुझे फ़्रेंच सीखने में रुचि है। • Interested के बाद standard preposition in आता है।",
  "वह गणित में अच्छी है। • किसी कौशल के लिए good at का प्रयोग करें।",
  "आज कल की तुलना में कम गाड़ियाँ हैं। • Cars गिनी जा सकती हैं, इसलिए fewer आएगा।",
  "उसका उत्तर मेरे उत्तर से अलग था। • यहाँ standard phrase different from है।",
  "वे दस साल से यहाँ रह रहे हैं। • A decade एक अवधि है, इसलिए for आएगा।",
  "फ़ोन बजने पर हम खाना खा रहे थे। • Were eating उस समय पहले से चल रही क्रिया बताता है।",
  "हमारे पहुँचते ही बारिश शुरू हो गई। • इस structure में no sooner के साथ than आता है।",
  "उसने मुझे कुछ सलाह दी। • Advice अगणनीय है, इसलिए some सही है।",
  "उसने पूछा कि क्या मैं तैयार था। • भूतकाल की reported speech में एकवचन I के साथ was आता है।"
];

function shuffle(items, random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function numeric(statement, hindi, answer, distractors, solution, solutionHindi) {
  const alternatives = [...new Set(distractors)].filter(value => value !== answer);
  for (const offset of [1, -1, 2]) {
    if (alternatives.length >= 3) break;
    if (!alternatives.includes(answer + offset)) alternatives.push(answer + offset);
  }
  return { statement, hindi, answer, alternatives: alternatives.slice(0, 3), solution, solutionHindi };
}

const formulas = {
  reasoning: [
    (a,b) => {
      const d = n => a + b*n + n*n;
      return numeric(`Find the next term: ${[0,1,2,3,4].map(d).join(", ")}, ?`,
        `अगला पद ज्ञात करें: ${[0,1,2,3,4].map(d).join(", ")}, ?`,
        d(5), [d(4)+b+7,d(4)+b+8,d(4)+b+11],
        `The successive differences are ${b+1}, ${b+3}, ${b+5}, ${b+7}. Each difference rises by 2. Add the next difference, ${b+9}, to ${d(4)}.`,
        `क्रमिक अंतर ${b+1}, ${b+3}, ${b+5}, ${b+7} हैं। हर बार अंतर 2 बढ़ता है। ${d(4)} में अगला अंतर ${b+9} जोड़ें।`);
    },
    (a,b) => numeric(`In a row, Meera is ${a+2} from the left. Ravi is ${b} places to her right and ${a} from the right end. How many people are in the row?`,
      `कतार में मीरा बाएँ से ${a+2}वें स्थान पर है। रवि उससे ${b} स्थान दाईं ओर और दाएँ छोर से ${a}वें स्थान पर है। कुल कितने लोग हैं?`,
      2*a+b+1, [2*a+b+2,2*a+b,2*a+1], `Ravi is ${a+b+2} from the left. Add his two ranks and subtract 1 to count him once.`, `रवि बाएँ से ${a+b+2}वें स्थान पर है। उसके दोनों स्थान जोड़कर 1 घटाएँ, क्योंकि उसे दो बार गिना गया है।`),
    (a,b) => numeric(`A person walks ${a+3*b} m north, ${4*b} m east, then ${a} m south. What is the straight-line distance from the start?`,
      `एक व्यक्ति ${a+3*b} मीटर उत्तर, ${4*b} मीटर पूर्व, फिर ${a} मीटर दक्षिण जाता है। शुरुआती बिंदु से सीधी दूरी कितनी है?`,
      5*b, [3*b,4*b,7*b], `The net legs are ${3*b} m north and ${4*b} m east. By Pythagoras, distance = √(${3*b}² + ${4*b}²) = ${5*b} m.`, `कुल विस्थापन उत्तर में ${3*b} मीटर और पूर्व में ${4*b} मीटर है। पाइथागोरस से दूरी √(${3*b}² + ${4*b}²) = ${5*b} मीटर है।`)
  ],
  quant: [
    (a,b) => {
      const base = 100*a, marked = base + 10*a*b, price = marked*0.9;
      return numeric(`An item costing ₹${base} is marked ${10*b}% above cost and sold at a 10% discount. Find the selling price in rupees.`,
        `₹${base} की वस्तु का अंकित मूल्य लागत से ${10*b}% अधिक है। 10% छूट पर विक्रय मूल्य रुपये में ज्ञात करें।`,
        Math.round(price), [marked, base, marked-base],
        `Marked price = ₹${base} × (1 + ${10*b}/100) = ₹${marked}. Pay 90% of the marked price, giving ₹${Math.round(price)}.`,
        `अंकित मूल्य = ₹${base} × (1 + ${10*b}/100) = ₹${marked}। 10% छूट के बाद इसका 90% देना होगा, यानी ₹${Math.round(price)}।`);
    },
    (a,b) => numeric(`The average of ${b} values is ${a+20}. If the value ${a+20+b} is replaced by ${a+20+3*b}, what is the new average?`,
      `${b} संख्याओं का औसत ${a+20} है। ${a+20+b} की जगह ${a+20+3*b} रखने पर नया औसत क्या होगा?`,
      a+22,[a+20,a+20+2*b,a+23], `The sum increases by ${2*b}. Divide this increase by ${b}: the average rises by 2.`, `कुल योग ${2*b} बढ़ता है। इसे ${b} संख्याओं में बाँटने पर औसत 2 बढ़ता है।`),
    (a,b) => numeric(`A can finish a job in ${6*b} days and B in ${3*b} days. If they work together, how many days will the job take?`,
      `A कार्य को ${6*b} दिनों में और B उसे ${3*b} दिनों में पूरा करता है। दोनों साथ काम करें तो कितने दिन लगेंगे?`,
      2*b,[b,3*b,9*b], `Take total work as ${6*b} units. A does 1 unit per day and B does 2. Together they do 3 units per day, so divide ${6*b} by 3.`, `कुल कार्य ${6*b} इकाई मानें। A रोज 1 और B रोज 2 इकाई करता है। साथ में 3 इकाई प्रतिदिन, इसलिए ${6*b} ÷ 3 दिन।`)
  ],
  computer: [
    (a,b) => {
      const n=a*64+b, hex=n.toString(16).toUpperCase();
      return numeric(`Convert hexadecimal ${hex} to decimal.`, `हेक्साडेसिमल ${hex} को दशमलव में बदलें।`,
        n,[n-16,n+16,n+256],
        `In base 16, the place values from the right are 1, 16 and 256. Multiply each digit by its place value and add: ${[...hex].reverse().map((d,i)=>parseInt(d,16)+" × "+16**i).join(" + ")} = ${n}.`,
        `आधार 16 में दाएँ से स्थान-मूल्य 1, 16 और 256 हैं। प्रत्येक अंक को उसके स्थान-मूल्य से गुणा करके जोड़ें: ${[...hex].reverse().map((d,i)=>parseInt(d,16)+" × "+16**i).join(" + ")} = ${n}।`);
    },
    (a,b) => {
      const w=32*a, h=16*b;
      return numeric(`An uncompressed image is ${w} × ${h} pixels with 8 bits per pixel. Ignoring headers and padding, how many bytes are required?`,
        `एक असंपीड़ित चित्र ${w} × ${h} पिक्सेल का है और हर पिक्सेल 8 बिट का है। हेडर और पैडिंग छोड़कर कितने बाइट चाहिए?`,
        w*h,[w*h*8,w*h/8,w+h], `8 bits make 1 byte, so each pixel uses 1 byte. Multiply width by height: ${w} × ${h} = ${w*h} bytes.`, `8 बिट = 1 बाइट। हर पिक्सेल के लिए 1 बाइट चाहिए, इसलिए चौड़ाई × ऊँचाई = ${w} × ${h} = ${w*h} बाइट।`);
    },
    (a,b) => {
      const host = 2 + (a+b)%6;
      return numeric(`How many usable host addresses are available in an IPv4 / ${32-host} subnet, excluding network and broadcast addresses?`,
        `IPv4 / ${32-host} सबनेट में नेटवर्क और ब्रॉडकास्ट पते हटाने पर कितने उपयोग योग्य होस्ट पते बचते हैं?`,
        2**host-2,[2**host,2**host-1,2**(host+1)-2],
        `IPv4 has 32 bits. This prefix leaves ${host} host bits, giving 2^${host} addresses. Subtract 2 for network and broadcast.`,
        `IPv4 पते में 32 बिट होते हैं। यहाँ होस्ट के लिए ${host} बिट बचे, यानी 2^${host} पते। नेटवर्क और ब्रॉडकास्ट के लिए 2 घटाएँ।`);
    }
  ],
  electrical: [
    (a,b) => numeric(`A ${a*b} Ω resistor is in series with two ${2*b} Ω resistors connected in parallel. Find total resistance in ohms.`,
      `${a*b} Ω प्रतिरोध के साथ ${2*b} Ω के दो समानांतर प्रतिरोध श्रेणी क्रम में जुड़े हैं। कुल प्रतिरोध ओम में ज्ञात करें।`,
      a*b+b,[a*b+2*b,a*b+4*b,b], `The equal parallel resistors combine to ${2*b} ÷ 2 = ${b} Ω. Add the series resistance ${a*b} Ω.`, `दो समान प्रतिरोधों का समानांतर तुल्य मान ${2*b} ÷ 2 = ${b} Ω है। इसमें श्रेणी प्रतिरोध ${a*b} Ω जोड़ें।`),
    (a,b) => numeric(`A single-phase load takes ${a} A at ${10*b} V rms and power factor 0.8. Find the real power in watts.`,
      `एकल-फेज लोड ${10*b} V rms पर ${a} A लेता है। शक्ति गुणांक 0.8 है। वास्तविक शक्ति वाट में ज्ञात करें।`,
      8*a*b,[10*a*b,6*a*b,12*a*b], `Apparent power is VI = ${10*a*b} VA. Real power is VI × power factor = ${10*a*b} × 0.8 = ${8*a*b} W.`, `आभासी शक्ति VI = ${10*a*b} VA है। वास्तविक शक्ति = VI × शक्ति गुणांक = ${10*a*b} × 0.8 = ${8*a*b} W।`),
    (a,b) => numeric(`An ideal transformer has ${100*a} primary turns and ${100*a*b} secondary turns. If the secondary current is ${a} A, find the primary current in amperes.`,
      `एक आदर्श ट्रांसफॉर्मर की प्राथमिक कुंडली में ${100*a} और द्वितीयक में ${100*a*b} फेरे हैं। द्वितीयक धारा ${a} A है। प्राथमिक धारा एम्पियर में ज्ञात करें।`,
      a*b,[a,a*b+b,a*b+a], `The secondary-to-primary turns ratio is ${b}:1. An ideal transformer conserves power, so I₁/I₂ = N₂/N₁ = ${b}. Therefore I₁ = ${a*b} A.`, `द्वितीयक और प्राथमिक फेरों का अनुपात ${b}:1 है। आदर्श ट्रांसफॉर्मर में शक्ति समान होती है, इसलिए I₁/I₂ = N₂/N₁ = ${b}। अतः I₁ = ${a*b} A।`)
  ]
};

formulas.computer.push(
  (a,b) => numeric(`A packet contains ${a*b} bytes of payload and a ${a} byte header. What percentage of its total size is payload, to the nearest whole percent?`,
    `एक पैकेट में ${a*b} बाइट डेटा और ${a} बाइट हेडर है। पूरे पैकेट में डेटा का प्रतिशत निकटतम पूर्णांक में ज्ञात करें।`,
    Math.round(100*b/(b+1)), [Math.floor(100/b),Math.round(100/(b+1)),100],
    `Total size is ${a*(b+1)} bytes. Divide the payload ${a*b} by the total and multiply by 100. Round the result to the nearest whole percent.`,
    `कुल आकार ${a*(b+1)} बाइट है। डेटा ${a*b} को कुल आकार से भाग देकर 100 से गुणा करें। परिणाम को निकटतम पूर्णांक तक गोल करें।`),
  (a,b) => numeric(`A spreadsheet contains ${a} in A1, ${a+b} in A2 and ${a+2*b} in A3. What does =AVERAGE(A1:A3)+MAX(A1:A3) return?`,
    `स्प्रेडशीट की A1 सेल में ${a}, A2 में ${a+b} और A3 में ${a+2*b} है। =AVERAGE(A1:A3)+MAX(A1:A3) का परिणाम क्या होगा?`,
    2*a+3*b,[a+b,a+2*b,3*a+3*b],
    `AVERAGE returns ${a+b}, the middle of the three equally spaced values. MAX returns ${a+2*b}. Add the two results.`,
    `AVERAGE का उत्तर ${a+b} है, क्योंकि तीनों मान समान अंतर पर हैं। MAX सबसे बड़ा मान ${a+2*b} देता है। दोनों परिणाम जोड़ें।`),
  (a,b) => numeric(`A file is split into blocks of ${b*256} bytes. A file of ${a*b*256+1} bytes is saved. How many blocks does it occupy including the last partial block?`,
    `फ़ाइल ${b*256} बाइट के ब्लॉक में बाँटी जाती है। ${a*b*256+1} बाइट की फ़ाइल के लिए अंतिम अधूरा ब्लॉक मिलाकर कितने ब्लॉक लगेंगे?`,
    a+1,[a,a+2,a*b],
    `The first ${a*b*256} bytes fill ${a} blocks exactly. One byte is left over, so allocate one more block.`,
    `पहले ${a*b*256} बाइट से ${a} ब्लॉक पूरे भरते हैं। एक बाइट बचता है, इसलिए एक अतिरिक्त ब्लॉक चाहिए।`)
);
function makeDailyQuestions(subject, day) {
  let seed = Number(day.replaceAll("-", "")) ^ [...subject].reduce((sum, letter) => sum * 31 + letter.charCodeAt(0), 0);
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) | 0;
    return (seed >>> 0) / 4294967296;
  };
  const pool = [];
  if (subject === "english") {
    grammarItems.forEach(([statement, answer, a, b, c, solution], index) => {
      const [hindi, solutionHindi] = grammarHindi[index].split(" • ");
      pool.push({statement, hindi, answer, alternatives: [a,b,c], solution, solutionHindi});
    });
  } else {
    const patterns = formulas[subject];
    const seen = new Set();
    while (pool.length < 50) {
      const pattern = patterns[pool.length % patterns.length];
      const item = pattern(2 + Math.floor(random() * 38), 2 + Math.floor(random() * 17));
      if (seen.has(item.statement)) {
        // A short-range pattern may already have used every variant today.
        const substitute = patterns[0](2 + Math.floor(random() * 38), 2 + Math.floor(random() * 17));
        if (seen.has(substitute.statement)) continue;
        seen.add(substitute.statement);
        pool.push(substitute);
      } else {
        seen.add(item.statement);
        pool.push(item);
      }
    }
  }
  return shuffle(pool, random).slice(0, 50).map(item => ({
    ...item, options: shuffle([item.answer, ...item.alternatives], random)
  }));
}
