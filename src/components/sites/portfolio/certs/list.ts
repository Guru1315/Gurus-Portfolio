// The certificates on /certifications, in the order they hang; the first eight (four on a phone) also hang on the home page. To add one: save two pictures of it in
// public/sites/portfolio/certs (name.webp about 1600 px wide, and name-s.webp 760 px wide), then add a line here.
// Everything else follows by itself: the ropes, the viewer and what the chatbot knows.

export type Cert = {
  /** File name without .webp */
  file: string;
  w: number;
  h: number;
  title: string;
  by: string;
  date: string;
  /** The issuer's own page that confirms it. */
  verify?: string;
};

export const CERTS: Cert[] = [
  { file: "incode-vision-internship", w: 1600, h: 1131, title: "Artificial Intelligence internship", by: "Incode Vision", date: "Sep to Oct 2026" },
  { file: "rinex-ai-internship", w: 1600, h: 1142, title: "Artificial Intelligence internship", by: "Rinex", date: "Jan to Mar 2026" },
  { file: "rinex-internship", w: 1600, h: 1142, title: "Web development internship", by: "Rinex", date: "Jan to Mar 2026" },
  { file: "real-world-ai-with-claude", w: 1600, h: 1236, title: "Real-World AI with Claude", by: "Coursera, 3-course specialization", date: "Nov 2026", verify: "https://coursera.org/verify/specialization/S3JRPZXAHV1S" },
  { file: "mcp-advanced-topics", w: 1600, h: 1090, title: "Model Context Protocol: Advanced topics", by: "Claude Academy", date: "Dec 2026", verify: "https://academy.claude.com/verify/45d5e4bab20fb8e1e71cadb9c08f91b5" },
  { file: "introduction-to-mcp", w: 1600, h: 1090, title: "Introduction to Model Context Protocol", by: "Claude Academy", date: "Dec 2026", verify: "https://academy.claude.com/verify/815f3768d4b39ef7e002278b378fd1c4" },
  { file: "ai-fluency", w: 1600, h: 1090, title: "AI Fluency: Framework and foundations", by: "Claude Academy", date: "Dec 2026", verify: "https://academy.claude.com/verify/c36703a45d50972d9a97095e35adb3a1" },
  { file: "nasa-remote-sensing", w: 1600, h: 1132, title: "Fundamentals of Remote Sensing", by: "NASA Applied Remote Sensing Training", date: "Sep 2026" },
  { file: "ai-automations", w: 1600, h: 1132, title: "Build AI Automations with Make and Zapier", by: "FreeAcademy.ai", date: "Nov 2026", verify: "https://freeacademy.ai/verify/FA-2026-AAMZ-UE8XXW" },
  { file: "rinex-generative-ai-achievement", w: 1600, h: 1148, title: "Generative AI, certificate of achievement", by: "Rinex, a Google for Education partner", date: "Mar 2026" },
  { file: "rinex-generative-ai-course", w: 1600, h: 1131, title: "Generative AI course", by: "Rinex", date: "Jan to Mar 2026" },
  { file: "rinex-web-development-achievement", w: 1600, h: 1148, title: "Web development, certificate of achievement", by: "Rinex, a Google for Education partner", date: "Mar 2026" },
  { file: "rinex-web-development-course", w: 1600, h: 1131, title: "Web development course", by: "Rinex", date: "Jan to Mar 2026" },
  { file: "power-bi", w: 719, h: 505, title: "30 Days Power BI Micro Course", by: "SkillCourse", date: "Sep 2026" },
  { file: "excel-data-analysis", w: 1300, h: 1838, title: "Data analysis: visualisations in Excel", by: "OpenLearn, The Open University", date: "Nov 2026" },
  { file: "problem-solving-and-innovation", w: 1600, h: 1133, title: "Problem Solving and Innovation", by: "Wadhwani Foundation", date: "Sep 2026" },
];

export const certPicture = (c: Cert, small = false) => `/sites/portfolio/certs/${c.file}${small ? "-s" : ""}.webp`;
