// Everything personal on the page lives here. Swap these placeholders for your own details.
// Photos: the hero photo is a cut-out with a transparent background, standing on its bottom edge (portrait below). The
// ability card's photo is public/sites/portfolio/card/win_sub.webp and, for the 3D card, public/ability-card/assets/subject.webp.

export type Chapter = {
  /** Four-digit year the odometer rolls to while this chapter is in view. */
  year: string;
  when: string;
  title: string;
  org: string;
  points: string[];
};

export type SiteContent = {
  name: string;
  firstName: string;
  email: string;
  /** The live address, used for link previews, the sitemap and canonical links. */
  url: string;
  title: string;
  description: string;
  /** Hero photo and its size; reveal is an optional second version, the same size, shown under the cursor. null shows the monogram instead. */
  portrait: { photo: string; reveal?: string; width: number; height: number } | null;
  /** Initials drawn large in the hero while there is no portrait; they take colour under the cursor. */
  monogram: string;
  timeline: Chapter[];
};

export const site: SiteContent = {
  name: "Guru Charan",
  firstName: "Guru",
  email: "gurumurugan291@gmail.com",
  url: "https://www.gurucharan.me",
  title: "Guru Charan — Web, AI & ML Developer · UI/UX Designer",
  description:
    "Guru Charan is a web, AI and ML developer and UI/UX designer: 3D websites, AI agents and RAG apps, machine-learning models and brand design, built end to end.",
  portrait: { photo: "/sites/portfolio/portrait.webp", width: 1080, height: 1137 },
  monogram: "GC",
  timeline: [
    {
      year: "2026",
      when: "Nov 2026 — Now",
      title: "Google Developers Group On Campus",
      org: "SIMATS · Member, on-site",
      points: [
        "Technical skill development: gaining practical knowledge of Google technologies, development tools and emerging technologies through workshops and hands-on sessions.",
        "Professional networking: connecting with developers, industry experts and like-minded students to build industry connections and explore future career opportunities.",
      ],
    },
    {
      year: "2026",
      when: "Sep 2026 — Oct 2026",
      title: "Artificial Intelligence intern",
      org: "Incode Vision, online",
      points: [
        "Gained practical knowledge of Artificial Intelligence, Python programming and Generative AI, including working with Gemini LLM models and their real-world applications.",
        "Developed hands-on experience in AI chatbot development, prompt engineering and integrating AI models to build intelligent solutions for real-world problems.",
      ],
    },
    {
      year: "2026",
      when: "Jan 2026 — Jun 2026",
      title: "Web developer",
      org: "Saveetha School of Engineering, Chennai",
      points: [
        "Website development: design and develop responsive, interactive websites for college events, hackathons, technical symposiums and personal blogs using modern web technologies.",
        "Team collaboration and deployment: work with team members using GitHub, React and Next.js to build projects, manage development tasks and deploy websites for real-world use.",
      ],
    },
    {
      year: "2026",
      when: "Jan 2026 — Mar 2026",
      title: "Web development intern",
      org: "Rinex",
      points: [
        "Completed a two-month web development internship program, alongside my work on college websites at Saveetha.",
        "The certificate hangs with the others on my Certificates page.",
      ],
    },
    {
      year: "2025",
      when: "Sep 2025 — Dec 2025",
      title: "UI/UX designer",
      org: "Quicko Pvt Ltd, Chennai",
      points: [
        "Designed website interfaces and user experiences in Figma, focused on usability, visual clarity and function.",
        "Built no-code web pages and interactive financial tools in Framer, turning designs into working products.",
      ],
    },
    {
      year: "2024",
      when: "Aug 2024 — Now",
      title: "B.Tech in Artificial Intelligence",
      org: "Saveetha University (SIMATS)",
      points: [
        "Four years of computer science: where it all started, with code in the classroom and design on the side.",
        "With internships and real projects already under way.",
      ],
    },
    {
      year: "2022",
      when: "Jun 2022 — Mar 2024",
      title: "Higher Secondary in Bio-Maths",
      org: "Shepherds Matric Hr Sec School, Tirupattur, Tamil Nadu",
      points: [
        "Statistics and probability: mean, median, standard deviation, distributions and correlation, the ideas behind how machine-learning algorithms make predictions.",
        "Linear algebra and calculus: matrices, vectors, derivatives and gradients, which explain how neural networks and deep learning models learn.",
      ],
    },
    {
      year: "2012",
      when: "Early 2012 — Now",
      title: "Cricketer (batsman)",
      org: "Tirupattur & Chennai",
      points: [
        "As a batsman, cricket has taught me focus, patience, decision-making and how to perform under pressure: qualities that help me take on complex challenges in my professional journey.",
        "Just as a batsman adapts to different bowlers and match situations, I adapt to new technologies, keep improving my skills and take calculated risks in the IT field. 🏏💻",
      ],
    },
  ],
};

// Where the "Start a project" form saves enquiries, and where /admin reads them: the Supabase project the live site uses.
// Both values are public by design and ship to the browser. Row Level Security on public.enquiries lets this key
// INSERT an enquiry and nothing else: it can't read, edit or delete any. Read and manage enquiries at /admin (only
// users listed in public.admins get in). Set the env vars to point at another project without a code change.
export const enquiriesDb = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL || "https://qbfcgghodaxrvrfzljcj.supabase.co",
  key: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_d02EbfmPMeGonfDBY-ec4w_F6BmQp-O",
};
