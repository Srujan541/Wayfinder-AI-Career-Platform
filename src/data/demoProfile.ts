import { UNDECIDED_CAREER_ID, type CareerState, type StudentProfile } from "@/types/career";

export interface DemoPreset {
  id: string;
  label: string;
  badge: string;
  description: string;
  defaultRoute: "/careers" | "/dashboard";
  profile: StudentProfile;
}

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: "preset-undecided-ai",
    label: "Scenario A: Undecided 2nd-Year CS Student",
    badge: "Goal: Not Sure",
    description:
      "B.Tech CS (2nd Year) · Interests: AI & Problem Solving · Skills: Python, Basic Math",
    defaultRoute: "/careers",
    profile: {
      id: "demo-undecided-ai",
      name: "Aarav Sharma",
      educationLevel: "Undergraduate (B.Tech / B.E. / B.Sc)",
      degree: "B.Tech",
      branch: "Computer Science",
      academicYear: "2nd Year",
      experienceLevel: "beginner",
      interests: ["Artificial Intelligence", "Problem Solving"],
      selfRatedSkills: {
        Python: 3,
        "Basic Mathematics": 3,
      },
      targetCareerId: UNDECIDED_CAREER_ID,
      weeklyHours: 10,
      durationWeeks: 12,
      updatedAt: "2026-11-29T10:00:00.000Z",
    },
  },
  {
    id: "preset-fullstack-beginner",
    label: "Scenario B: Beginner Web -> Full Stack",
    badge: "Target: Full Stack",
    description:
      "Beginner developer with HTML, CSS & JavaScript aiming for Full Stack Developer.",
    defaultRoute: "/dashboard",
    profile: {
      id: "demo-fullstack-beginner",
      name: "Diya Nair",
      educationLevel: "Undergraduate (B.Tech / B.E. / B.Sc)",
      degree: "B.Tech",
      branch: "Information Technology",
      academicYear: "3rd Year",
      experienceLevel: "beginner",
      interests: ["Web Development", "UI/UX & Product Design"],
      selfRatedSkills: {
        HTML: 4,
        CSS: 3,
        JavaScript: 3,
      },
      targetCareerId: "full-stack-developer",
      weeklyHours: 12,
      durationWeeks: 12,
      updatedAt: "2026-11-29T10:00:00.000Z",
    },
  },
  {
    id: "preset-aiml-roadmap",
    label: "Scenario C: AI/ML Engineer (10h/wk · 12w)",
    badge: "Target: AI/ML",
    description:
      "Python & Basic Mathematics foundation with 10 hours/week across a 12-week target.",
    defaultRoute: "/dashboard",
    profile: {
      id: "demo-aiml-roadmap",
      name: "Rohan Verma",
      educationLevel: "Undergraduate (B.Tech / B.E. / B.Sc)",
      degree: "B.Tech",
      branch: "Computer Science",
      academicYear: "2nd Year",
      experienceLevel: "beginner",
      interests: ["Artificial Intelligence", "Data & Analytics"],
      selfRatedSkills: {
        Python: 3,
        "Basic Mathematics": 3,
      },
      targetCareerId: "ai-ml-engineer",
      weeklyHours: 10,
      durationWeeks: 12,
      updatedAt: "2026-11-29T10:00:00.000Z",
    },
  },
];

export function createInitialCareerState(profile: StudentProfile | null = null): CareerState {
  return {
    version: 1,
    profile,
    assessment: null,
    aiInsights: null,
    skillGap: null,
    roadmap: [],
    roadmapSource: null,
    projects: [],
    weeklyActivity: [
      { weekLabel: "W1", hoursLogged: 0, tasksCompleted: 0 },
      { weekLabel: "W2", hoursLogged: 0, tasksCompleted: 0 },
      { weekLabel: "W3", hoursLogged: 0, tasksCompleted: 0 },
      { weekLabel: "W4", hoursLogged: 0, tasksCompleted: 0 },
    ],
    activityDates: [],
    chatHistory: [],
    interviewPractice: null,
  };
}
