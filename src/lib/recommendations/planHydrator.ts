import { getCareerById } from "@/data/careers";
import { PROJECT_TEMPLATES } from "@/data/projects";
import { getResourcesForSkill } from "@/data/skills";
import type { AIPlanPayload } from "@/lib/ai/schemas";
import { classifyGapLevel, computeSkillGap } from "@/lib/assessment/scoring";
import type {
  AIRecommendationInsights,
  AssessmentResult,
  ProjectRecommendation,
  ResponseSource,
  RoadmapStage,
  SkillGapAnalysis,
  StudentProfile,
} from "@/types/career";

export interface HydratedCareerPlan {
  source: ResponseSource;
  fallbackReason?: string;
  aiInsights: AIRecommendationInsights;
  skillGap: SkillGapAnalysis;
  roadmap: RoadmapStage[];
  projects: ProjectRecommendation[];
}

/**
 * Normalizes AI or deterministic fallback payloads into Wayfinder domain state objects.
 */
export function hydratePlanPayload(
  profile: StudentProfile,
  assessment: AssessmentResult | null,
  payload: AIPlanPayload,
  source: ResponseSource,
  fallbackReason?: string
): HydratedCareerPlan {
  const baselineGap = computeSkillGap(profile, profile.targetCareerId, assessment);
  const careerTitle =
    getCareerById(baselineGap.careerId)?.title ?? baselineGap.careerId;

  const guidanceBySkill = new Map(
    payload.skillGuidance.map((item) => [item.skill.toLowerCase(), item])
  );

  // Merge AI/fallback explanatory guidance onto deterministic existing/missing skill baseline
  const enrichedMissing = baselineGap.missingSkills.map((item) => {
    const match = guidanceBySkill.get(item.skill.toLowerCase());
    return {
      ...item,
      gapLevel:
        match?.gapLevel ??
        item.gapLevel ??
        classifyGapLevel(item.currentLevel, item.requiredLevel),
      priority: match?.priority ?? item.priority,
      reason: match?.reason ?? item.reason,
      suggestedResources:
        item.suggestedResources.length > 0
          ? item.suggestedResources
          : getResourcesForSkill(item.skill),
    };
  });

  // Include any additional high-value skills suggested by AI not already listed
  const existingMissingNames = new Set(
    enrichedMissing.map((m) => m.skill.toLowerCase())
  );
  const existingOwnedNames = new Set(
    baselineGap.existingSkills.map((e) => e.skill.toLowerCase())
  );

  for (const extra of payload.skillGuidance) {
    const lower = extra.skill.toLowerCase();
    if (!existingMissingNames.has(lower) && !existingOwnedNames.has(lower)) {
      enrichedMissing.push({
        skill: extra.skill,
        currentLevel: profile.selfRatedSkills[extra.skill] ?? 0,
        requiredLevel: extra.gapLevel === "Advanced" ? 4 : 3,
        gapLevel: extra.gapLevel,
        priority: extra.priority,
        reason: extra.reason,
        suggestedResources: getResourcesForSkill(extra.skill),
      });
    }
  }

  const skillGap: SkillGapAnalysis = {
    careerId: baselineGap.careerId,
    existingSkills: baselineGap.existingSkills,
    missingSkills: enrichedMissing,
    identifiedGapSummary: payload.identifiedGapSummary,
    readinessPct: baselineGap.readinessPct,
    summaryExplanation:
      payload.gapExplanation ||
      `Tailored analysis for ${careerTitle} based on your profile.`,
    recommendedNextAction: payload.recommendedNextAction,
    source,
  };

  const roadmap: RoadmapStage[] = payload.roadmapStages.map((stage, sIdx) => ({
    id: `stage-${sIdx + 1}`,
    weekRange: stage.weekRange,
    learningFocus: stage.learningFocus,
    title: stage.title,
    objectives: stage.objectives,
    topics: stage.topics,
    activities: stage.activities,
    exercises: stage.exercises,
    estimatedHours: stage.estimatedHours,
    tasks: stage.tasks.map((task, tIdx) => ({
      id: `stage-${sIdx + 1}-task-${tIdx + 1}`,
      label: task.label,
      estimatedMinutes: task.estimatedMinutes,
      completed: false,
    })),
  }));

  const careerCategoryMap: Record<string, string> = {
    "ai-ml-engineer": "AI/ML",
    "full-stack-developer": "Web Development",
    "data-scientist": "Data Science",
    "cybersecurity-analyst": "Cybersecurity",
    "cloud-engineer": "Cloud Computing",
    "software-developer": "Software Engineering",
    "ui-ux-designer": "UI/UX Design",
  };

  const projects: ProjectRecommendation[] = payload.recommendedProjects.map(
    (proj, idx) => {
      const templateMatch = PROJECT_TEMPLATES.find(
        (tpl) => tpl.title.toLowerCase() === proj.title.toLowerCase()
      );
      const fallbackDuration =
        proj.difficulty === "Beginner"
          ? "2 weeks (~16 hrs)"
          : proj.difficulty === "Intermediate"
            ? "3 weeks (~24 hrs)"
            : "4 weeks (~36 hrs)";

      return {
        id: templateMatch?.id ?? `plan-proj-${idx + 1}`,
        title: proj.title,
        category:
          templateMatch?.category ??
          careerCategoryMap[baselineGap.careerId] ??
          "Software Engineering",
        difficulty: proj.difficulty,
        estimatedDuration: templateMatch?.estimatedDuration ?? fallbackDuration,
        skillsCovered: proj.skillsCovered,
        technologies: proj.technologies,
        description: proj.description,
        expectedOutcome: proj.expectedOutcome,
        steps: proj.steps,
        completedSteps: [],
        saved: false,
        status: "not_started",
      };
    }
  );

  const aiInsights: AIRecommendationInsights = {
    recommendedCareers: payload.recommendedCareers,
    strengths: payload.strengths,
    weaknesses: payload.weaknesses,
    practicalNextSteps: payload.practicalNextSteps,
    generatedAt: new Date().toISOString(),
    source,
    fallbackReason,
  };

  return {
    source,
    fallbackReason,
    aiInsights,
    skillGap,
    roadmap,
    projects,
  };
}
