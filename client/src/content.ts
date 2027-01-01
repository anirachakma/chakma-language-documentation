// Documented content from Makson's Chakma notes
// (~/workspace/chakma-language/system/grammar.md and chakma-complete.md).
// Taught forms are the authority; online-research material is labeled as such.

export const PERSONS = [
  { chakma: "mui", script: "𑄟𑄪𑄄", english: "I" },
  { chakma: "tui", script: "𑄖𑄪𑄄", english: "you" },
  { chakma: "tae", script: "𑄖𑄧𑄆", english: "he / she" },
  { chakma: "ami", script: "𑄃𑄧𑄟𑄨", english: "we" },
  { chakma: "tumi", script: "𑄖𑄪𑄟𑄨", english: "you all" },
  { chakma: "tarai", script: "𑄖𑄧𑄢𑄭", english: "they" },
];

export interface VerbRow {
  verb: string;
  meaning: string;
  forms: string[];
}

export const PRESENT: VerbRow[] = [
  { verb: "ham gor", meaning: "work", forms: ["ham gorongor", "goror", "gorer", "gurir", "gorotte", "gorodon"] },
  { verb: "video bana", meaning: "make video", forms: ["bananggor", "banor", "banar", "baner", "banotte", "banodon"] },
  { verb: "ja", meaning: "go", forms: ["jangor", "jor", "jar", "jer", "jotte", "jadon"] },
  { verb: "ej", meaning: "come", forms: ["ejongor", "ejor", "ejer", "ejir", "ejotte", "ejodon"] },
  { verb: "baat ha", meaning: "eat rice", forms: ["hangor", "hor", "har", "her", "hotte", "hadon"] },
  { verb: "gum ja", meaning: "sleep", forms: ["gum jangor", "jor", "jar", "jer", "jotte", "jadon"] },
  { verb: "pora", meaning: "study", forms: ["porangor", "poror", "porar", "porer", "porotte", "porodon"] },
];

export const PAST: VerbRow[] = [
  { verb: "ham gor", meaning: "worked", forms: ["gocchongey", "gocchocche", "gocche", "gocche", "goccho", "gocchond"] },
  { verb: "video bana", meaning: "made video", forms: ["baneyong", "baneyocche", "baneye", "baneye", "baneyo", "baneyond"] },
  { verb: "ja", meaning: "went", forms: ["jeyong", "jeyoch", "jeye", "jeye", "jeyogoi", "jeyondoi"] },
  { verb: "ej", meaning: "came", forms: ["ecchong", "ecchocche", "ecche", "ecche", "eccho", "ecchond"] },
  { verb: "baat ha", meaning: "ate rice", forms: ["heyong", "heyocche", "heye", "heye", "heyo", "heyond"] },
  { verb: "gum ja", meaning: "slept", forms: ["gum jeyong", "jeyoch", "jeye", "jeye", "jeyogoi", "jeyondoi"] },
  { verb: "pora", meaning: "studied", forms: ["poreyong", "poreyocche", "poreye", "poreye", "poreyo", "poreyond"] },
];

export const FUTURE: VerbRow[] = [
  { verb: "ham gor", meaning: "will work", forms: ["gurim", "guribe", "guribo", "guribong", "guriba", "guribak"] },
  { verb: "ja", meaning: "will go", forms: ["jem", "jebe", "jebo", "jebong", "jeba", "jebak"] },
  { verb: "ej", meaning: "will come", forms: ["em", "ebe", "ebo", "ebong", "eba", "ebak"] },
  { verb: "baat ha", meaning: "will eat rice", forms: ["hem", "hebe", "hebo", "hebong", "heba", "hebak"] },
  { verb: "pora", meaning: "will study", forms: ["porem", "porebe", "porebo", "porebong", "poreba", "porebak"] },
];

