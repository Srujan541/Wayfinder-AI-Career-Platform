import { getCareerById } from "@/data/careers";
import { rankCareersForStudent } from "@/lib/assessment/scoring";
import { UNDECIDED_CAREER_ID, type StudentProfile } from "@/types/career";

export interface QuizQuestion {
  id: string;
  skill: string;
  difficulty: "beginner" | "intermediate";
  domain: "general" | "web" | "ai-data" | "cloud-security" | "design";
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q-git-1",
    skill: "Git",
    difficulty: "beginner",
    domain: "general",
    prompt: "What is the safest command pair to inspect uncommitted changes before staging files?",
    options: ["git reset --hard", "git status & git diff", "git push --force", "git rebase -i"],
    correctIndex: 1,
    explanation: "`git status` and `git diff` inspect working-tree changes non-destructively.",
  },
  {
    id: "q-dsa-1",
    skill: "Data Structures & Algorithms",
    difficulty: "beginner",
    domain: "general",
    prompt: "Which data structure provides average O(1) lookup by key?",
    options: ["Singly linked list", "Hash table / Map", "Binary search tree", "Stack"],
    correctIndex: 1,
    explanation: "Hash maps compute bucket indices in O(1) average time.",
  },
  {
    id: "q-dsa-2",
    skill: "Data Structures & Algorithms",
    difficulty: "intermediate",
    domain: "general",
    prompt: "Which traversal order visits nodes in sorted ascending order on a Binary Search Tree?",
    options: ["Pre-order", "In-order", "Post-order", "Level-order"],
    correctIndex: 1,
    explanation: "In-order traversal visits Left -> Root -> Right, yielding sorted values in a BST.",
  },
  {
    id: "q-html-1",
    skill: "HTML",
    difficulty: "beginner",
    domain: "web",
    prompt: "Why should a web page use semantic elements like `<main>`, `<nav>`, and `<button>` instead of clickable `<div>` elements?",
    options: [
      "Semantic tags double JavaScript execution speed",
      "They provide built-in keyboard accessibility, screen-reader landmarks, and cleaner structure",
      "Browsers refuse to render `<div>` inside forms",
      "Semantic tags automatically add Tailwind CSS styles",
    ],
    correctIndex: 1,
    explanation: "Native semantic tags carry keyboard focus, ARIA roles, and screen-reader meaning out of the box.",
  },
  {
    id: "q-css-1",
    skill: "CSS",
    difficulty: "beginner",
    domain: "web",
    prompt: "Which CSS layout model is specifically designed for two-dimensional row-and-column alignment?",
    options: ["CSS Float", "CSS Grid", "Inline-block", "Position sticky"],
    correctIndex: 1,
    explanation: "CSS Grid handles both rows and columns simultaneously, while Flexbox targets one axis at a time.",
  },
  {
    id: "q-js-1",
    skill: "JavaScript",
    difficulty: "beginner",
    domain: "web",
    prompt: "In JavaScript, what does `Array.prototype.map` return?",
    options: [
      "Modifies the original array in place and returns undefined",
      "A new array containing transformed elements of the same length",
      "Only elements matching a boolean predicate",
      "A single accumulated scalar value",
    ],
    correctIndex: 1,
    explanation: "`map` creates and returns a new array without mutating the source array.",
  },
  {
    id: "q-react-1",
    skill: "React",
    difficulty: "intermediate",
    domain: "web",
    prompt: "Why should list items rendered via `.map()` in React include a stable `key` prop?",
    options: [
      "To style elements automatically with CSS",
      "To help React identify which items changed, added, or moved across renders",
      "To bypass TypeScript type checking",
      "To execute side effects on mount",
    ],
    correctIndex: 1,
    explanation: "Stable keys prevent mismatched state and unnecessary DOM updates.",
  },
  {
    id: "q-backend-1",
    skill: "Backend Development",
    difficulty: "intermediate",
    domain: "web",
    prompt: "Why must sensitive API keys (such as `GEMINI_API_KEY`) stay in server route handlers rather than client components?",
    options: [
      "Client bundles are downloaded to the user's browser and anyone can inspect network requests or source code",
      "Server routes cannot read JSON bodies",
      "Environment variables only work in CSS files",
      "Client components run slower when reading strings",
    ],
    correctIndex: 0,
    explanation: "Anything shipped to client JS or prefixed with `NEXT_PUBLIC_` is publicly visible to end users.",
  },
  {
    id: "q-api-1",
    skill: "APIs",
    difficulty: "intermediate",
    domain: "web",
    prompt: "Which HTTP status code properly indicates validation failure on client-submitted JSON?",
    options: ["200 OK", "302 Found", "400 Bad Request / 422 Unprocessable Entity", "503 Service Unavailable"],
    correctIndex: 2,
    explanation: "4xx codes signal client input/validation issues rather than server outages.",
  },
  {
    id: "q-db-1",
    skill: "Databases",
    difficulty: "intermediate",
    domain: "general",
    prompt: "Why do relational databases use parameterized queries instead of string concatenation?",
    options: [
      "To increase payload size",
      "To prevent SQL injection vulnerabilities and allow query plan reuse",
      "To disable foreign key constraints",
      "To convert tables into NoSQL documents",
    ],
    correctIndex: 1,
    explanation: "Parameterized queries separate SQL structure from untrusted input values.",
  },
  {
    id: "q-py-1",
    skill: "Python",
    difficulty: "beginner",
    domain: "ai-data",
    prompt: "Which Python structure enforces unique elements and fast membership checks (`x in s`)?",
    options: ["list", "tuple", "set", "str"],
    correctIndex: 2,
    explanation: "A Python `set` is hash-backed, deduplicates items, and supports O(1) average lookup.",
  },
  {
    id: "q-math-1",
    skill: "Basic Mathematics",
    difficulty: "beginner",
    domain: "ai-data",
    prompt: "If a function `f(x)` has a positive derivative `f'(x) > 0` at `x = 3`, what happens as `x` increases slightly?",
    options: [
      "`f(x)` decreases",
      "`f(x)` increases",
      "`f(x)` must equal zero",
      "The slope is horizontal",
    ],
    correctIndex: 1,
    explanation: "A positive derivative means the function's rate of change is upward—essential intuition for gradient descent.",
  },
  {
    id: "q-linalg-1",
    skill: "Linear Algebra",
    difficulty: "intermediate",
    domain: "ai-data",
    prompt: "If matrix `A` has shape `(4, 3)` and matrix `B` has shape `(3, 2)`, what is the shape of `A × B`?",
    options: ["(3, 3)", "(4, 2)", "(2, 4)", "Multiplication is undefined"],
    correctIndex: 1,
    explanation: "Multiplying `(m, n) × (n, p)` produces shape `(m, p)`, so `(4, 3) × (3, 2) -> (4, 2)`.",
  },
  {
    id: "q-stats-1",
    skill: "Statistics",
    difficulty: "intermediate",
    domain: "ai-data",
    prompt: "When predicting a rare disease (1% positive class), why is raw accuracy insufficient?",
    options: [
      "A dummy model predicting all negative achieves 99% accuracy while catching 0 cases",
      "Accuracy only works for regression problems",
      "Precision is always equal to accuracy",
      "Confusion matrices cannot be computed for binary targets",
    ],
    correctIndex: 0,
    explanation: "Precision, recall, and PR-AUC reveal whether the minority class is actually detected.",
  },
  {
    id: "q-da-1",
    skill: "Data Analysis",
    difficulty: "beginner",
    domain: "ai-data",
    prompt: "Which Pandas method summarizes non-null counts, column dtypes, and memory usage at a glance?",
    options: ["df.plot()", "df.info()", "df.drop_duplicates()", "df.pivot()"],
    correctIndex: 1,
    explanation: "`df.info()` inspects schema, nulls, and column types right after loading a dataset.",
  },
  {
    id: "q-ml-1",
    skill: "Machine Learning Fundamentals",
    difficulty: "intermediate",
    domain: "ai-data",
    prompt: "Why must feature scaling/imputation parameters be fitted ONLY on the training split?",
    options: [
      "To make the test set larger",
      "To prevent data leakage from test distribution into training",
      "Because scikit-learn crashes on validation sets",
      "To eliminate the need for cross-validation",
    ],
    correctIndex: 1,
    explanation: "Fitting scalers on the full dataset leaks test statistics and inflates evaluation scores.",
  },
  {
    id: "q-sql-1",
    skill: "SQL",
    difficulty: "intermediate",
    domain: "ai-data",
    prompt: "What is the key difference between `WHERE` and `HAVING` in a SQL `SELECT` query?",
    options: [
      "`WHERE` filters rows before grouping; `HAVING` filters groups after `GROUP BY`",
      "`HAVING` runs before `FROM`",
      "`WHERE` only works with `LEFT JOIN`",
      "They are identical synonyms in SQL",
    ],
    correctIndex: 0,
    explanation: "`WHERE` filters individual rows; `HAVING` filters aggregated groups produced by `GROUP BY`.",
  },
  {
    id: "q-linux-1",
    skill: "Linux",
    difficulty: "beginner",
    domain: "cloud-security",
    prompt: "Which Linux command displays currently listening network ports and socket processes cleanly?",
    options: ["mkdir -p", "ss -tulnp", "chmod 777", "cat /etc/hostname"],
    correctIndex: 1,
    explanation: "`ss -tulnp` inspects listening TCP/UDP sockets and process bindings.",
  },
  {
    id: "q-net-1",
    skill: "Networking",
    difficulty: "beginner",
    domain: "cloud-security",
    prompt: "What role does DNS perform when a user visits `https://wayfinder.app`?",
    options: [
      "Encrypts database passwords",
      "Resolves the human-readable domain name into an IP address",
      "Compiles React components",
      "Allocates local browser storage",
    ],
    correctIndex: 1,
    explanation: "DNS translates domain names into routable IP addresses before TCP/TLS handshakes begin.",
  },
  {
    id: "q-cloud-1",
    skill: "Docker & Containers",
    difficulty: "intermediate",
    domain: "cloud-security",
    prompt: "What is the main advantage of multi-stage Docker builds?",
    options: [
      "They force containers to run as root",
      "They keep build toolchains out of the final runtime image, shrinking size and attack surface",
      "They eliminate the need for a Dockerfile",
      "They automatically provision AWS IAM roles",
    ],
    correctIndex: 1,
    explanation: "Multi-stage builds copy only compiled artifacts into a lean runtime stage.",
  },
  {
    id: "q-sec-1",
    skill: "Web Security (OWASP)",
    difficulty: "intermediate",
    domain: "cloud-security",
    prompt: "How does escaping untrusted output + setting a strong Content-Security-Policy protect an app?",
    options: [
      "It mitigates Cross-Site Scripting (XSS) script execution",
      "It compresses PNG images automatically",
      "It replaces HTTPS TLS certificates",
      "It optimizes database indexes",
    ],
    correctIndex: 0,
    explanation: "Output encoding and CSP prevent injected scripts from running in users' browsers.",
  },
  {
    id: "q-ux-1",
    skill: "UI Design Principles",
    difficulty: "beginner",
    domain: "design",
    prompt: "What does WCAG AA contrast guidance primarily ensure for body text and UI controls?",
    options: [
      "Animations run at 120fps",
      "Text remains legible for users with low vision or color-vision deficiency",
      "Every page uses at least 5 accent colors",
      "Fonts never fall back to system fonts",
    ],
    correctIndex: 1,
    explanation: "Sufficient foreground-to-background contrast ensures readability for all users.",
  },
  {
    id: "q-ux-2",
    skill: "User Research & Wireframing",
    difficulty: "intermediate",
    domain: "design",
    prompt: "Why do UX teams test low-fidelity wireframes before building high-fidelity visual polish?",
    options: [
      "To validate user flows and information architecture cheaply before locking visual design",
      "Because Figma cannot render colors early",
      "To skip usability testing completely",
      "To replace front-end HTML",
    ],
    correctIndex: 0,
    explanation: "Early low-fidelity testing uncovers navigation and mental-model issues quickly at low cost.",
  },
];

