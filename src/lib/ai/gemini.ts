import "server-only";
import { GoogleGenAI, Type, type Schema } from "@google/genai";
import { z } from "zod";
import { getCareerById } from "@/data/careers";
import type { AIProvider, PlanGenerationContext } from "@/lib/ai/provider";
import {
  AIPlanPayloadSchema,
  AssistantChatResponseSchema,
  InterviewEvaluationResponseSchema,
  InterviewQuestionsResponseSchema,
  type AIPlanPayload,
  type AssistantChatRequest,
  type AssistantChatResponse,
  type InterviewEvaluateRequest,
  type InterviewEvaluationResponse,
  type InterviewGenerateRequest,
  type InterviewQuestionsResponse,
} from "@/lib/ai/schemas";
import { UNDECIDED_CAREER_ID } from "@/types/career";

const GEMINI_TIMEOUT_MS = 22000;
const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
const BACKUP_GEMINI_MODELS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];

async function generateGeminiJson<T>(options: {
  prompt: string;
  responseSchema: Schema;
  zodSchema: z.ZodType<T>;
  temperature?: number;
}): Promise<T> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const configuredModel = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  const candidateModels = Array.from(
    new Set([configuredModel, ...BACKUP_GEMINI_MODELS])
  );
  const ai = new GoogleGenAI({ apiKey });

  let lastError: unknown = null;

  for (const model of candidateModels) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: options.prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: options.responseSchema,
          temperature: options.temperature ?? 0.25,
          httpOptions: { timeout: GEMINI_TIMEOUT_MS },
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) {
        throw new Error(`Gemini (${model}) returned an empty response`);
      }

      const parsedJson = JSON.parse(rawText);
      const validated = options.zodSchema.safeParse(parsedJson);
      if (!validated.success) {
        throw new Error(
          `Gemini JSON failed schema validation: ${validated.error.issues[0]?.message ?? "invalid shape"}`
        );
      }

      return validated.data;
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("All candidate Gemini models failed");
}

const PLAN_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    recommendedCareers: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          careerId: { type: Type.STRING },
          title: { type: Type.STRING },
          fitLabel: {
            type: Type.STRING,
            format: "enum",
            enum: ["Strong Fit", "Good Fit", "Exploratory"],
          },
          whyItMatches: { type: Type.STRING },
          nextStep: { type: Type.STRING },
        },
        required: ["careerId", "title", "fitLabel", "whyItMatches", "nextStep"],
      },
    },
    strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
    weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
    identifiedGapSummary: { type: Type.STRING },
    gapExplanation: { type: Type.STRING },
    recommendedNextAction: { type: Type.STRING },
    skillGuidance: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          skill: { type: Type.STRING },
          gapLevel: {
            type: Type.STRING,
            format: "enum",
            enum: ["Beginner", "Intermediate", "Advanced"],
          },
          priority: {
            type: Type.STRING,
            format: "enum",
            enum: ["critical", "important", "optional"],
          },
          reason: { type: Type.STRING },
        },
        required: ["skill", "gapLevel", "priority", "reason"],
      },
    },
    roadmapStages: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          weekRange: { type: Type.STRING },
          learningFocus: { type: Type.STRING },
          title: { type: Type.STRING },
          objectives: { type: Type.ARRAY, items: { type: Type.STRING } },
          topics: { type: Type.ARRAY, items: { type: Type.STRING } },
          activities: { type: Type.ARRAY, items: { type: Type.STRING } },
          exercises: { type: Type.ARRAY, items: { type: Type.STRING } },
          estimatedHours: { type: Type.NUMBER },
          tasks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING },
                estimatedMinutes: { type: Type.NUMBER },
              },
              required: ["label", "estimatedMinutes"],
            },
          },
        },
        required: [
          "weekRange",
          "learningFocus",
          "title",
          "objectives",
          "topics",
          "activities",
          "exercises",
          "estimatedHours",
          "tasks",
        ],
      },
    },
    recommendedProjects: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          difficulty: {
            type: Type.STRING,
            format: "enum",
            enum: ["Beginner", "Intermediate", "Advanced"],
          },
          skillsCovered: { type: Type.ARRAY, items: { type: Type.STRING } },
          technologies: { type: Type.ARRAY, items: { type: Type.STRING } },
          description: { type: Type.STRING },
          expectedOutcome: { type: Type.STRING },
          steps: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: [
          "title",
          "difficulty",
          "skillsCovered",
          "technologies",
          "description",
          "expectedOutcome",
          "steps",
        ],
      },
    },
    practicalNextSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: [
    "recommendedCareers",
    "strengths",
    "weaknesses",
    "identifiedGapSummary",
    "gapExplanation",
    "recommendedNextAction",
    "skillGuidance",
    "roadmapStages",
    "recommendedProjects",
    "practicalNextSteps",
  ],
};

