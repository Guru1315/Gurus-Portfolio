// What the chat bubble knows about Guru, and how it picks an answer.
//
// Projects come straight from rooms.ts, so adding or removing one there updates the chatbot too. Everything else is
// written below from the timeline (content.ts) and the résumé (docs/resume): keep it in step when those change.
//
// A question that clearly matches a topic gets that topic's ready answer at once. Anything else goes to Qwen
// (see src/app/api/ask/route.ts) with the closest topics as its only facts.

import { site } from "../content";
import { ROOMS } from "../rooms";
import { CERTS } from "../certs/list";
import { content, near, words } from "./words";

export type Action = { label: string; door?: number; href?: string; go?: "about"; contact?: true };
export type Topic = {
  id: string;
  /** Words that point at this topic. Several words in one string all count on their own. */
  keys: string;
  /** A way of asking that always means this topic, whatever the words score. */
  asks?: RegExp;
  /** The ready answer. */
  say: string;
  /** A shorter version for Qwen, when the ready answer is long. */
  fact?: string;
  actions?: Action[];
};

const HIRE: Action = { label: "Hire me", contact: true };
const STORY: Action = { label: "Read his story", go: "about" };
const DOORS = ROOMS.map((r, i): Action => ({ label: `See ${r.title}`, door: i, href: `/${r.slug}` }));
const list = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);
const titles = (slug: string) => list(ROOMS.find((r) => r.slug === slug)!.projects.map((p) => p.title));

const SKILLS: Record<string, string[]> = {
  "AI and LLMs": ["Agentic AI", "RAG", "LLMs", "LLMOps", "Fine-tuning", "LangChain", "LangGraph", "Claude Agent SDK", "OpenAI Agents SDK", "MCP", "Gemini", "Ollama", "n8n", "Flowise", "PyTorch", "FastAPI"],
  "machine learning": ["scikit-learn", "XGBoost", "Keras", "pandas", "NumPy"],
  engineering: ["Python", "JavaScript", "TypeScript", "C++", "Rust", "HTML", "SQL", "React", "Next.js", "Node.js", "Three.js", "Git", "GitHub", "Docker", "Kubernetes", "Supabase", "PostgreSQL", "pgvector", "Qdrant", "MongoDB", "Hugging Face"],
  design: ["Figma", "Framer", "Blender", "Higgsfield"],
  office: ["Excel"],
};

