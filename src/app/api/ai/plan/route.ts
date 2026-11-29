import { NextResponse } from "next/server";
import { getAIServerConfigStatus } from "@/lib/ai/config";
import { geminiProvider } from "@/lib/ai/gemini";
import { PlanRequestSchema } from "@/lib/ai/schemas";
import { computeSkillGap, rankCareersForStudent } from "@/lib/assessment/scoring";
import { generateFallbackCareerPlan } from "@/lib/recommendations/fallbackEngine";
import { hydratePlanPayload } from "@/lib/recommendations/planHydrator";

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

  const parsed = PlanRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid student profile or assessment payload.",
        details: parsed.error.issues[0]?.message,
      },
      { status: 400 }
    );
  }

  const { profile, assessment = null } = parsed.data;
  const aiStatus = getAIServerConfigStatus();

  if (aiStatus.isApiKeyConfigured) {
    try {
      const rankedCareers = rankCareersForStudent(profile, assessment);
      const baselineGap = computeSkillGap(
        profile,
        profile.targetCareerId,
        assessment
      );
      const aiPayload = await geminiProvider.generateCareerPlan({
        profile,
        assessment,
        rankedCareers,
        baselineGap,
      });

      const hydrated = hydratePlanPayload(
        profile,
        assessment,
        aiPayload,
        "ai"
      );

      return NextResponse.json(hydrated, { status: 200 });
    } catch (error) {
      const reason =
        error instanceof Error
          ? error.message
          : "Gemini API unavailable";

      console.warn("[Wayfinder AI] Falling back to deterministic engine:", reason);

      const fallbackPayload = generateFallbackCareerPlan(profile, assessment);
      const hydrated = hydratePlanPayload(
        profile,
        assessment,
        fallbackPayload,
        "fallback",
        "Gemini service was unavailable or returned an invalid format; generated using Wayfinder's deterministic engine."
      );

      return NextResponse.json(hydrated, { status: 200 });
    }
  }

  const fallbackPayload = generateFallbackCareerPlan(profile, assessment);
  const hydrated = hydratePlanPayload(
    profile,
    assessment,
    fallbackPayload,
    "fallback",
    "GEMINI_API_KEY is not configured in .env.local; running Wayfinder's deterministic engine."
  );

  return NextResponse.json(hydrated, { status: 200 });
}