const CHAT_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    reply: { type: Type.STRING },
    suggestedFollowUps: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: ["reply", "suggestedFollowUps"],
};

const INTERVIEW_QUESTIONS_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          question: { type: Type.STRING },
          difficulty: {
            type: Type.STRING,
            format: "enum",
            enum: ["Beginner", "Intermediate"],
          },
          focusTopic: { type: Type.STRING },
          hint: { type: Type.STRING },
        },
        required: ["id", "question", "difficulty", "focusTopic", "hint"],
      },
    },
  },
  required: ["questions"],
};

const INTERVIEW_EVAL_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    feedbackSummary: { type: Type.STRING },
    strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
    improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
    reviseNext: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: ["feedbackSummary", "strengths", "improvements", "reviseNext"],
};

function buildPlanPrompt(context: PlanGenerationContext): string {
  const { profile, assessment, rankedCareers, baselineGap } = context;
  const targetTitle =
    profile.targetCareerId === UNDECIDED_CAREER_ID
      ? `Undecided (Top candidate: ${rankedCareers[0]?.career.title})`
      : getCareerById(profile.targetCareerId)?.title ?? profile.targetCareerId;

  const compactInput = {
    student: {
      education: `${profile.degree} ${profile.branch}, ${profile.academicYear}`,
      educationLevel: profile.educationLevel,
      experienceLevel: profile.experienceLevel,
      interests: profile.interests,
      selfRatedSkills: profile.selfRatedSkills,
      careerGoal: targetTitle,
      weeklyHours: profile.weeklyHours,
      durationWeeks: profile.durationWeeks,
    },
    assessmentSummary: assessment
      ? {
          quizScorePct: assessment.quizScorePct,
          verifiedSignals: assessment.verifiedSignals,
          strengths: assessment.strengths,
          weaknesses: assessment.weaknesses,
        }
      : null,
    topDeterministicMatches: rankedCareers.slice(0, 3).map((rec) => ({
      careerId: rec.career.id,
      title: rec.career.title,
      matchScore: rec.matchScore,
    })),
    baselineSkillGap: {
      targetCareerId: baselineGap.careerId,
      existingSkills: baselineGap.existingSkills.map(
        (s) => `${s.skill} (${s.currentLevel}/${s.requiredLevel})`
      ),
      missingSkills: baselineGap.missingSkills.map(
        (m) => `${m.skill} (${m.priority}, ${m.currentLevel}/${m.requiredLevel})`
      ),
    },
  };

  return [
    "You are Wayfinder, an expert technical career mentor for university students.",
    "Return strictly grounded, realistic, non-generic career guidance JSON matching the schema.",
    "Rules:",
    "1. Do NOT invent fake placement guarantees or claim self-reported skills are externally certified.",
    "2. Use exact careerId slugs from topDeterministicMatches (return 2-3 recommendedCareers).",
    `3. Divide roadmapStages into 3-4 stages covering all ${profile.durationWeeks} weeks cleanly (e.g., Weeks 1-3, Weeks 4-6, ...), scale estimatedHours proportionally to ${profile.weeklyHours} hrs/week, and include 2-4 tasks per stage.`,
    "4. Keep strengths/weaknesses to 2-4 concise items, practicalNextSteps to 2-4 items, and skillGuidance to at most 8 items.",
    "5. Recommend 2-3 practical projects that directly close the student's top missing skills.",
    `Student context:\n${JSON.stringify(compactInput, null, 2)}`,
  ].join("\n\n");
}

export class GeminiCareerProvider implements AIProvider {
  readonly name = "gemini";

  async generateCareerPlan(
    context: PlanGenerationContext
  ): Promise<AIPlanPayload> {
    return generateGeminiJson({
      prompt: buildPlanPrompt(context),
      responseSchema: PLAN_RESPONSE_SCHEMA,
      zodSchema: AIPlanPayloadSchema,
      temperature: 0.25,
    });
  }