export const GRAMMAR_PATTERNS = [
  {
    title: "Present — happening now",
    note: "ikku = now. Verb stem + ngor / r / ar-er / ir-er / otte / odon, changing with the person.",
    example: "mui ikku ham gorongor — I am working now",
  },
  {
    title: "Past",
    note: "Endings -yong/-ong, -yocche/-ocche, -ye/-e, -ye/-e, -yo/-o, -yond/-ond. Some verbs take the -chong/-cchong type (gocchongey = I worked).",
    example: "mui baat heyong — I ate rice",
  },
  {
    title: "Future",
    note: "Endings -m, -be, -bo, -bong, -ba, -bak across mui / tui / tae / ami / tumi / tarai.",
    example: "mui helle em — I will come tomorrow",
  },
  {
    title: "Negative future",
    note: "no + future form, with -dey added for tui / tae / tumi. Same pattern for all verbs.",
    example: "no gurim · no guribedey · no guribodey · no guribong · no guribadey · no guribak — will not work",
  },
  {
    title: "Question",
    note: "Question endings -dung, -de, -do, -dong, -da, -bak, each followed by nahi at the end of the sentence.",
    example: "guridung nahi · guride nahi · gurido nahi · guridong nahi · gurida nahi · guribak nahi — will (you/he/we…) work?",
  },
  {
    title: "Command",
    note: "Singular is the plain stem. Plural is tumi + -oa. Negative singular is no + -sh/-ch; negative plural is tumi no + -badey.",
    example: "ham gor (work!) · tumi ham goroa (you all work!) · ham no guris (do not work) · tumi ham no guribadey",
  },
  {
    title: "Word order",
    note: "Subject – Object – Verb. The verb always comes at the end. Adjectives come before the noun, postpositions after it.",
    example: "mui tore hospang — I love you (mui = I, tore = you, hospang = love)",
  },
];

export const COMMANDS: VerbRow[] = [
  { verb: "ham gor", meaning: "work", forms: ["ham gor", "tumi ham goroa", "ham no guris", "tumi ham no guribadey"] },
  { verb: "video bana", meaning: "make video", forms: ["video bana", "tumi video banoa", "video no banesh", "tumi no + …badey"] },
  { verb: "ja", meaning: "go", forms: ["ja", "tumi joa", "no jesh", "tumi no + …badey"] },
  { verb: "ej / ai", meaning: "come", forms: ["ej / ai", "tumi ejoa", "no ech", "tumi no + …badey"] },
  { verb: "baat ha", meaning: "eat rice", forms: ["baat ha", "tumi baat hoa", "baat no hesh", "tumi no + …badey"] },
  { verb: "gum ja", meaning: "sleep", forms: ["gum ja", "tumi gum joa", "gum no jesh", "tumi no + …badey"] },
  { verb: "pora", meaning: "study", forms: ["pora", "tumi poroa", "no poresh", "tumi no + …badey"] },
];

export const PRONOUNS = [
  { chakma: "mui", english: "I", tag: "Makson-taught" },
  { chakma: "muyo", english: "I too", tag: "Makson-taught" },
  { chakma: "tui", english: "you (singular, familiar)", tag: "Makson-taught" },
  { chakma: "tumi", english: "you all", tag: "Makson-taught" },
  { chakma: "tae", english: "he / she, that", tag: "Makson-taught" },
  { chakma: "ami", english: "we", tag: "Makson-taught" },
  { chakma: "dijone", english: "we both", tag: "Makson-taught" },
  { chakma: "tarai", english: "they", tag: "Makson-taught" },
  { chakma: "moa", english: "my", tag: "Makson-taught" },
  { chakma: "toa", english: "your", tag: "Makson-taught" },
  { chakma: "sibe", english: "this", tag: "Makson-taught" },
  { chakma: "sibeni", english: "these", tag: "Makson-taught" },
  { chakma: "idu", english: "here", tag: "online research" },
  { chakma: "sidu", english: "there", tag: "online research" },
];

export const QUESTION_WORDS = [
  { chakma: "he", english: "what", tag: "Makson-taught" },
  { chakma: "hiya", english: "why", tag: "Makson-taught" },
  { chakma: "hudu", english: "where", tag: "Makson-taught" },
  { chakma: "hokke", english: "when", tag: "Makson-taught" },
  { chakma: "hodok", english: "how many / how much", tag: "Makson-taught" },
  { chakma: "hottoman", english: "how much", tag: "Makson-taught" },
  { chakma: "kanna", english: "who", tag: "online research" },
  { chakma: "kejan / henjan", english: "how", tag: "online research" },
];

