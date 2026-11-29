import type { HydratedCareerPlan } from "@/lib/recommendations/planHydrator";
import type { AssessmentResult, StudentProfile } from "@/types/career";

/**
 * Calls the server-side /api/ai/plan route to generate Gemini or fallback recommendations.
 */
export async function fetchCareerPlan(
  profile: StudentProfile,
  assessment: AssessmentResult | null
): Promise<HydratedCareerPlan> {
  const response = await fetch("/api/ai/plan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ profile, assessment }),
  });

  if (!response.ok) {
    let message = "Failed to generate career recommendations.";
    try {
      const errorPayload = (await response.json()) as { error?: string };
      if (errorPayload?.error) message = errorPayload.error;
    } catch {
      // ignore parse failure
    }
    throw new Error(message);
  }

  return (await response.json()) as HydratedCareerPlan;
}