const WRITTEN: Topic[] = [
  {
    id: "hello",
    keys: "hello hi hey hii namaste vanakkam greetings",
    say: `Hi! I'm the assistant on ${site.firstName}'s portfolio. Ask me about his projects, skills, experience or how to work with him.`,
  },
  {
    id: "thanks",
    keys: "thanks thank cool great nice awesome bye goodbye",
    say: "Happy to help! If you'd like to work with Guru, the Hire me form takes about a minute.",
    actions: [HIRE],
  },
  {
    id: "bot",
    keys: "bot chatbot assistant human robot real qwen yourself",
    asks: /\b(are|r) (you|u) (an? )?(ai|bot|chatbot|real|human|robot|person|guru|qwen|chatgpt)\b|\bwho are you\b|\bwhat are you\b/i,
    say: "I'm a small chatbot, not Guru himself. Common questions get answers written from his site and résumé. For anything else I ask Qwen, an AI model that runs on Guru's own laptop, when it's switched on.",
  },
  {
    id: "who",
    keys: "who guru charan introduce introduction summary overview himself background bio person developer",
    say: "Guru Charan is a web, AI and ML developer and UI/UX designer from Tamil Nadu, India. He's studying for a B.Tech in Artificial Intelligence, and he builds AI apps, machine-learning models and 3D websites from the first idea to a finished, working product.",
    fact: "Guru Charan is a web, AI and ML developer and UI/UX and graphic designer from Tamil Nadu, India, studying for a B.Tech in AI. He builds products end to end.",
    actions: [STORY, DOORS[1]],
  },
  {
    id: "hire",
    keys: "hire hiring freelance recruit work with project start build need client contract quote collaborate engage startup business shop team",
    say: "Yes, Guru is open to internships, remote and worldwide: websites, apps, interfaces and visual content. Press Hire me and answer four quick questions. He replies within one business day.",
    fact: "Guru is open to internships (websites, apps, interfaces, visual content), remote and worldwide. People reach him with the Hire me button and he replies within one business day.",
    actions: [HIRE],
  },
  {
    id: "available",
    keys: "available availability open free now job internship opportunity fulltime parttime remote relocate opening position looking seeking searching join",
    say: "Guru is open to internships now, remote-first and worldwide. He's also a full-time B.Tech student until 2028, so tell him the role and hours you have in mind through Hire me.",
    actions: [HIRE],
  },
  {
    id: "contact",
    keys: "contact email mail reach message touch connect address gmail",
    say: `The quickest way is the Hire me form. You can also email ${site.email} or find him on LinkedIn.`,
    actions: [HIRE, { label: "Email", href: `mailto:${site.email}` }, { label: "LinkedIn", href: "/go/linkedin" }],
  },
  {
    id: "phone",
    keys: "phone mobile number call whatsapp telephone",
    say: "Guru doesn't share his phone number here. Leave yours in the Hire me form and he can call you about your project.",
    actions: [HIRE],
  },
  {
    id: "price",
    keys: "price pricing cost rate charge fee budget salary expensive cheap pay payment ctc",
    asks: /\bhow much (does|do|would|will|is|for)\b/i,
    say: "Guru doesn't list prices or salary expectations here, because they depend on the work. Tell him what you need through Hire me and he'll get back to you with details.",
    fact: "Guru does not list prices or salary expectations on the site. They depend on the work, so ask through the Hire me button.",
    actions: [HIRE],
  },
  {
    id: "skills",
    keys: "skill skills stack technology technologies tech tool tools language languages framework frameworks programming know expertise strength strengths good at",
    say: `Guru's main skills:\n• AI: ${SKILLS["AI and LLMs"].join(", ")}\n• Machine learning: ${SKILLS["machine learning"].join(", ")}\n• Engineering: Python, JavaScript, TypeScript, C++, Rust, SQL, React, Next.js, Node.js, Three.js, Docker, Kubernetes and more\n• Design: Figma and Framer`,
    fact: `Guru's skills. AI: ${SKILLS["AI and LLMs"].join(", ")}. ML: ${SKILLS["machine learning"].join(", ")}. Engineering: Python, JavaScript, TypeScript, C++, Rust, SQL, React, Next.js, Node.js, Three.js, Docker. Design: Figma, Framer.`,
    actions: [{ label: "Résumé", href: "/Guru-Charan-Resume.pdf" }],
  },
  {
    id: "education",
    keys: "education study studying student college university degree btech school saveetha simats graduate graduation year qualification academic course major cgpa gpa marks",
    say: "Guru is studying for a B.Tech in Artificial Intelligence at Saveetha University (SIMATS), Chennai, from 2024 to 2028 (expected). Before that he finished Higher Secondary in Bio-Maths at Shepherds Matric Hr Sec School, Tirupattur, in 2024.",
    fact: "Education: B.Tech in Artificial Intelligence at Saveetha University (SIMATS), Chennai, 2024 to 2028 (expected). Higher Secondary in Bio-Maths, Shepherds Matric Hr Sec School, Tirupattur, 2022 to 2024. Grades are not listed.",
    actions: [STORY],
  },
  {
    id: "experience",
    keys: "experience worked career history company companies past previous employment professional internships intern roles jobs",
    asks: /^(?!.*\b(look|looking|want|open|seek|seeking|offer)\b).*\b(where|what|which|how many)\b.*\bintern/i,
    say: "Guru's experience so far:\n• AI intern, Incode Vision (Sep to Oct 2026)\n• Web developer, Saveetha School of Engineering (Jan to Jun 2026)\n• Web development intern, Rinex (Jan to Mar 2026)\n• UI/UX designer, Quicko (Sep to Dec 2025)\nHe has also been a member of Google Developers Group On Campus since November 2026.",
    fact: "Experience: AI intern at Incode Vision (Sep to Oct 2026), web developer at Saveetha School of Engineering (Jan to Jun 2026), web development intern at Rinex (Jan to Mar 2026), UI/UX designer at Quicko (Sep to Dec 2025), member of Google Developers Group On Campus since Nov 2026.",
    actions: [STORY, { label: "Résumé", href: "/Guru-Charan-Resume.pdf" }],
  },
  {
    id: "incode",
    keys: "incode vision intern internship artificial intelligence",
    say: "Guru was an Artificial Intelligence intern at Incode Vision (online) from September to October 2026. He built Gemini-powered chatbots in Python, using prompt engineering and model integration on real-world problems.",
    actions: [STORY],
  },
  {
    id: "rinex",
    keys: "rinex web development intern internship",
    say: "Guru completed Rinex's two-month web development internship program, from 5 January to 4 March 2026. The certificate is on his Certificates page.",
    actions: [{ label: "See his certificates", href: "/certifications" }, STORY],
  },
  {
    id: "quicko",
    keys: "quicko uiux designer figma framer nocode fintech finance financial",
    say: "Guru was a UI/UX designer at Quicko, Chennai, from September to December 2025. He designed web interfaces in Figma, and built interactive financial tools and no-code pages in Framer.",
    actions: [STORY],
  },
  {
    id: "saveetha-web",
    keys: "saveetha engineering web developer events hackathon symposium",
    say: "From January to June 2026 Guru was a web developer at Saveetha School of Engineering, Chennai. He built and launched React and Next.js sites for college events, hackathons and symposiums, working as a team on GitHub.",
    actions: [STORY],
  },
  {
    id: "gdg",
    keys: "google developers group gdg campus community club member",
    say: "Guru has been a member of Google Developers Group On Campus at SIMATS since November 2026. He takes part in hands-on workshops on Google technologies and meets other developers there.",
    actions: [STORY],
  },
  {
    id: "location",
    keys: "where location live lives based city country india chennai tirupattur tamil nadu from timezone hometown",
    say: "Guru is based in Tamil Nadu, India: he studies in Chennai and went to school in Tirupattur. He works remotely with people anywhere in the world.",
  },
  {
    id: "cricket",
    keys: "cricket hobby hobbies sport sports interest interests fun batsman play plays outside",
    say: "Cricket! Guru has played as a batsman since 2012, in Tirupattur and Chennai. He says it taught him focus, patience and making decisions under pressure.",
    actions: [STORY],
  },
  {
    id: "resume",
    keys: "resume cv curriculum vitae download pdf",
    say: "You can open Guru's one-page résumé here.",
    actions: [{ label: "Open résumé", href: "/Guru-Charan-Resume.pdf" }],
  },
  {
    id: "links",
    keys: "github linkedin instagram insta social profile code repository repo source",
    say: "You can find Guru on GitHub, where his code is, and on LinkedIn and Instagram.",
    actions: [
      { label: "GitHub", href: "/go/github" },
      { label: "LinkedIn", href: "/go/linkedin" },
      { label: "Instagram", href: "https://www.instagram.com/_.guru._xx" },
    ],
  },
  {
    id: "projects",
    keys: "project projects portfolio work works made built created best top favourite show example examples",
    say: "Guru's work sits behind five doors: websites, AI projects, machine learning, UI/UX and graphic design. Good places to start are DocuMind AI (chat with your own documents), Matchday Arena (a 3D stadium where you pick your seat) and Income Prediction (0.92 ROC-AUC).",
    fact: "Guru's work covers websites, AI projects, machine learning, UI/UX and graphic design. Highlights: DocuMind AI, Voice Support Agent, Develop Team, Matchday Arena, Écorce Parfums and Income Prediction.",
    actions: [DOORS[1], DOORS[0], DOORS[2]],
  },
  {
    id: "web",
    keys: "web website websites site sites frontend landing page pages development 3d ecommerce",
    say: `Guru builds websites from layout and motion to launch. In the Web Development room: ${titles("web-developer")}. All of them are live.`,
    actions: [DOORS[0]],
  },
  {
    id: "ai",
    keys: "ai artificial intelligence app apps agent agents agentic llm genai generative rag vector database embedding retrieval",
    say: `Guru's AI projects: ${titles("app-developer")}. They cover document chat, voice, and teams of AI agents.`,
    fact: "Guru has built RAG apps, chatbots and AI agents: DocuMind AI (RAG with Gemini and the pgvector vector database), Voice Support Agent (search in the Qdrant vector database, OpenAI Agents SDK), Develop Team (multi-agent, Flowise and n8n), MindLab AI, Campus Foodie Bot (Gemini), AI Fraud Investigation.",
    actions: [DOORS[1]],
  },
  {
    id: "ml",
    keys: "ml machine learning model models algorithm algorithms data dataset science prediction regression classification",
    say: "Guru has built 11 machine-learning projects, one algorithm at a time, each on a real dataset. They run from linear regression to neural networks, and several algorithms are written from scratch. Income Prediction reached a ROC-AUC of 0.92 on data it had never seen.",
    fact: `Guru built 11 machine-learning projects, one algorithm each, on real datasets, several from scratch: ${titles("ml-developer")}.`,
    actions: [DOORS[2]],
  },
  {
    id: "uiux",
    keys: "ui ux uiux interface interfaces design designs designer product user",
    say: `Guru designs interfaces in Figma and builds them too. In the UI/UX room: ${titles("ui-ux-designer")}, all live.`,
    actions: [DOORS[3]],
  },
  {
    id: "graphic",
    keys: "graphic graphics poster posters logo logos brand branding carousel campaign design designer",
    say: "Guru's graphic design covers brand campaigns, Instagram posts and carousels, event posters and logos, for brands such as Aranya Living, Kaelum Springs, Saanvi Atelier and Cortexa AI.",
    actions: [DOORS[4]],
  },
  {
    id: "certificates",
    keys: "certificate certificates certification certifications certified credential credentials badge badges course courses coursera academy openlearn skillcourse nasa wadhwani freeacademy achievement achievements verify proof",
    asks: /\bcertif(y|ied|icates?|ications?)\b/i,
    say: `Guru has ${CERTS.length} certificates, including:\n${CERTS.slice(0, 9).map((c) => `• ${c.title}, ${c.by} (${c.date})`).join("\n")}\nThe rest are on his Certificates page.`,
    fact: `Guru's certificates: ${list(CERTS.map((c) => `${c.title} from ${c.by}`))}.`,
    actions: [{ label: "See his certificates", href: "/certifications" }],
  },
  {
    id: "this-site",
    keys: "sound sounds dark mode lamp cord speaker theme",
    asks: /\b(this|your) (web ?site|site|portfolio)\b/i,
    say: "This portfolio is built with Next.js, React and TypeScript, with a Supabase database behind the Hire me form. Pull the lamp cord for dark mode, use the speaker button for sound effects, and click a door to walk into a room.",
  },
];

