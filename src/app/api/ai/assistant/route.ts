import { NextResponse } from "next/server";
import { getCareerById } from "@/data/careers";
import {
  evaluateInterviewAnswerFallback,
  generateChatFallbackReply,
  generateInterviewQuestionsFallback,
} from "@/lib/ai/assistantFallback";
import { getAIServerConfigStatus } from "@/lib/ai/config";
import { geminiProvider } from "@/lib/ai/gemini";
import { AssistantRequestSchema } from "@/lib/ai/schemas";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = AssistantRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid assistant request payload.",
        details: parsed.error.issues[0]?.message,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;

  if (
    (data.mode === "interview_generate" || data.mode === "interview_evaluate") &&
    !getCareerById(data.careerId)
  ) {
    return NextResponse.json(
      {
        error: `Unknown target career "${data.careerId}". Please select a valid career path.`,
      },
      { status: 400 }
    );
  }

  const aiStatus = getAIServerConfigStatus();

  if (aiStatus.isApiKeyConfigured) {
    try {
      if (data.mode === "chat") {
        const result = await geminiProvider.generateAssistantReply(data);
        return NextResponse.json({ source: "ai", ...result }, { status: 200 });
      }
      if (data.mode === "interview_generate") {
        const result = await geminiProvider.generateInterviewQuestions(data);
        return NextResponse.json({ source: "ai", ...result }, { status: 200 });
      }
      const result = await geminiProvider.evaluateInterviewAnswer(data);
      return NextResponse.json(
        {
          source: "ai",
          evaluatedQuestionId: data.questionId,
          evaluatedQuestion: data.question,
          careerId: data.careerId,
          difficulty: data.difficulty,
          ...result,
        },
        { status: 200 }
      );
    } catch (error) {
      const reason =
        error instanceof Error ? error.message : "Gemini API unavailable";
      console.warn("[Wayfinder Assistant] Falling back:", reason);
      return buildFallbackResponse(
        data,
        "Gemini service unavailable or returned invalid JSON; answered via deterministic profile engine."
      );
    }
  }

  return buildFallbackResponse(
    data,
    "GEMINI_API_KEY is not configured in .env.local; using Wayfinder's profile-grounded fallback."
  );
}

function buildFallbackResponse(
  data: ReturnType<typeof AssistantRequestSchema.parse>,
  fallbackReason: string
) {
  if (data.mode === "chat") {
    return NextResponse.json(
      {
        source: "fallback",
        fallbackReason,
        ...generateChatFallbackReply(data),
      },
      { status: 200 }
    );
  }

  if (data.mode === "interview_generate") {
    return NextResponse.json(
      {
        source: "fallback",
        fallbackReason,
        ...generateInterviewQuestionsFallback(data),
      },
      { status: 200 }
    );
  }

  return NextResponse.json(
    {
      source: "fallback",
      fallbackReason,
      evaluatedQuestionId: data.questionId,
      evaluatedQuestion: data.question,
      careerId: data.careerId,
      difficulty: data.difficulty,
      ...evaluateInterviewAnswerFallback(data),
    },
    { status: 200 }
  );
}
