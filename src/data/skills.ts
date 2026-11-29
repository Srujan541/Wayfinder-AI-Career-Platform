export interface SkillDefinition {
  name: string;
  category: "Programming" | "Web" | "AI & Data" | "Systems & Cloud" | "Security" | "Design" | "Foundations";
  resources: { title: string; url: string }[];
}

export const INTEREST_OPTIONS: string[] = [
  "Artificial Intelligence",
  "Problem Solving",
  "Web Development",
  "Data & Analytics",
  "Cloud & DevOps",
  "Cybersecurity",
  "UI/UX & Product Design",
  "System Architecture",
  "Automation",
];

export const EDUCATION_LEVELS: string[] = [
  "Undergraduate (B.Tech / B.E. / B.Sc)",
  "Postgraduate (M.Tech / MCA / M.Sc)",
  "Diploma / Bootcamp",
  "Self-Taught / Career Switcher",
];

export const ACADEMIC_YEARS: string[] = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year / Final Year",
  "Fresh Graduate",
];

export const SKILL_CATALOG: SkillDefinition[] = [
  {
    name: "Python",
    category: "Programming",
    resources: [
      { title: "Official Python Tutorial", url: "https://docs.python.org/3/tutorial/" },
      { title: "Harvard CS50P (Free)", url: "https://cs50.harvard.edu/python/" },
    ],
  },
  {
    name: "JavaScript",
    category: "Web",
    resources: [
      { title: "JavaScript.info Guide", url: "https://javascript.info/" },
      { title: "MDN JavaScript Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript" },
    ],
  },
  {
    name: "TypeScript",
    category: "Programming",
    resources: [
      { title: "TypeScript Handbook", url: "https://www.typescriptlang.org/docs/handbook/intro.html" },
    ],
  },
  {
    name: "HTML",
    category: "Web",
    resources: [
      { title: "MDN HTML Basics", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content" },
    ],
  },
  {
    name: "CSS",
    category: "Web",
    resources: [
      { title: "web.dev Learn CSS", url: "https://web.dev/learn/css" },
    ],
  },
  {
    name: "React",
    category: "Web",
    resources: [
      { title: "React Official Learn Docs", url: "https://react.dev/learn" },
    ],
  },
  {
    name: "Backend Development",
    category: "Web",
    resources: [
      { title: "Node.js Learn Guide", url: "https://nodejs.org/en/learn/getting-started/introduction-to-nodejs" },
      { title: "Roadmap.sh Backend Guide", url: "https://roadmap.sh/backend" },
    ],
  },
  {
    name: "APIs",
    category: "Web",
    resources: [
      { title: "REST API Tutorial", url: "https://restfulapi.net/" },
      { title: "MDN HTTP Overview", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview" },
    ],
  },
  {
    name: "Databases",
    category: "Foundations",
    resources: [
      { title: "PostgreSQL Tutorial", url: "https://www.postgresql.org/docs/current/tutorial.html" },
      { title: "SQLBolt Interactive Lessons", url: "https://sqlbolt.com/" },
    ],
  },
  {
    name: "Git",
    category: "Foundations",
    resources: [
      { title: "Pro Git Book (Free)", url: "https://git-scm.com/book/en/v2" },
      { title: "Learn Git Branching", url: "https://learngitbranching.js.org/" },
    ],
  },
  {
    name: "Data Structures & Algorithms",
    category: "Foundations",
    resources: [
      { title: "NeetCode DSA Roadmap", url: "https://neetcode.io/roadmap" },
      { title: "Visualgo Interactive Algos", url: "https://visualgo.net/en" },
    ],
  },
  {
    name: "Basic Mathematics",
    category: "AI & Data",
    resources: [
      { title: "Khan Academy Algebra & Calculus", url: "https://www.khanacademy.org/math" },
    ],
  },
  {
    name: "Linear Algebra",
    category: "AI & Data",
    resources: [
      { title: "3Blue1Brown Essence of Linear Algebra", url: "https://www.3blue1brown.com/topics/linear-algebra" },
    ],
  },
  {
    name: "Statistics",
    category: "AI & Data",
    resources: [
      { title: "StatQuest Fundamentals", url: "https://statquest.org/video-index/" },
      { title: "Khan Academy Statistics", url: "https://www.khanacademy.org/math/statistics-probability" },
    ],
  },
  {
    name: "Data Analysis",
    category: "AI & Data",
    resources: [
      { title: "Kaggle Pandas Micro-Course", url: "https://www.kaggle.com/learn/pandas" },
    ],
  },
  {
    name: "Machine Learning Fundamentals",
    category: "AI & Data",
    resources: [
      { title: "Google ML Crash Course", url: "https://developers.google.com/machine-learning/crash-course" },
      { title: "Kaggle Intro to Machine Learning", url: "https://www.kaggle.com/learn/intro-to-machine-learning" },
    ],
  },
  {
    name: "SQL",
    category: "AI & Data",
    resources: [
      { title: "Mode SQL Tutorial", url: "https://mode.com/sql-tutorial/" },
    ],
  },
  {
    name: "Data Visualization",
    category: "AI & Data",
    resources: [
      { title: "Kaggle Data Visualization", url: "https://www.kaggle.com/learn/data-visualization" },
    ],
  },
  {
    name: "Linux",
    category: "Systems & Cloud",
    resources: [
      { title: "Linux Journey", url: "https://linuxjourney.com/" },
    ],
  },
  {
    name: "Networking",
    category: "Systems & Cloud",
    resources: [
      { title: "Cloudflare Learning Center", url: "https://www.cloudflare.com/learning/" },
    ],
  },
  {
    name: "Cloud Fundamentals",
    category: "Systems & Cloud",
    resources: [
      { title: "AWS Cloud Practitioner Essentials", url: "https://explore.skillbuilder.aws/" },
    ],
  },
  {
    name: "Docker & Containers",
    category: "Systems & Cloud",
    resources: [
      { title: "Docker Getting Started", url: "https://docs.docker.com/get-started/" },
    ],
  },
  {
    name: "CI/CD & Infrastructure",
    category: "Systems & Cloud",
    resources: [
      { title: "GitHub Actions Quickstart", url: "https://docs.github.com/en/actions/quickstart" },
    ],
  },
  {
    name: "Security Fundamentals",
    category: "Security",
    resources: [
      { title: "TryHackMe Pre-Security", url: "https://tryhackme.com/path/outline/presecurity" },
    ],
  },
  {
    name: "Web Security (OWASP)",
    category: "Security",
    resources: [
      { title: "PortSwigger Web Security Academy", url: "https://portswigger.net/web-security" },
      { title: "OWASP Top 10", url: "https://owasp.org/www-project-top-ten/" },
    ],
  },
  {
    name: "UI Design Principles",
    category: "Design",
    resources: [
      { title: "Refactoring UI Concepts", url: "https://www.refactoringui.com/" },
      { title: "Material Design 3 Guidelines", url: "https://m3.material.io/" },
    ],
  },
  {
    name: "Figma",
    category: "Design",
    resources: [
      { title: "Figma Learn Design", url: "https://help.figma.com/hc/en-us/categories/360002051613" },
    ],
  },
  {
    name: "User Research & Wireframing",
    category: "Design",
    resources: [
      { title: "Nielsen Norman Group Articles", url: "https://www.nngroup.com/articles/" },
    ],
  },
];

export const SKILL_RESOURCES_MAP: Record<string, { title: string; url: string }[]> =
  Object.fromEntries(SKILL_CATALOG.map((skill) => [skill.name, skill.resources]));

export function getResourcesForSkill(skillName: string): { title: string; url: string }[] {
  return (
    SKILL_RESOURCES_MAP[skillName] ?? [
      {
        title: `Roadmap.sh — ${skillName}`,
        url: "https://roadmap.sh/",
      },
    ]
  );
}