// one topic per project, and one per brand on the graphic design lines
const ALIASES: Record<string, string> = {
  "Lay's Crunch Lab": "chips crisps snack",
  Movade: "travel",
  "Écorce Parfums": "perfume parfum fragrance",
  "Matchday Arena": "stadium seat football match ticket",
  "Campus Foodie Bot": "food",
  "Develop Team": "software multiagent",
  "AI Fraud Investigation": "fraud surelock childcare",
  "DocuMind AI": "documind document documents",
  "Voice Support Agent": "voice speech spoken documentation",
  "Insurance Cost Predictor": "insurance linear",
  "Titanic Survival": "titanic logistic",
  "Breast Cancer Diagnosis": "cancer tumour tumor knn nearest neighbours",
  "Diabetes Prediction": "diabetes tree",
  "Customer Churn": "churn telecom forest",
  "Handwritten Digit Recognition": "digits digit handwriting bayes",
  "Wine Quality": "wine svm vector",
  "Income Prediction": "income census boosting",
  "Mall Customer Segments": "mall segmentation kmeans clustering",
  "Wine Cultivar Map": "pca cultivar grape",
  "Credit Card Default": "credit card default neural network",
  Thar: "car offroader roxx",
  Velox: "supercar motorbike bike",
  Avatar: "pandora film movie",
};
// words in a project's name that are too general to point at it on their own
const LOOSE = new Set(["ai", "app", "bot", "agent", "team", "campus", "customer", "prediction", "map", "quality", "support", "cost", "default", "lab", "develop", "survival", "&"]);
const firstSentence = (s: string) => s.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? s;
const slugOf = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-");
const nameKeys = (s: string) => s.split(/\s+/).filter((w) => !LOOSE.has(w.toLowerCase())).join(" ");

