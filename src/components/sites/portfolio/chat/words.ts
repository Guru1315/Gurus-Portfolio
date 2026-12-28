// How the chat bubble reads a question: plain lower-case words, common spellings joined up, small typos forgiven.

const STOP = new Set(
  "a an the is are was were be been am do does did done has have had can could would will should may might of to in on at for by as and or but if so than then there here this that these those it its he him his she her they them their i me my we us our your u ur what which when how why whom whose please pls tell give know any some all about more also just really like want let get got ever yet into with whats hes thats ok okay kind type sort using use used something anything familiar one see go went talk willing able".split(" "),
);
// spellings and close words that mean the same thing here
const SAME = new Map(Object.entries({
  websites: "website", webpage: "website", resumes: "resume", cvs: "cv", projects: "project", skills: "skill", technologies: "technology", languages: "language",
  hired: "hire", hiring: "hire", employ: "hire", freelancer: "freelance", freelancing: "freelance", interns: "intern", interned: "intern", internships: "internship",
  studies: "study", studied: "study", studying: "study", colleges: "college", btech: "btech", bachelor: "degree", bachelors: "degree", univ: "university", uni: "university",
  cost: "cost", costs: "cost", prices: "price", rates: "rate", charges: "charge", fees: "fee", pays: "pay", paid: "pay",
  emails: "email", mails: "mail", nos: "number", num: "number", reachout: "reach", contacting: "contact", contacts: "contact",
  models: "model", algorithms: "algorithm", agents: "agent", apps: "app", application: "app", applications: "app", llms: "llm",
  designs: "design", designed: "design", designing: "design", posters: "poster", logos: "logo", interfaces: "interface",
  works: "work", working: "work", worked: "experience", building: "build", builds: "build", built: "build", create: "build", created: "build", makes: "build", made: "build", make: "build",
  develops: "developer", develop: "developer", developed: "build", companies: "company", jobs: "job", roles: "role", experiences: "experience", experienced: "experience",
  hobbies: "hobby", interests: "interest", sports: "sport", plays: "play", playing: "play", located: "location", lives: "live", living: "live", residing: "live",
  js: "javascript", ts: "typescript", py: "python", k8s: "kubernetes", postgres: "postgresql", mongo: "mongodb", sklearn: "scikitlearn", scikit: "scikitlearn", reactjs: "react", next: "nextjs", node: "nodejs", three: "threejs", golang: "go",
  documents: "document", examples: "example", tools: "tool", frameworks: "framework", strengths: "strength", sounds: "sound", hiii: "hi", helo: "hello", thankyou: "thanks", thx: "thanks",
}));

export function words(text: string): string[] {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .replace(/c\+\+/g, "cpp")
    .replace(/\bui\s*\/\s*ux\b/g, "uiux")
    .replace(/\b(next|node|three)[.\s]js\b/g, "$1js")
    .replace(/\bscikit-learn\b/g, "scikitlearn")
    .replace(/\bb\.?\s?tech\b/g, "btech")
    .replace(/\bfine[- ]?tun(e|ed|ing)\b/g, "finetuning")
    .replace(/\bk[- ]means\b/g, "kmeans")
    .replace(/\bfull[- ]time\b/g, "fulltime")
    .replace(/\bpart[- ]time\b/g, "parttime")
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map((w) => SAME.get(w) ?? w);
}
/** The words that carry the meaning, once each. */
export const content = (text: string) => [...new Set(words(text).filter((w) => !STOP.has(w)))];

// a small slip in a longer word still counts ("experiance", "langchian")
export function near(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const swap = a.length === b.length && a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
  return swap || a.slice(i + 1) === b.slice(i + (a.length === b.length ? 1 : 0)) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i);
}
