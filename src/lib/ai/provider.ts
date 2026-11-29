import type { AIPlanPayload } from "@/lib/ai/schemas";
import type {
  AssessmentResult,
  CareerMatchRecommendation,
  SkillGapAnalysis,
  StudentProfile,
} from "@/types/career";

export interface PlanGenerationContext {
  profile: StudentProfile;
  assessment: AssessmentResult | null;
  rankedCareers: CareerMatchRecommendation[];
  baselineGap: SkillGapAnalysis;
}

export interface AIProvider {
  readonly name: string;
  generateCareerPlan(context: PlanGenerationContext): Promise<AIPlanPayload>;
}