  async generateAssistantReply(
    req: AssistantChatRequest
  ): Promise<AssistantChatResponse> {
    const careerTitle =
      req.profile.targetCareerId === UNDECIDED_CAREER_ID
        ? "Not sure yet (Exploring)"
        : getCareerById(req.profile.targetCareerId)?.title ??
          req.profile.targetCareerId;

    const prompt = [
      "You are Wayfinder, a concise, practical career development companion for students.",
      "Always personalize your answer to the student's actual profile, skill gaps, roadmap, assessment, and saved projects.",
      "Rules:",
      "- Never give generic textbook fluff when you can reference their actual skills, weekly hours, or gaps.",
      "- Never fabricate employment or placement probabilities.",
      "- Keep replies well-structured, crisp, and actionable (120–240 words).",
      `Student Context:\n${JSON.stringify(
        {
          name: req.profile.name,
          education: `${req.profile.degree} ${req.profile.branch}, ${req.profile.academicYear}`,
          experienceLevel: req.profile.experienceLevel,
          careerGoal: careerTitle,
          interests: req.profile.interests,
          selfRatedSkills: req.profile.selfRatedSkills,
          weeklyHours: req.profile.weeklyHours,
          durationWeeks: req.profile.durationWeeks,
          assessment: req.assessment
            ? {
                quizScorePct: req.assessment.quizScorePct,
                strengths: req.assessment.strengths,
                weaknesses: req.assessment.weaknesses,
              }
            : null,
          skillGap: req.skillGap ?? null,
          roadmapSummary: req.roadmapSummary ?? null,
          projectsSummary: req.projectsSummary ?? [],
        },
        null,
        2
      )}`,
      `Recent Conversation:\n${JSON.stringify(req.chatHistory ?? [], null, 2)}`,
      `Student Question: ${req.message}`,
    ].join("\n\n");

    return generateGeminiJson({
      prompt,
      responseSchema: CHAT_RESPONSE_SCHEMA,
      zodSchema: AssistantChatResponseSchema,
      temperature: 0.35,
    });
  }

  async generateInterviewQuestions(
    req: InterviewGenerateRequest
  ): Promise<InterviewQuestionsResponse> {
    const career = getCareerById(req.careerId);
    const prompt = [
      "You are a technical interviewer preparing a student for entry-level opportunities.",
      `Generate 4 distinct, realistic ${req.difficulty}-level technical and career interview questions for ${career?.title ?? req.careerId}.`,
      "Tailor at least 1–2 questions to the student's existing skills or projects while testing core concepts for this career.",
      `Career Focus Topics: ${JSON.stringify(career?.interviewPrep.coreTopics ?? [])}`,
      `Student Profile: ${JSON.stringify({
        education: `${req.profile.degree} ${req.profile.branch}, ${req.profile.academicYear}`,
        skills: req.profile.selfRatedSkills,
        projects: req.projectsSummary ?? [],
      })}`,
    ].join("\n\n");

    const generated = await generateGeminiJson({
      prompt,
      responseSchema: INTERVIEW_QUESTIONS_SCHEMA,
      zodSchema: InterviewQuestionsResponseSchema,
      temperature: 0.35,
    });

    // Guarantee globally unique IDs server-side so questions never collide across batches
    const batchId = crypto.randomUUID().slice(0, 8);
    return {
      questions: generated.questions.map((q, idx) => ({
        ...q,
        id: `${req.careerId}-${req.difficulty.toLowerCase()}-${batchId}-${idx + 1}`,
        difficulty: req.difficulty,
      })),
    };
  }

  async evaluateInterviewAnswer(
    req: InterviewEvaluateRequest
  ): Promise<InterviewEvaluationResponse> {
    const career = getCareerById(req.careerId);
    const prompt = [
      "You are a constructive technical interview coach evaluating a student's practice answer.",
      "CRITICAL INSTRUCTION: Evaluate ONLY against the exact interview question provided inside <EXACT_QUESTION> below. Do NOT evaluate against any other question, framework, or assumed prompt.",
      "Be honest, encouraging, and specific—point out missing technical precision without pretending this guarantees hiring.",
      `Target Career: ${career?.title ?? req.careerId}`,
      `Difficulty Level: ${req.difficulty}`,
      `Focus Topic: ${req.focusTopic}`,
      `<EXACT_QUESTION id="${req.questionId}">\n${req.question}\n</EXACT_QUESTION>`,
      `<STUDENT_ANSWER>\n${req.userAnswer}\n</STUDENT_ANSWER>`,
      `Student Skills Context: ${JSON.stringify(req.profile.selfRatedSkills)}`,
    ].join("\n\n");

    return generateGeminiJson({
      prompt,
      responseSchema: INTERVIEW_EVAL_SCHEMA,
      zodSchema: InterviewEvaluationResponseSchema,
      temperature: 0.25,
    });
  }
}

export const geminiProvider = new GeminiCareerProvider();
