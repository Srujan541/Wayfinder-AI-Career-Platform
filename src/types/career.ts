export const UNDECIDED_CAREER_ID = "undecided";

export type ExperienceLevel = "beginner" | "intermediate" | "advanced";

export type SkillPriority = "critical" | "important" | "optional";

export type ProficiencySignal = "low" | "moderate" | "solid";

export type ProjectDifficulty = "Beginner" | "Intermediate" | "Advanced";

export type ProjectStatus = "not_started" | "in_progress" | "completed";

export type ResponseSource = "ai" | "fallback";

export interface StudentProfile {
  id: string;
  name: string;
  educationLevel: string;
  degree: string;
  branch: string;
  academicYear: string;
  experienceLevel: ExperienceLevel;
  interests: string[];
  selfRatedSkills: Record<string, number>;
  targetCareerId: string; // Either a CareerPath.id or UNDECIDED_CAREER_ID
  weeklyHours: number;
  durationWeeks: number;
  updatedAt: string;
}

export interface CareerRequiredSkill {
  name: string;
  minLevel: number;
  priority: SkillPriority;
}

export interface CareerInterviewPrep {
  coreTopics: string[];
  sampleQuestions: string[];
  portfolioTip: string;
}

export interface CareerPath {
  id: string;
  title: string;
  tagline: string;
  description: string;
  requiredSkills: CareerRequiredSkill[];
  technologies: string[];
  progressionSummary: string[];
  interestTags: string[];
  interviewPrep: CareerInterviewPrep;
}

export interface CareerMatchRecommendation {
  career: CareerPath;
  matchScore: number;
  fitLabel: "Strong Fit" | "Good Fit" | "Exploratory";
  reasons: string[];
  matchedSkills: string[];
  missingTopSkills: string[];
}

export interface AssessmentResult {
  completedAt: string;
  quizScorePct: number;
  questionsAnswered: number;
  verifiedSignals: Record<string, ProficiencySignal>;
  strengths: string[];
  weaknesses: string[];
  notes: string;
}

export interface SkillMatch {
  skill: string;
  currentLevel: number;
  requiredLevel: number;
  signal: "self_reported" | "quiz_checked";
}

export type GapLevel = "Beginner" | "Intermediate" | "Advanced";

export interface SkillGapItem {
  skill: string;
  currentLevel: number;
  requiredLevel: number;
  gapLevel?: GapLevel;
  priority: SkillPriority;
  reason?: string;
  suggestedResources: { title: string; url: string }[];
}

export interface SkillGapAnalysis {
  careerId: string;
  existingSkills: SkillMatch[];
  missingSkills: SkillGapItem[];
  identifiedGapSummary: string;
  readinessPct: number;
  summaryExplanation: string;
  recommendedNextAction: string;
  source: ResponseSource;
}

export interface RoadmapTask {
  id: string;
  label: string;
  estimatedMinutes?: number;
  completed: boolean;
}

export interface RoadmapStage {
  id: string;
  weekRange: string;
  learningFocus: string;
  title: string;
  objectives: string[];
  topics: string[];
  activities: string[];
  exercises: string[];
  tasks: RoadmapTask[];
  estimatedHours: number;
}

export interface ProjectRecommendation {
  id: string;
  title: string;
  category?: string;
  difficulty: ProjectDifficulty;
  estimatedDuration?: string;
  skillsCovered: string[];
  technologies: string[];
  description: string;
  expectedOutcome: string;
  steps: string[];
  completedSteps?: string[];
  saved?: boolean;
  status: ProjectStatus;
}

export interface WeeklyActivityEntry {
  weekLabel: string;
  hoursLogged: number;
  tasksCompleted: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  source?: ResponseSource;
  fallbackReason?: string;
}

export interface InterviewQuestionItem {
  id: string;
  question: string;
  difficulty: "Beginner" | "Intermediate";
  focusTopic: string;
  hint: string;
}

export interface InterviewEvaluation {
  questionId: string;
  question: string;
  userAnswer: string;
  feedbackSummary: string;
  strengths: string[];
  improvements: string[];
  reviseNext: string[];
  source: ResponseSource;
  fallbackReason?: string;
  evaluatedAt: string;
}

export interface InterviewPracticeState {
  careerId: string;
  difficulty: "Beginner" | "Intermediate";
  questions: InterviewQuestionItem[];
  source?: ResponseSource;
  fallbackReason?: string;
  evaluations: Record<string, InterviewEvaluation>;
}

export interface AIRecommendedCareerItem {
  careerId: string;
  title: string;
  fitLabel: "Strong Fit" | "Good Fit" | "Exploratory";
  whyItMatches: string;
  nextStep: string;
}

export interface AIRecommendationInsights {
  recommendedCareers: AIRecommendedCareerItem[];
  strengths: string[];
  weaknesses: string[];
  practicalNextSteps: string[];
  generatedAt: string;
  source: ResponseSource;
  fallbackReason?: string;
}

export interface CareerState {
  version: number;
  profile: StudentProfile | null;
  assessment: AssessmentResult | null;
  aiInsights?: AIRecommendationInsights | null;
  skillGap: SkillGapAnalysis | null;
  roadmap: RoadmapStage[];
  roadmapSource: ResponseSource | null;
  projects: ProjectRecommendation[];
  weeklyActivity: WeeklyActivityEntry[];
  activityDates?: string[];
  chatHistory: ChatMessage[];
  interviewPractice?: InterviewPracticeState | null;
}
