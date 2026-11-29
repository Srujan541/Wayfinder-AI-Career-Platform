import { z } from "zod";

export const StudentProfileSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  educationLevel: z.string().min(1),
  degree: z.string().min(1),
  branch: z.string().min(1),
  academicYear: z.string().min(1),
  experienceLevel: z.enum(["beginner", "intermediate", "advanced"]),
  interests: z.array(z.string()).min(1),
  selfRatedSkills: z.record(z.string(), z.number().min(1).max(5)),
  targetCareerId: z.string().min(1),
  weeklyHours: z.number().min(1).max(60),
  durationWeeks: z.number().min(2).max(52),
  updatedAt: z.string(),
});

export const AssessmentResultSchema = z
  .object({
    completedAt: z.string(),
    quizScorePct: z.number().min(0).max(100),
    questionsAnswered: z.number().min(0),
    verifiedSignals: z.record(z.string(), z.enum(["low", "moderate", "solid"])),
    strengths: z.array(z.string()),
    weaknesses: z.array(z.string()),
    notes: z.string(),
  })
  .nullable()
  .optional();

export const PlanRequestSchema = z.object({
  profile: StudentProfileSchema,
  assessment: AssessmentResultSchema,
});

export const AIPlanPayloadSchema = z.object({
  recommendedCareers: z
    .array(
      z.object({
        careerId: z.string().min(1),
        title: z.string().min(1),
        fitLabel: z.enum(["Strong Fit", "Good Fit", "Exploratory"]),
        whyItMatches: z.string().min(1),
        nextStep: z.string().min(1),
      })
    )
    .min(1)
    .max(4),
  strengths: z.array(z.string().min(1)).min(1).max(6),
  weaknesses: z.array(z.string().min(1)).min(1).max(6),
  identifiedGapSummary: z.string().min(1),
  gapExplanation: z.string().min(1),
  recommendedNextAction: z.string().min(1),
  skillGuidance: z
    .array(
      z.object({
        skill: z.string().min(1),
        gapLevel: z.enum(["Beginner", "Intermediate", "Advanced"]),
        priority: z.enum(["critical", "important", "optional"]),
        reason: z.string().min(1),
      })
    )
    .max(12),
  roadmapStages: z
    .array(
      z.object({
        weekRange: z.string().min(1),
        learningFocus: z.string().min(1),
        title: z.string().min(1),
        objectives: z.array(z.string().min(1)).min(1).max(5),
        topics: z.array(z.string().min(1)).min(1).max(6),
        activities: z.array(z.string().min(1)).min(1).max(5),
        exercises: z.array(z.string().min(1)).min(1).max(5),
        estimatedHours: z.number().min(1).max(200),
        tasks: z
          .array(
            z.object({
              label: z.string().min(1),
              estimatedMinutes: z.number().min(15).max(1200),
            })
          )
          .min(1)
          .max(6),
      })
    )
    .min(2)
    .max(6),
  recommendedProjects: z
    .array(
      z.object({
        title: z.string().min(1),
        difficulty: z.enum(["Beginner", "Intermediate", "Advanced"]),
        skillsCovered: z.array(z.string().min(1)).min(1),
        technologies: z.array(z.string().min(1)).min(1),
        description: z.string().min(1),
        expectedOutcome: z.string().min(1),
        steps: z.array(z.string().min(1)).min(2).max(6),
      })
    )
    .min(1)
    .max(4),
  practicalNextSteps: z.array(z.string().min(1)).min(2).max(5),
});

export type AIPlanPayload = z.infer<typeof AIPlanPayloadSchema>;
export type PlanRequestInput = z.infer<typeof PlanRequestSchema>;

const CompactSkillGapSchema = z
  .object({
    careerId: z.string(),
    readinessPct: z.number(),
    identifiedGapSummary: z.string(),
    existingSkills: z.array(z.string()),
    missingSkills: z.array(
      z.object({
        skill: z.string(),
        priority: z.string(),
        gapLevel: z.string().optional(),
      })
    ),
  })
  .nullable()
  .optional();

const CompactRoadmapSummarySchema = z
  .object({
    totalStages: z.number(),
    completedTasks: z.number(),
    totalTasks: z.number(),
    currentStageTitle: z.string().optional(),
    currentStageTopics: z.array(z.string()).optional(),
  })
  .nullable()
  .optional();

const CompactProjectSummarySchema = z
  .array(
    z.object({
      title: z.string(),
      difficulty: z.string(),
      status: z.string(),
      skillsCovered: z.array(z.string()),
    })
  )
  .optional();

export const AssistantChatRequestSchema = z.object({
  mode: z.literal("chat"),
  message: z.string().trim().min(1).max(2000),
  profile: StudentProfileSchema,
  assessment: AssessmentResultSchema,
  skillGap: CompactSkillGapSchema,
  roadmapSummary: CompactRoadmapSummarySchema,
  projectsSummary: CompactProjectSummarySchema,
  chatHistory: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string(),
      })
    )
    .max(12)
    .optional(),
});

export const InterviewGenerateRequestSchema = z.object({
  mode: z.literal("interview_generate"),
  careerId: z.string().min(1),
  difficulty: z.enum(["Beginner", "Intermediate"]),
  profile: StudentProfileSchema,
  projectsSummary: CompactProjectSummarySchema,
});

export const InterviewEvaluateRequestSchema = z.object({
  mode: z.literal("interview_evaluate"),
  careerId: z.string().trim().min(1),
  difficulty: z.enum(["Beginner", "Intermediate"]),
  questionId: z.string().trim().min(1, "Missing questionId"),
  question: z.string().trim().min(5, "Missing interview question"),
  focusTopic: z.string().trim().min(1, "Missing focusTopic"),
  userAnswer: z.string().trim().min(5).max(3000),
  profile: StudentProfileSchema,
});

export const AssistantRequestSchema = z.discriminatedUnion("mode", [
  AssistantChatRequestSchema,
  InterviewGenerateRequestSchema,
  InterviewEvaluateRequestSchema,
]);

export const AssistantChatResponseSchema = z.object({
  reply: z.string().min(1),
  suggestedFollowUps: z.array(z.string().min(1)).min(1).max(4),
});

export const InterviewQuestionsResponseSchema = z.object({
  questions: z
    .array(
      z.object({
        id: z.string().min(1),
        question: z.string().min(1),
        difficulty: z.enum(["Beginner", "Intermediate"]),
        focusTopic: z.string().min(1),
        hint: z.string().min(1),
      })
    )
    .min(3)
    .max(5),
});

export const InterviewEvaluationResponseSchema = z.object({
  feedbackSummary: z.string().min(1),
  strengths: z.array(z.string().min(1)).min(1).max(4),
  improvements: z.array(z.string().min(1)).min(1).max(4),
  reviseNext: z.array(z.string().min(1)).min(1).max(4),
});

export type AssistantChatRequest = z.infer<typeof AssistantChatRequestSchema>;
export type InterviewGenerateRequest = z.infer<typeof InterviewGenerateRequestSchema>;
export type InterviewEvaluateRequest = z.infer<typeof InterviewEvaluateRequestSchema>;
export type AssistantChatResponse = z.infer<typeof AssistantChatResponseSchema>;
export type InterviewQuestionsResponse = z.infer<typeof InterviewQuestionsResponseSchema>;
export type InterviewEvaluationResponse = z.infer<typeof InterviewEvaluationResponseSchema>;