export const PARTICLES = [
  { chakma: "odey", english: "ok, yes — say odey, not haan", tag: "Makson-taught" },
  { chakma: "doa", english: "soft particle at the end, like the “na” in “I am going to sleep, na”", tag: "Makson-taught" },
  { chakma: "nahi", english: "question particle — added at the end only in a question; it is not the word for no", tag: "Makson-taught" },
  { chakma: "noi doa", english: "used for statement / confirmation instead of nahi", tag: "Makson-taught" },
  { chakma: "no", english: "no, do not", tag: "Makson-taught" },
  { chakma: "nadey / nade", english: "no", tag: "Makson-taught" },
  { chakma: "sedok", english: "also, too, so much", tag: "Makson-taught" },
  { chakma: "bari", english: "very, much", tag: "Makson-taught" },
  { chakma: "ikku", english: "now", tag: "Makson-taught" },
  { chakma: "jadi", english: "early", tag: "Makson-taught" },
  { chakma: "hindu", english: "but — use hindu, not par", tag: "Makson-taught" },
  { chakma: "loi", english: "with (bodaloi = with eggs, hilloi = with what)", tag: "Makson-taught" },
  { chakma: "bu", english: "particle that can be added — exact meaning still to confirm", tag: "to confirm" },
];

export const NUMBERS = [
  ["1", "ek"], ["2", "dui / doi"], ["3", "tin"], ["4", "cer"], ["5", "pac / pach"],
  ["6", "cha / saw"], ["7", "sat / saat"], ["8", "atto"], ["9", "na / naw"], ["10", "dac / doch"],
  ["11", "aegaro"], ["12", "baro"], ["13", "tero"], ["14", "cengdou"], ["15", "ara"],
  ["16", "phulo"], ["17", "attara"], ["18", "hadara"], ["19", "onoit"], ["20", "huri"],
  ["21", "eguic"], ["50", "poncac"], ["100", "ekcho"], ["1000", "ekhajar"],
] as const;

export const CONFIRM_LIST = [
  "moa / toa (Makson) vs mor / tor (online) — Makson's forms are used here.",
  "jem vs jedung — both heard for future of ja; exact use of each still to settle.",
  "The exact meaning of the bu particle.",
  "Numbers 22–49 and 51–99 — not found confirmed online; to learn from Makson, not guessed.",
  "duk — white, or sad, or both in different contexts?",
  "bari — very (Makson) vs homestead (online): different contexts.",
  "ehik = no (online) vs nade (Makson) — Makson's form stands.",
];

export const BACKGROUND = [
  {
    title: "The language",
    body: "Chakma — Changmha bhach in its own words — is an Eastern Indo-Aryan language, close to Assamese and Chittagonian but with its own separate identity. Speaking Bengali and speaking Chakma are not the same thing. Chakma speakers live in the Chittagong Hill Tracts of Bangladesh and in Arunachal Pradesh, Tripura, Mizoram, Assam, Meghalaya and West Bengal in India, and parts of Myanmar.",
  },
  {
    title: "People and faith",
    body: "Most Chakma people follow Theravada Buddhism, and villages have a kiyong / hiyong — a Buddhist temple-monastery. The biggest festival is Bizu, the Chakma new year around April 12–14, kept over three days: Ful Bizu (flower day), Mul Bizu (main day) and Gojjye Pojjye (rest day), with pazon ton, mixed vegetables, as the special food. Buddha Purnima, Kathin Civar Dan and Alpaloni are also kept.",
  },
  {
    title: "Script — Ojhopath",
    body: "Chakma has its own script, Ojhopath (also called Ajha path), from the Brahmic family. Every consonant carries its own vowel, and in Chakma that inherent vowel is a long “aa”. There are four independent vowels — a, i, u, e — and the rest are built with vowel signs. The vowel killer is called maayyaa, and the script has its own digits and punctuation, including the flower-like phulacihna. Today many people also write Chakma in Roman letters; this documentation uses Roman only, with English meanings.",
  },
  {
    title: "Sounds",
    body: "Vowels are a, e, i, o, u with open a/e/o-like sounds and nasal vowels. Consonants include aspirated kh, gh, ch, jh, th, dh, ph, bh. In some places s is heard like h or z/j, which is why spellings differ between sources — hospang / kochpang, hugur / kugur. Spellings vary by dialect and source, so the forms Makson taught are kept first here and online variants are labeled.",
  },
];
