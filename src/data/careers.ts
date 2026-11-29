import type { CareerPath } from "@/types/career";

export const CAREER_PATHS: CareerPath[] = [
  {
    id: "software-developer",
    title: "Software Developer",
    tagline: "Design, build, test, and maintain reliable software systems.",
    description:
      "Focuses on strong programming fundamentals, data structures, clean architecture, version control, and collaborative engineering across backend or application layers.",
    requiredSkills: [
      { name: "Python", minLevel: 3, priority: "critical" },
      { name: "Data Structures & Algorithms", minLevel: 4, priority: "critical" },
      { name: "Git", minLevel: 3, priority: "critical" },
      { name: "Databases", minLevel: 3, priority: "important" },
      { name: "APIs", minLevel: 3, priority: "important" },
      { name: "Linux", minLevel: 2, priority: "optional" },
    ],
    technologies: ["Python / Java / TS", "Git & GitHub", "PostgreSQL", "REST APIs", "Unit Testing"],
    progressionSummary: [
      "Master one core language + OOP & clean code",
      "Solve DSA patterns & complexity trade-offs",
      "Build modular services with tests and SQL",
      "Ship a documented multi-module software project",
    ],
    interestTags: ["Problem Solving", "System Architecture", "Automation"],
    interviewPrep: {
      coreTopics: [
        "Arrays, trees, graphs, hash maps & Big-O complexity",
        "Object-oriented design & clean modular refactoring",
        "SQL joins, indexing & basic HTTP/REST concepts",
      ],
      sampleQuestions: [
        "How do you choose between a hash map and a balanced tree for fast lookups?",
        "Walk through debugging a slow API endpoint backed by a relational database.",
        "Describe a bug you diagnosed systematically in a personal or college project.",
      ],
      portfolioTip:
        "Highlight automated tests, clean README architecture notes, and measurable performance improvements.",
    },
  },
  {
    id: "full-stack-developer",
    title: "Full Stack Developer",
    tagline: "Ship complete web products from responsive UI to database APIs.",
    description:
      "Combines modern frontend component engineering with backend API design, authentication, database modeling, and cloud deployment.",
    requiredSkills: [
      { name: "HTML", minLevel: 3, priority: "critical" },
      { name: "CSS", minLevel: 3, priority: "critical" },
      { name: "JavaScript", minLevel: 4, priority: "critical" },
      { name: "React", minLevel: 3, priority: "critical" },
      { name: "Backend Development", minLevel: 3, priority: "critical" },
      { name: "APIs", minLevel: 3, priority: "important" },
      { name: "Databases", minLevel: 3, priority: "important" },
      { name: "Git", minLevel: 3, priority: "important" },
      { name: "TypeScript", minLevel: 2, priority: "optional" },
    ],
    technologies: ["React / Next.js", "TypeScript", "Node.js", "PostgreSQL", "Tailwind CSS", "Git"],
    progressionSummary: [
      "Solidify semantic HTML, modern CSS & JavaScript",
      "Build interactive state-driven React interfaces",
      "Create backend REST/App Router APIs + SQL schemas",
      "Deploy an authenticated end-to-end web application",
    ],
    interestTags: ["Web Development", "UI/UX & Product Design", "System Architecture"],
    interviewPrep: {
      coreTopics: [
        "React state, rendering lifecycle & client/server boundaries",
        "REST API design, status codes, validation & auth flows",
        "SQL schema modeling, N+1 queries & deployment basics",
      ],
      sampleQuestions: [
        "How do you structure validation and error handling between a React form and a backend route?",
        "Explain how authentication cookies or tokens protect API endpoints.",
        "What causes unnecessary re-renders in React and how do you measure them?",
      ],
      portfolioTip:
        "Deploy your flagship app on Vercel with realistic sample data and clear architectural diagrams.",
    },
  },
  {
    id: "ai-ml-engineer",
    title: "AI/ML Engineer",
    tagline: "Build, evaluate, and ship intelligent ML and LLM-powered systems.",
    description:
      "Bridges applied mathematics, Python data pipelines, machine learning modeling, and production inference APIs.",
    requiredSkills: [
      { name: "Python", minLevel: 4, priority: "critical" },
      { name: "Basic Mathematics", minLevel: 3, priority: "critical" },
      { name: "Linear Algebra", minLevel: 3, priority: "important" },
      { name: "Statistics", minLevel: 3, priority: "critical" },
      { name: "Data Analysis", minLevel: 3, priority: "important" },
      { name: "Machine Learning Fundamentals", minLevel: 4, priority: "critical" },
      { name: "Git", minLevel: 2, priority: "optional" },
    ],
    technologies: ["Python", "NumPy & Pandas", "scikit-learn", "PyTorch", "LLM APIs", "FastAPI"],
    progressionSummary: [
      "Python fluency + Linear Algebra & Probability foundations",
      "Exploratory data analysis with NumPy & Pandas",
      "Supervised/unsupervised ML models & proper evaluation",
      "End-to-end ML/AI project exposed via an API or demo app",
    ],
    interestTags: ["Artificial Intelligence", "Problem Solving", "Data & Analytics"],
    interviewPrep: {
      coreTopics: [
        "Bias-variance trade-off, regularization & cross-validation",
        "Precision/recall/F1 vs accuracy on imbalanced datasets",
        "Gradient descent intuition, vector embeddings & prompt grounding",
      ],
      sampleQuestions: [
        "Why can high accuracy be misleading on a fraud or medical dataset, and which metric fits better?",
        "How do you prevent data leakage when preprocessing features?",
        "Walk through evaluating an ML model before putting it behind an API.",
      ],
      portfolioTip:
        "Show clear baseline vs improved metrics, error analysis, and an interactive demo instead of just notebooks.",
    },
  },
  {
    id: "data-scientist",
    title: "Data Scientist",
    tagline: "Turn messy datasets into actionable insights and predictive models.",
    description:
      "Focuses on statistical reasoning, SQL querying, exploratory analysis, visual storytelling, and predictive modeling for product and business decisions.",
    requiredSkills: [
      { name: "Python", minLevel: 3, priority: "critical" },
      { name: "SQL", minLevel: 4, priority: "critical" },
      { name: "Statistics", minLevel: 4, priority: "critical" },
      { name: "Data Analysis", minLevel: 4, priority: "critical" },
      { name: "Data Visualization", minLevel: 3, priority: "important" },
      { name: "Machine Learning Fundamentals", minLevel: 3, priority: "important" },
      { name: "Basic Mathematics", minLevel: 3, priority: "important" },
    ],
    technologies: ["Python", "SQL", "Pandas", "Matplotlib / Seaborn", "scikit-learn", "Jupyter"],
    progressionSummary: [
      "SQL mastery + descriptive & inferential statistics",
      "Data cleaning & EDA on real multi-table datasets",
      "Executive-ready visual storytelling & hypothesis testing",
      "Predictive modeling case study with clear business impact",
    ],
    interestTags: ["Data & Analytics", "Artificial Intelligence", "Problem Solving"],
    interviewPrep: {
      coreTopics: [
        "SQL window functions, CTEs, joins & cohort metrics",
        "A/B testing, p-values, confidence intervals & sampling bias",
        "Feature engineering and interpretable regression/tree models",
      ],
      sampleQuestions: [
        "How would you investigate a sudden 15% drop in weekly active users?",
        "Write a SQL pattern to compute 7-day retention by signup week.",
        "When would you choose linear regression or decision trees over a neural network?",
      ],
      portfolioTip:
        "Lead each case study with the question asked, data caveats, visual insight, and recommended decision.",
    },
  },
  {
    id: "cybersecurity-analyst",
    title: "Cybersecurity Analyst",
    tagline: "Protect applications, networks, and cloud assets from modern threats.",
    description:
      "Focuses on networking protocols, Linux internals, OWASP application vulnerabilities, threat detection, and defensive hardening.",
    requiredSkills: [
      { name: "Networking", minLevel: 4, priority: "critical" },
      { name: "Linux", minLevel: 4, priority: "critical" },
      { name: "Security Fundamentals", minLevel: 4, priority: "critical" },
      { name: "Web Security (OWASP)", minLevel: 3, priority: "critical" },
      { name: "Python", minLevel: 2, priority: "important" },
      { name: "Cloud Fundamentals", minLevel: 2, priority: "optional" },
    ],
    technologies: ["Linux CLI", "Wireshark", "Nmap", "Burp Suite", "OWASP ZAP", "Python"],
    progressionSummary: [
      "Master TCP/IP networking, DNS, HTTP & Linux administration",
      "Learn core security concepts: CIA triad, IAM, encryption",
      "Practice OWASP Top 10 web vulns in legal sandboxes",
      "Document vulnerability assessments & defensive scripts",
    ],
    interestTags: ["Cybersecurity", "System Architecture", "Problem Solving"],
    interviewPrep: {
      coreTopics: [
        "HTTP request lifecycle, TLS handshake, DNS & TCP ports",
        "XSS, SQL Injection, CSRF, SSRF & broken access control fixes",
        "Log triage, incident response phases & least privilege",
      ],
      sampleQuestions: [
        "Explain the difference between XSS and CSRF and how modern frameworks mitigate each.",
        "What steps do you take if server logs show repeated suspicious login spikes?",
        "How does parameterized querying stop SQL injection?",
      ],
      portfolioTip:
        "Write ethical lab write-ups (TryHackMe/PortSwigger) emphasizing remediation steps, not just exploitation.",
    },
  },
  {
    id: "cloud-engineer",
    title: "Cloud Engineer",
    tagline: "Architect, containerize, automate, and scale reliable cloud infrastructure.",
    description:
      "Combines Linux, networking, containerization, CI/CD pipelines, and cloud infrastructure management to keep applications fast and resilient.",
    requiredSkills: [
      { name: "Linux", minLevel: 4, priority: "critical" },
      { name: "Networking", minLevel: 3, priority: "critical" },
      { name: "Cloud Fundamentals", minLevel: 4, priority: "critical" },
      { name: "Docker & Containers", minLevel: 3, priority: "critical" },
      { name: "CI/CD & Infrastructure", minLevel: 3, priority: "important" },
      { name: "Git", minLevel: 3, priority: "important" },
      { name: "Python", minLevel: 2, priority: "optional" },
    ],
    technologies: ["AWS / GCP", "Docker", "Linux", "GitHub Actions", "Terraform", "Nginx"],
    progressionSummary: [
      "Linux CLI, permissions, systemd & networking basics",
      "Containerize full-stack services cleanly with Docker",
      "Automate test & deploy workflows with GitHub Actions",
      "Deploy scalable cloud infrastructure with IAM & monitoring",
    ],
    interestTags: ["Cloud & DevOps", "System Architecture", "Automation"],
    interviewPrep: {
      coreTopics: [
        "Containers vs VMs, multi-stage Dockerfiles & networking",
        "VPC subnets, load balancing, DNS & HTTPS termination",
        "CI/CD safety gates, secrets management & IAM least privilege",
      ],
      sampleQuestions: [
        "How do you shrink a bloated Node/Python Docker image and keep secrets out of layers?",
        "Explain what happens from typing a URL to a container behind a load balancer responding.",
        "How do you design a zero-downtime deployment pipeline?",
      ],
      portfolioTip:
        "Include architecture diagrams, Docker Compose setups, and automated CI checks in your repo.",
    },
  },
  {
    id: "ui-ux-designer",
    title: "UI/UX Designer",
    tagline: "Craft intuitive, accessible, research-backed digital experiences.",
    description:
      "Focuses on user research, information architecture, wireframing, design systems in Figma, usability testing, and front-end collaboration.",
    requiredSkills: [
      { name: "User Research & Wireframing", minLevel: 4, priority: "critical" },
      { name: "UI Design Principles", minLevel: 4, priority: "critical" },
      { name: "Figma", minLevel: 4, priority: "critical" },
      { name: "HTML", minLevel: 2, priority: "important" },
      { name: "CSS", minLevel: 2, priority: "important" },
    ],
    technologies: ["Figma", "Auto Layout", "Design Tokens", "Prototyping", "HTML & CSS Basics"],
    progressionSummary: [
      "Learn typography, spacing, hierarchy & accessibility contrast",
      "Conduct user interviews & map low-fidelity task flows",
      "Build reusable component libraries & interactive Figma prototypes",
      "Publish 2–3 end-to-end UX case studies showing iteration",
    ],
    interestTags: ["UI/UX & Product Design", "Web Development", "Problem Solving"],
    interviewPrep: {
      coreTopics: [
        "Information architecture, visual hierarchy & WCAG contrast",
        "Usability testing methods & measuring task completion",
        "Design systems, component variants & developer handoff",
      ],
      sampleQuestions: [
        "Walk through a redesign where user feedback changed your initial layout.",
        "How do you design states for empty, loading, and error screens?",
        "How do you make sure a complex dashboard stays scannable on mobile?",
      ],
      portfolioTip:
        "Present problem -> research insight -> wireframe iterations -> final prototype rather than static mockups.",
    },
  },
];

export function getCareerById(id: string): CareerPath | undefined {
  return CAREER_PATHS.find((career) => career.id === id);
}