// everyday words that say little about which topic is meant
const FAINT = new Set("guru charan project work site page good where show build person now start id detail info expectation full thing do doing help new best use portfolio developer".split(" "));

const PROJECTS: Topic[] = ROOMS.flatMap((room, i) => [
  ...room.projects.map((p): Topic => ({
    id: `p-${slugOf(p.title)}`,
    keys: `${nameKeys(p.title)} ${ALIASES[p.title] ?? ""}`,
    asks: new RegExp(`\\b${p.title.replace(/[^\w\s]/g, ".")}\\b`, "i"),
    say: `${p.title} (${p.sub}). ${p.desc}`,
    fact: `${p.title}, ${room.title} project (${p.sub}): ${firstSentence(p.desc)}${p.stat ? ` ${p.stat.value} ${p.stat.label}.` : ""} Uses ${p.tags.join(", ")}.${p.url ? " It is live." : ""}`,
    actions: [...(p.url ? [{ label: "Visit it live", href: p.url }] : []), DOORS[i]],
  })),
  ...(room.worlds ?? []).filter((w) => w.em).map((w): Topic => ({
    id: `p-${w.k}`,
    keys: `${w.name} ${w.k === "cortexa" ? "" : w.em}`,
    say: `${w.name} ${w.em} (${w.kicker}). ${w.desc}`,
    fact: `${w.name} ${w.em}, graphic design work (${w.kicker}): ${firstSentence(w.desc)}`,
    actions: [DOORS[i]],
  })),
]);

