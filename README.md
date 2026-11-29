# Wayfinder — AI-Powered Career Development Platform

> **UnsaidTalks Hackathon Submission** · *Move students from career confusion to a structured, measurable development journey.*

Wayfinder is an intelligent career companion built for university students and self-taught learners. Instead of scattered playlists and one-size-fits-all advice, Wayfinder understands a student's academic background, interests, existing skills, baseline quiz performance, and realistic weekly study hours—connecting career discovery, skill-gap diagnosis, time-adapted roadmaps, practical portfolio projects, progress tracking, and interview preparation in one workspace.

---

## Live Demo & Working Video

* **Working Project Screen Recording (Google Drive):** [Watch Demo Video on Google Drive](https://drive.google.com/file/d/1HxgAbZSVTdwe5oCMJubSmhsXm5yIYaE7/view?usp=sharing)
* **Live Hosted URL (Vercel):** [https://wayfinder-ai-career-platform.vercel.app](https://wayfinder-ai-career-platform.vercel.app)

---

## Problem Statement

Students exploring technology roles commonly run into three roadblocks:

1. **Scattered Resources:** Learners jump across disconnected tutorials and generic roadmaps without a single plan built around what they already know.
2. **Generic Career Advice:** Advice rarely accounts for a student's academic year, existing skills, undecided goals, or weekly time constraints during coursework and exams.
3. **Invisible Progress:** Learners spend months studying without clear visibility into remaining skill gaps, portfolio readiness, or next concrete actions.

## Proposed Solution

Wayfinder unifies the full student career loop into a transparent, profile-aware workflow:

* **Captures real student context** once during onboarding (including `"Not sure yet"` exploratory mode and realistic weekly bandwidth).
* **Combines deterministic domain modeling with server-side Gemini AI** (`gemini-3.5-flash-lite`) validated by Zod schemas—automatically falling back to a profile-aware deterministic engine if the API key is absent or unavailable.
* **Separates verified facts from practice guidance**—never pretending self-rated skills are externally certified or displaying fabricated placement guarantees.

---

## Key Features

1. **Student Onboarding & Editable Profile (`/onboarding`, `/profile`)**
   * Collects education level, degree, branch, academic year, experience level, interests, self-rated skills (`1–5`), target career (or `"Not sure yet"`), weekly learning hours, and target timeline.
   * Includes **1-click Demo Scenario Presets** covering the three official UnsaidTalks evaluation scenarios (Undecided 2nd-Year CS Student, Beginner Web to Full Stack, and AI/ML 10h/wk × 12-week Roadmap).
2. **Career Exploration & Matching (`/careers`)**
   * Ranks 7 tech career paths (*Software Developer, Full Stack Developer, AI/ML Engineer, Data Scientist, Cybersecurity Analyst, Cloud Engineer, UI/UX Designer*) against interests and weighted skill requirements, explaining why each fits.
   * Includes dedicated **Exploratory Mode** recommendations, future skill highlights, starter project suggestions, and interview prep previews for undecided students.
3. **Interactive Skill Assessment (`/assessment`)**
   * Generates a tailored 8-question beginner/intermediate MCQ check aligned to the student's target track and skills, computing quiz score %, verified skill signals, strengths, and areas to improve.
4. **AI-Powered Skill-Gap Analysis (`/skill-gap`)**
   * Compares existing skills (`Self-Reported` vs `Quiz-Checked`) against role targets via visual Recharts comparison bars, categorises missing skills by `Beginner`, `Intermediate`, or `Advanced` gap level and priority (`critical`, `important`, `optional`), and links curated free learning resources.
5. **Personalised Time-Adapted Roadmap (`/roadmap`)**
   * Generates week-by-week stages (`Weeks 1–3`, etc.) scaled to `weeklyHours × durationWeeks`, with learning objectives, topics, practical exercises, per-task time estimates, and interactive completion checkboxes synced to `localStorage`.
6. **Practical Projects Tracker (`/projects`)**
   * Recommends portfolio projects ranked by how many missing skills they close across `Beginner`, `Intermediate`, and `Advanced` tiers and 7 categories (`AI/ML`, `Web Development`, `Data Science`, `Cybersecurity`, `Cloud Computing`, `Software Engineering`, `UI/UX Design`), with Save, Status (`Not Started` / `In Progress` / `Completed`), and build-step checklists.
7. **Progress Dashboard (`/dashboard`)**
   * Tracks Role Skill Coverage %, Assessment score, Roadmap completion %, Completed/Active projects, recorded-activity streak, and actual weekly study hours via Recharts (`Skill Development Progress` & `Weekly Learning Activity`, showing honest empty states until activity is logged).
8. **AI Career Assistant & Interview Preparation Mode (`/assistant`)**
   * Context-aware career chat grounded in live student state, plus an **Interview Preparation** tab that generates beginner/intermediate questions for any target career and provides structured feedback (`Strengths`, `Areas to Improve`, `Suggested Topics to Revise Next`) with an explicit practice-guidance disclaimer.

---

## Technology Stack & Third-Party Services

| Layer | Technologies Used |
| :--- | :--- |
| **Framework** | Next.js `16.3.4` (App Router), React `19.2.8`, TypeScript `^5` |
| **Styling & UI** | Tailwind CSS `^4`, `Plus Jakarta Sans` & `JetBrains Mono` (`next/font/google`), `lucide-react` `^1.84.0`, `clsx`, `tailwind-merge`, `class-variance-authority` |
| **Visualisations** | `recharts` `^3.11.2` |
| **Validation** | `zod` `^4.6.7` |
| **AI SDK & Models** | `@google/genai` `^3.6.1` using Google Gemini (`gemini-3.5-flash-lite` primary with `gemini-3.1-flash-lite` backup) |
| **Persistence** | Browser `localStorage` (`wayfinder_state_v1`) synced via React `useSyncExternalStore` |
| **Development Tools** | Built with Google Antigravity, ESLint (`^9`), and Git |

---

## System Architecture & AI Integration

```text
Student Onboarding / Profile (/onboarding, /profile)
        │
        ▼  (persisted in localStorage via CareerProvider)
Career Exploration (/careers) ──► Skill Assessment Quiz (/assessment)
        │                                   │
        └───────────────┬───────────────────┘
                        ▼
     POST /api/ai/plan  (Server-Side Route Handler)
       ├── GEMINI_API_KEY configured ──► @google/genai (gemini-3.5-flash-lite) + OpenAPI Schema + Zod validation
       └── Key missing / timeout / error ──► Deterministic Fallback Engine (fallbackEngine.ts)
                        │
                        ▼
  Skill-Gap Analysis (/skill-gap) + Time-Adapted Roadmap (/roadmap) + Projects (/projects)
                        │
                        ▼
  AI Career Assistant & Interview Prep (/assistant -> POST /api/ai/assistant) + Progress Dashboard (/dashboard)
```

### How Gemini AI & Deterministic Fallback Work Together

* **Zero Client Secret Exposure:** `GEMINI_API_KEY` is read exclusively in server-side Route Handlers (`src/app/api/ai/plan/route.ts`, `src/app/api/ai/assistant/route.ts`) and `src/lib/ai/config.ts` (`server-only`). No `NEXT_PUBLIC_*` secret variables exist.
* **Structured Output & Validation:** Requests to Gemini enforce `responseMimeType: "application/json"` and OpenAPI `responseSchema`, then validate parsed output at runtime with Zod before hydrating UI state.
* **Automatic Model & Deterministic Fallback:** Calls attempt `GEMINI_MODEL` (`gemini-3.5-flash-lite`) with `gemini-3.1-flash-lite` backup (`22s` timeout). If the API key is missing or an upstream error occurs, Wayfinder executes `generateFallbackCareerPlan` / `assistantFallback.ts` and returns `source: "fallback"` with a reason string.
* **Transparent Attribution:** Every AI-driven view displays `AiSourceBadge` (`Gemini AI Tailored` vs `Smart Deterministic Fallback`) so evaluators always know how the output was generated.

---

## Screenshots

> Add captures of the live application in `docs/screenshots/` before final submission.

| Screen | Description |
| :--- | :--- |
| **Landing Page** | `[Placeholder: Add screenshot of /]` |
| **Career Exploration** | `[Placeholder: Add screenshot of /careers showing Undecided & ranked matches]` |
| **Skill-Gap & Roadmap** | `[Placeholder: Add screenshot of /skill-gap and /roadmap]` |
| **Progress Dashboard** | `[Placeholder: Add screenshot of /dashboard with Skill & Weekly Activity charts]` |
| **AI Assistant & Interview Prep** | `[Placeholder: Add screenshot of /assistant]` |

---

## Local Installation & Setup

### Prerequisites
* **Node.js** `20.19+` (tested on `v24.15.0`)
* **npm** (`11.x`)

### Steps
1. **Clone the repository:**
   ```bash
   git clone <your-public-github-repo-url>
   cd wayfinder
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Configure environment variables:**
   Copy `.env.example` to `.env.local`:
   ```powershell
   Copy-Item .env.example .env.local
   ```
   Open `.env.local` and set your Google AI Studio API key:
   ```ini
   AI_PROVIDER=gemini
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```
   *(Optional: If `GEMINI_API_KEY` is left blank, Wayfinder runs cleanly in deterministic fallback mode.)*
4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Project Structure

```text
src/
├── app/
│   ├── api/ai/
│   │   ├── assistant/route.ts    # Chat, interview generation & evaluation API
│   │   └── plan/route.ts         # Structured recommendations, skill-gap & roadmap API
│   ├── assessment/page.tsx       # 8-question interactive skill baseline quiz
│   ├── assistant/page.tsx        # AI Career Assistant & Interview Preparation tabs
│   ├── careers/page.tsx          # Ranked career exploration & undecided recommendations
│   ├── dashboard/page.tsx        # Central progress & Recharts analytics dashboard
│   ├── onboarding/page.tsx       # 3-step student onboarding wizard
│   ├── profile/page.tsx          # Editable profile, schedule & data reset
│   ├── projects/page.tsx         # Gap-matched projects catalog & tracker
│   ├── roadmap/page.tsx          # Time-adapted weekly roadmap & task checklist
│   ├── skill-gap/page.tsx        # Categorised skill gaps, chart & learning resources
│   ├── globals.css               # Tailwind v4 Navy/Amber theme tokens
│   ├── layout.tsx                # Google fonts & CareerProvider
│   └── page.tsx                  # Landing page with 1-click demo presets
├── components/
│   ├── assessment/SkillQuiz.tsx
│   ├── assistant/{CareerChatPanel,InterviewPrepPanel}.tsx
│   ├── careers/CareerCard.tsx
│   ├── dashboard/{DashboardOverview,SkillBaselineChart,WeeklyActivityChart}.tsx
│   ├── layout/AppShell.tsx
│   ├── onboarding/ProfileForm.tsx
│   ├── projects/ProjectCard.tsx
│   ├── roadmap/RoadmapTimeline.tsx
│   ├── shared/{AiSourceBadge,CareerProvider,EmptyStateGate}.tsx
│   └── ui/{badge,button,card,input,label,progress,separator}.tsx
├── data/{careers,demoProfile,projects,quizQuestions,skills}.ts
├── lib/
│   ├── ai/{assistantFallback,clientAssistant,clientPlan,config,gemini,provider,schemas}.ts
│   ├── assessment/scoring.ts
│   ├── recommendations/{fallbackEngine,planHydrator}.ts
│   ├── storage/careerStore.ts
│   └── utils.ts
└── types/career.ts
```

---

## Verification & Testing

Run static type checking, linting, and production compilation:

```bash
npx tsc --noEmit
npm run lint
npm run build
npm run start
```

Manual E2E verification checklist:
1. Launch `http://localhost:3000`, start onboarding or click a Demo Scenario preset.
2. Complete **Explore Careers** &rarr; **Skill Assessment** &rarr; **Skill Gap Analysis** &rarr; **My Roadmap** (check tasks) &rarr; **Projects** (save / complete) &rarr; **AI Assistant** (chat + Interview Prep) &rarr; **Dashboard** (log study hours).
3. Refresh the page (`F5`) and verify state persists via `localStorage`.
4. Confirm `Gemini AI Tailored` appears with a valid key and `Smart Deterministic Fallback` appears when `GEMINI_API_KEY` is omitted.

---

## Deploying to Vercel

1. Push this repository to a **public** GitHub repository (`.env.local` is gitignored via `.gitignore`).
2. Import the repository in [Vercel](https://vercel.com/new) (Framework Preset: **Next.js**).
3. Under **Project Settings &rarr; Environment Variables**, add:
   * `GEMINI_API_KEY` = `<your Google AI Studio key>`
   * `GEMINI_MODEL` = `gemini-3.5-flash-lite`
4. Click **Deploy** and test the deployed URL across onboarding, AI generation, and refresh persistence.
