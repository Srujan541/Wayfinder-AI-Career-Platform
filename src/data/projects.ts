import type { ProjectDifficulty } from "@/types/career";

export type ProjectCategory =
  | "AI/ML"
  | "Web Development"
  | "Data Science"
  | "Cybersecurity"
  | "Cloud Computing"
  | "Software Engineering"
  | "UI/UX Design";

export interface ProjectTemplate {
  id: string;
  title: string;
  category: ProjectCategory;
  careerIds: string[];
  difficulty: ProjectDifficulty;
  estimatedDuration: string;
  skillsCovered: string[];
  technologies: string[];
  description: string;
  expectedOutcome: string;
  steps: string[];
}

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  "AI/ML",
  "Web Development",
  "Data Science",
  "Cybersecurity",
  "Cloud Computing",
  "Software Engineering",
  "UI/UX Design",
];

export const PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: "proj-fullstack-habit-tracker",
    title: "Study & Habit Planner with REST Backend",
    category: "Web Development",
    careerIds: ["full-stack-developer"],
    difficulty: "Beginner",
    estimatedDuration: "2 weeks (~16 hrs)",
    skillsCovered: ["React", "APIs", "Databases", "Git"],
    technologies: ["React", "Node.js / Next.js", "SQLite", "CSS"],
    description:
      "Upgrade HTML/CSS/JS knowledge into a React frontend connected to a validated API and persistent database.",
    expectedOutcome:
      "Bridges the exact gap from static frontend basics to interactive full-stack development.",
    steps: [
      "Initialize Git repo and scaffold modular React components.",
      "Create API endpoints to store and fetch daily study logs.",
      "Connect React forms to the API with loading and validation states.",
      "Add streak calculation and deploy with clear README docs.",
    ],
  },
  {
    id: "proj-fullstack-issue-tracker",
    title: "Team Issue & Sprint Tracker API + Dashboard",
    category: "Web Development",
    careerIds: ["full-stack-developer", "software-developer"],
    difficulty: "Intermediate",
    estimatedDuration: "3 weeks (~28 hrs)",
    skillsCovered: ["React", "Backend Development", "APIs", "Databases", "Git"],
    technologies: ["Next.js", "TypeScript", "PostgreSQL / SQLite", "Tailwind CSS"],
    description:
      "Build a multi-status task board backed by validated REST endpoints, persistent relational storage, and role-safe filtering.",
    expectedOutcome:
      "Demonstrates complete frontend-to-database engineering, API error handling, and Git feature branching.",
    steps: [
      "Design database tables for projects, issues, and status history.",
      "Build validated CRUD API routes with clear status codes and error messages.",
      "Create a responsive React board with optimistic status toggles and filters.",
      "Write integration tests for core API routes and deploy live.",
    ],
  },
  {
    id: "proj-fullstack-collab-docs",
    title: "Real-Time Collaborative Markdown Workspace",
    category: "Web Development",
    careerIds: ["full-stack-developer", "software-developer"],
    difficulty: "Advanced",
    estimatedDuration: "4 weeks (~40 hrs)",
    skillsCovered: ["TypeScript", "React", "Backend Development", "Databases", "APIs"],
    technologies: ["Next.js", "WebSockets / SSE", "PostgreSQL", "Auth Sessions"],
    description:
      "Architect an authenticated collaborative workspace with role permissions, version snapshots, and real-time sync.",
    expectedOutcome:
      "Showcases production backend security, concurrent state synchronization, and scalable SQL indexing.",
    steps: [
      "Implement session authentication and workspace role authorization.",
      "Model document versions and audit diffs in PostgreSQL.",
      "Add real-time presence and incremental document updates via SSE/WebSockets.",
      "Benchmark query performance and write end-to-end tests.",
    ],
  },
  {
    id: "proj-aiml-starter-classifier",
    title: "Student Performance & Risk Predictor (End-to-End ML)",
    category: "AI/ML",
    careerIds: ["ai-ml-engineer", "data-scientist"],
    difficulty: "Beginner",
    estimatedDuration: "2 weeks (~18 hrs)",
    skillsCovered: [
      "Python",
      "Statistics",
      "Data Analysis",
      "Machine Learning Fundamentals",
    ],
    technologies: ["Python", "Pandas", "scikit-learn", "Streamlit / FastAPI"],
    description:
      "Clean a real tabular education dataset, compare baseline models, evaluate precision/recall, and expose predictions through a simple web UI.",
    expectedOutcome:
      "Produces a reproducible ML pipeline and live interactive demo beyond raw notebooks.",
    steps: [
      "Explore missing values, distributions, and feature correlations in Pandas.",
      "Train baseline Logistic Regression and Random Forest models with cross-validation.",
      "Evaluate errors with a confusion matrix and feature importance chart.",
      "Wrap the saved model in a minimal FastAPI or Streamlit prediction app.",
    ],
  },
  {
    id: "proj-aiml-semantic-search",
    title: "Course Notes Semantic Search & Q&A Assistant",
    category: "AI/ML",
    careerIds: ["ai-ml-engineer"],
    difficulty: "Intermediate",
    estimatedDuration: "3 weeks (~26 hrs)",
    skillsCovered: ["Python", "Linear Algebra", "Machine Learning Fundamentals", "APIs"],
    technologies: ["Python", "Embeddings", "Cosine Similarity", "FastAPI"],
    description:
      "Chunk markdown study notes into vector embeddings, rank relevant sections via cosine similarity, and summarize answers with citations.",
    expectedOutcome:
      "Demonstrates applied vector math, retrieval evaluation, and practical AI API integration.",
    steps: [
      "Parse and chunk sample lecture notes with overlap.",
      "Compute embeddings and implement cosine similarity ranking in NumPy.",
      "Evaluate top-3 retrieval accuracy on 15 test queries.",
      "Expose a clean `/search` endpoint and document failure cases.",
    ],
  },
  {
    id: "proj-aiml-eval-harness",
    title: "LLM Prompt & Retrieval Evaluation Harness",
    category: "AI/ML",
    careerIds: ["ai-ml-engineer"],
    difficulty: "Advanced",
    estimatedDuration: "4 weeks (~38 hrs)",
    skillsCovered: [
      "Python",
      "Statistics",
      "Machine Learning Fundamentals",
      "APIs",
      "Git",
    ],
    technologies: ["Python", "FastAPI", "PyTorch / Embeddings", "JSONL Benchmarks"],
    description:
      "Build an automated benchmarking harness comparing prompt variants and retrieval strategies across hallucination, latency, and schema accuracy.",
    expectedOutcome:
      "Demonstrates production AI engineering rigor: reproducible evals instead of ad-hoc prompting.",
    steps: [
      "Curate a 50-case labeled evaluation dataset with edge queries.",
      "Implement automated metric scorers (exact match, schema validity, grounding).",
      "Run regression comparisons across model/prompt configurations.",
      "Export comparison reports and CI failure thresholds.",
    ],
  },
  {
    id: "proj-ds-cohort-analytics",
    title: "SaaS Retention & Funnel Analytics Case Study",
    category: "Data Science",
    careerIds: ["data-scientist"],
    difficulty: "Intermediate",
    estimatedDuration: "2–3 weeks (~22 hrs)",
    skillsCovered: ["SQL", "Statistics", "Data Analysis", "Data Visualization"],
    technologies: ["PostgreSQL / DuckDB", "Python", "Pandas", "Matplotlib"],
    description:
      "Analyze user event logs with SQL CTEs and Python to quantify activation bottlenecks and recommend data-backed experiments.",
    expectedOutcome:
      "Showcases real SQL analytical rigor, statistical testing, and decision-oriented charts.",
    steps: [
      "Write SQL queries using CTEs and window functions for weekly cohort retention.",
      "Perform significance testing across two onboarding segments.",
      "Build 4 annotated charts highlighting conversion drop-offs.",
      "Publish a concise executive summary with concrete next product actions.",
    ],
  },
  {
    id: "proj-ds-ab-experimentation",
    title: "Product Experimentation & Churn Modeling Engine",
    category: "Data Science",
    careerIds: ["data-scientist"],
    difficulty: "Advanced",
    estimatedDuration: "4 weeks (~34 hrs)",
    skillsCovered: [
      "SQL",
      "Statistics",
      "Data Analysis",
      "Data Visualization",
      "Machine Learning Fundamentals",
    ],
    technologies: ["Python", "DuckDB", "SciPy", "scikit-learn"],
    description:
      "Design an A/B power calculator alongside an interpretable churn propensity pipeline with calibration curves and uplift segments.",
    expectedOutcome:
      "Proves end-to-end statistical experimentation and business decision modeling.",
    steps: [
      "Build sample-size & minimum-detectable-effect calculator using SciPy.",
      "Engineer behavioral features from multi-month event tables in SQL.",
      "Calibrate gradient boosted vs logistic churn classifiers.",
      "Document false-positive trade-offs for retention campaigns.",
    ],
  },
  {
    id: "proj-swe-cli-analyzer",
    title: "Log & Repo Health Analyzer CLI + Test Suite",
    category: "Software Engineering",
    careerIds: ["software-developer"],
    difficulty: "Beginner",
    estimatedDuration: "2 weeks (~15 hrs)",
    skillsCovered: ["Python", "Data Structures & Algorithms", "Git", "APIs"],
    technologies: ["Python", "pytest", "GitHub Actions", "JSON"],
    description:
      "Build a fast command-line tool that parses server logs, aggregates error patterns with efficient data structures, and outputs clean reports.",
    expectedOutcome:
      "Proves algorithmic thinking, clean CLI architecture, and automated CI unit testing.",
    steps: [
      "Design streaming log parser using hash maps and sliding windows.",
      "Support JSON and terminal summary outputs with CLI flags.",
      "Write unit tests covering edge cases and malformed lines.",
      "Add GitHub Actions workflow to run tests on every push.",
    ],
  },
  {
    id: "proj-sec-header-scanner",
    title: "Web Security Posture & Header Audit Tool",
    category: "Cybersecurity",
    careerIds: ["cybersecurity-analyst"],
    difficulty: "Beginner",
    estimatedDuration: "2 weeks (~16 hrs)",
    skillsCovered: ["Networking", "Security Fundamentals", "Web Security (OWASP)", "Python"],
    technologies: ["Python", "HTTP / TLS", "OWASP Checklist", "Linux"],
    description:
      "Inspect authorized test endpoints for missing security headers, weak TLS configurations, and cookie flag misconfigurations with remediation guides.",
    expectedOutcome:
      "Demonstrates practical defensive web security knowledge and clear reporting.",
    steps: [
      "Inspect TLS certificates and HTTP response headers safely via Python.",
      "Check CSP, HSTS, X-Frame-Options, and Secure/HttpOnly cookie flags.",
      "Generate a prioritized findings report mapped to OWASP guidance.",
      "Test against a local intentionally vulnerable sandbox app.",
    ],
  },
  {
    id: "proj-sec-log-detector",
    title: "SSH & Web Access Anomaly Triage Monitor",
    category: "Cybersecurity",
    careerIds: ["cybersecurity-analyst"],
    difficulty: "Intermediate",
    estimatedDuration: "3 weeks (~24 hrs)",
    skillsCovered: ["Linux", "Networking", "Security Fundamentals", "Python"],
    technologies: ["Python", "Linux Auth Logs", "Regex / Rules", "JSON Alerts"],
    description:
      "Parse simulated auth and reverse-proxy logs to detect brute-force bursts, suspicious user agents, and privilege escalation attempts.",
    expectedOutcome:
      "Demonstrates SOC triage thinking, log correlation, and false-positive tuning.",
    steps: [
      "Normalize sample syslog and Nginx access log streams.",
      "Write sliding-window detection rules for credential-stuffing spikes.",
      "Score alert severity and suppress noisy benign scanners.",
      "Generate incident triage playbooks for each alert type.",
    ],
  },
  {
    id: "proj-cloud-docker-pipeline",
    title: "Containerized Service with Automated CI/CD Pipeline",
    category: "Cloud Computing",
    careerIds: ["cloud-engineer"],
    difficulty: "Intermediate",
    estimatedDuration: "3 weeks (~24 hrs)",
    skillsCovered: [
      "Linux",
      "Docker & Containers",
      "CI/CD & Infrastructure",
      "Cloud Fundamentals",
      "Git",
    ],
    technologies: ["Docker", "GitHub Actions", "Nginx", "Linux"],
    description:
      "Containerize a web API + database with multi-stage Docker builds, health checks, reverse proxy routing, and automated CI linting/testing.",
    expectedOutcome:
      "Proves production deployment readiness, container optimization, and DevOps automation.",
    steps: [
      "Write an optimized multi-stage Dockerfile running as a non-root user.",
      "Orchestrate app + Postgres + Nginx reverse proxy via Docker Compose.",
      "Configure `/health` checks and automated GitHub Actions build verification.",
      "Document architecture and rollback steps clearly.",
    ],
  },
  {
    id: "proj-cloud-iac-blueprint",
    title: "Terraform VPC & Auto-Scaling Observability Stack",
    category: "Cloud Computing",
    careerIds: ["cloud-engineer"],
    difficulty: "Advanced",
    estimatedDuration: "4 weeks (~36 hrs)",
    skillsCovered: [
      "Networking",
      "Cloud Fundamentals",
      "Docker & Containers",
      "CI/CD & Infrastructure",
    ],
    technologies: ["Terraform", "Docker", "Prometheus / Grafana", "GitHub Actions"],
    description:
      "Define reproducible cloud network modules, least-privilege IAM roles, and container metrics dashboards as versioned infrastructure-as-code.",
    expectedOutcome:
      "Showcases production IaC practices, network segmentation, and live observability.",
    steps: [
      "Author modular Terraform definitions for public/private subnets and IAM.",
      "Validate `terraform plan` automatically inside GitHub Actions PR checks.",
      "Instrument sample service `/metrics` endpoints scraped by Prometheus.",
      "Build latency and error-budget alert rules.",
    ],
  },
  {
    id: "proj-ux-campus-companion",
    title: "Mobile Campus Commute & Accessibility Redesign",
    category: "UI/UX Design",
    careerIds: ["ui-ux-designer"],
    difficulty: "Beginner",
    estimatedDuration: "2 weeks (~16 hrs)",
    skillsCovered: ["User Research & Wireframing", "UI Design Principles", "Figma"],
    technologies: ["Figma", "Auto Layout", "WCAG Contrast Audit", "Prototyping"],
    description:
      "Interview 5 students about campus transit friction, map key user flows, design a tokenized UI kit, and validate an interactive prototype.",
    expectedOutcome:
      "Creates an interview-ready UX case study grounded in real user feedback and design tokens.",
    steps: [
      "Synthesize 5 quick user interviews into 3 core pain points.",
      "Sketch low-fidelity user flows and test task clarity early.",
      "Build reusable Figma components using Auto Layout and accessible contrast.",
      "Run 3 usability walkthroughs and document iterations.",
    ],
  },
];