// one topic per skill: "does he know LangChain?"
const SKILL_TOPICS: Topic[] = Object.entries(SKILLS).flatMap(([group, names]) =>
  names.filter((n) => !["Agentic AI", "RAG", "LLMs"].includes(n)).map((n): Topic => {
    const used = ROOMS.flatMap((r) => r.projects).filter((p) => words([...p.tags, p.sub, p.desc].join(" ")).includes(words(n)[0]));
    const where = used.length ? ` He used it in ${list(used.slice(0, 3).map((p) => p.title))}.` : "";
    return {
      id: `s-${slugOf(n)}`,
      keys: n,
      say: `Yes, ${n} is one of Guru's ${group} skills.${where}`,
      actions: [{ label: "Résumé", href: "/Guru-Charan-Resume.pdf" }],
    };
  }),
);

export const TOPICS: Topic[] = [...WRITTEN, ...PROJECTS, ...SKILL_TOPICS];

/* ---------- matching ---------- */
type Indexed = { topic: Topic; keys: Set<string>; body: Set<string> };
let index: { items: Indexed[]; rarity: (w: string) => number; vocab: Set<string> } | null = null;
function getIndex() {
  if (index) return index;
  const items = TOPICS.map((topic) => ({ topic, keys: new Set(words(topic.keys)), body: new Set(content(`${topic.say} ${topic.fact ?? ""}`)) }));
  const seen = new Map<string, number>();
  for (const it of items) for (const k of it.keys) seen.set(k, (seen.get(k) ?? 0) + 1);
  const rarity = (w: string) => (FAINT.has(w) ? 0.35 : 1 + Math.log(8 / Math.min(8, seen.get(w) ?? 1)) / 2);   // a word few topics share says more
  return (index = { items, rarity, vocab: new Set([...seen.keys(), ...items.flatMap((i) => [...i.body])]) });
}