/**
 * Selects a balanced 8-question assessment tailored to the student's target career and skills.
 */
export function selectQuizQuestionsForProfile(
  profile: StudentProfile,
  count = 8
): QuizQuestion[] {
  const effectiveCareerId =
    profile.targetCareerId === UNDECIDED_CAREER_ID
      ? rankCareersForStudent(profile, null)[0]?.career.id ?? "software-developer"
      : profile.targetCareerId;

  const career = getCareerById(effectiveCareerId);
  const careerSkills = new Set(career?.requiredSkills.map((s) => s.name) ?? []);
  const userSkills = new Set(Object.keys(profile.selfRatedSkills));

  const scored = QUIZ_QUESTIONS.map((q) => {
    let relevance = 0;
    if (careerSkills.has(q.skill)) relevance += 4;
    if (userSkills.has(q.skill)) relevance += 3;
    if (q.domain === "general") relevance += 1;
    return { question: q, relevance };
  });

  scored.sort((a, b) => b.relevance - a.relevance);

  // Ensure a mix of beginner and intermediate questions from top relevant candidates
  const pool = scored.slice(0, Math.min(scored.length, count + 4)).map((s) => s.question);
  const beginners = pool.filter((q) => q.difficulty === "beginner");
  const intermediates = pool.filter((q) => q.difficulty === "intermediate");

  const chosen: QuizQuestion[] = [];
  const seen = new Set<string>();
  const maxLen = Math.max(beginners.length, intermediates.length);

  for (let i = 0; i < maxLen && chosen.length < count; i++) {
    if (beginners[i] && !seen.has(beginners[i].id)) {
      seen.add(beginners[i].id);
      chosen.push(beginners[i]);
    }
    if (chosen.length < count && intermediates[i] && !seen.has(intermediates[i].id)) {
      seen.add(intermediates[i].id);
      chosen.push(intermediates[i]);
    }
  }

  for (const q of QUIZ_QUESTIONS) {
    if (chosen.length >= count) break;
    if (!seen.has(q.id)) {
      seen.add(q.id);
      chosen.push(q);
    }
  }

  return chosen;
}
