import type {
  AssistantChatResponse,
  InterviewEvaluationResponse,
  InterviewQuestionsResponse,
} from "@/lib/ai/schemas";
import type { CareerState, ChatMessage, ResponseSource } from "@/types/career";

export function buildChatMessage(params: {
  role: "user" | "assistant";
  content: string;
  source?: ResponseSource;
  fallbackReason?: string;
}): ChatMessage {
  return {
    id: `${params.role}-${crypto.randomUUID()}`,
    role: params.role,
    content: params.content,
    createdAt: new Date().toISOString(),
    source: params.source,
    fallbackReason: params.fallbackReason,
  };
}

async function postAssistant<T>(payload: unknown): Promise<T> {
  const response = await fetch("/api/ai/assistant", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let message = "Assistant request failed.";
    try {
      const err = (await response.json()) as { error?: string };
      if (err?.error) message = err.error;
    } catch {
      // ignore parse errors
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}

export async function sendCareerChat(
  message: string,
  state: CareerState
): Promise<AssistantChatResponse & { source: ResponseSource; fallbackReason?: string }> {
  if (!state.profile) {
    throw new Error("Profile is required before chatting with the assistant.");
  }

  const totalTasks = state.roadmap.reduce((acc, s) => acc + s.tasks.length, 0);
  const completedTasks = state.roadmap.reduce(
    (acc, s) => acc + s.tasks.filter((t) => t.completed).length,
    0
  );
  const activeStage =
    state.roadmap.find((s) => s.tasks.some((t) => !t.completed)) ??
    state.roadmap[0];

  return postAssistant({
    mode: "chat",
    message,
    profile: state.profile,
    assessment: state.assessment,
    skillGap: state.skillGap
      ? {
          careerId: state.skillGap.careerId,
          readinessPct: state.skillGap.readinessPct,
          identifiedGapSummary: state.skillGap.identifiedGapSummary,
          existingSkills: state.skillGap.existingSkills.map((e) => e.skill),
          missingSkills: state.skillGap.missingSkills.map((m) => ({
            skill: m.skill,
            priority: m.priority,
            gapLevel: m.gapLevel,
          })),
        }
      : null,
    roadmapSummary:
      state.roadmap.length > 0
        ? {
            totalStages: state.roadmap.length,
            completedTasks,
            totalTasks,
            currentStageTitle: activeStage?.title,
            currentStageTopics: activeStage?.topics,
          }
        : null,
    projectsSummary: state.projects.slice(0, 6).map((p) => ({
      title: p.title,
      difficulty: p.difficulty,
      status: p.status,
      skillsCovered: p.skillsCovered,
    })),
    chatHistory: state.chatHistory.slice(-8).map((msg) => ({
      role: msg.role,
      content: msg.content,
    })),
  });
}

export async function requestInterviewQuestions(
  careerId: string,
  difficulty: "Beginner" | "Intermediate",
  state: CareerState
): Promise<
  InterviewQuestionsResponse & { source: ResponseSource; fallbackReason?: string }
> {
  if (!state.profile) {
    throw new Error("Profile is required before generating interview questions.");
  }

  return postAssistant({
    mode: "interview_generate",
    careerId,
    difficulty,
    profile: state.profile,
    projectsSummary: state.projects
      .filter((p) => p.saved || p.status !== "not_started")
      .slice(0, 4)
      .map((p) => ({
        title: p.title,
        difficulty: p.difficulty,
        status: p.status,
        skillsCovered: p.skillsCovered,
      })),
  });
}

export async function submitInterviewAnswer(params: {
  careerId: string;
  difficulty: "Beginner" | "Intermediate";
  questionId: string;
  question: string;
  focusTopic: string;
  userAnswer: string;
  state: CareerState;
}): Promise<
  InterviewEvaluationResponse & {
    evaluatedQuestionId: string;
    evaluatedQuestion: string;
    careerId: string;
    difficulty: "Beginner" | "Intermediate";
    source: ResponseSource;
    fallbackReason?: string;
  }
> {
  if (!params.state.profile) {
    throw new Error("Profile is required before evaluating answers.");
  }
  if (!params.questionId.trim() || !params.question.trim()) {
    throw new Error("Please select a valid interview question before submitting.");
  }

  return postAssistant({
    mode: "interview_evaluate",
    careerId: params.careerId,
    difficulty: params.difficulty,
    questionId: params.questionId,
    question: params.question,
    focusTopic: params.focusTopic,
    userAnswer: params.userAnswer,
    profile: params.state.profile,
  });
}