export type Match = { topic: Topic; score: number; cover: number };

/** Topics closest to a question, best first. `cover` is how much of the question the topic's key words explain (0 to 1). */
export function rank(question: string): Match[] {
  const { items, rarity, vocab } = getIndex();
  const asked = content(question).map((w) => (vocab.has(w) ? w : ([...vocab].find((v) => near(w, v)) ?? w)));
  if (!asked.length) return [];
  const total = asked.reduce((n, w) => n + rarity(w), 0);
  return items
    .map(({ topic, keys, body }) => {
      let hit = 0, soft = 0;
      for (const w of asked) {
        if (keys.has(w)) hit += rarity(w);
        else if (body.has(w)) soft += rarity(w);
      }
      if (topic.asks?.test(question)) return { topic, cover: 1, score: total + 5 };
      // a word from the answer itself only counts once a key word has matched; among equals, the topic with fewer
      // key words is the more exact one
      return { topic, cover: hit ? (hit + soft * 0.8) / total : 0, score: hit + soft * 0.3 + (hit ? 0.5 / keys.size : 0) };
    })
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score);
}

const LINKISH = /\b(link|url|live|visit|open|demo|see it|show it)\b/i;
// questions that need weighing up, not looking up: always worth asking Qwen
const NEEDS_THOUGHT = /\b(compare|comparison|difference|differ|versus|vs|why|proud|fit|suitable|suit|better|recommend|explain|challenge|challenges|hardest|difficult|opinion|think|convince|should)\b/i;
const POINTS_BACK = /\b(it|that|this|one|them|those)\b/i;

/** sure: good enough to give at once. close: not certain, but worth offering when Qwen is asleep. */
export type Reply = { topic: Topic; sure: boolean; close: boolean };

/** The best ready answer, and whether it is good enough to give without asking Qwen. */
export function reply(question: string, lastId?: string): Reply | null {
  const last = TOPICS.find((t) => t.id === lastId);
  const url = last?.actions?.find((a) => a.href?.startsWith("http"));
  if (last && url && LINKISH.test(question) && content(question).length <= 2) {
    return { topic: { id: last.id, keys: "", say: "Here it is:", actions: [url] }, sure: true, close: true };
  }
  const [first] = rank(question);
  if (!first) return null;
  return { topic: first.topic, sure: first.cover >= 0.6 && !NEEDS_THOUGHT.test(question), close: first.cover >= 0.4 };
}

/** The facts Qwen may use for a question: the closest few topics, kept short because the laptop reads slowly. */
export function factsFor(question: string, lastId?: string): string[] {
  const picked = rank(question).slice(0, 3).map((m) => m.topic);
  const last = TOPICS.find((t) => t.id === lastId);
  if (last && (POINTS_BACK.test(question) || !picked.length)) picked.unshift(last);
  const who = WRITTEN.find((t) => t.id === "who")!;
  return [...new Set([who, ...picked])].slice(0, 4).map((t) => t.fact ?? t.say.replace(/\n• /g, " ").replace(/\n/g, " "));
}

export const STARTERS = ["What does Guru do?", "Show me his AI projects", "What are his skills?", "Is he open to internships?"];
