import { CAREER_PATHS, getCareerById } from "@/data/careers";
import { PROJECT_TEMPLATES, type ProjectTemplate } from "@/data/projects";
import type { QuizQuestion } from "@/data/quizQuestions";
import { getResourcesForSkill } from "@/data/skills";
import {
  UNDECIDED_CAREER_ID,
  type AssessmentResult,
  type CareerMatchRecommendation,
  type CareerPath,
  type GapLevel,
  type ProficiencySignal,
  type SkillGapAnalysis,
  type SkillGapItem,
  type SkillMatch,
  type SkillPriority,
  type StudentProfile,
} from "@/types/career";

const PRIORITY_WEIGHT: Record<SkillPriority, number> = {
  critical: 3,
  important: 2,
  optional: 1,
};

export function getEffectiveSkillLevel(
  skillName: string,
  profile: StudentProfile,
  assessment: AssessmentResult | null
): { level: number; signal: "self_reported" | "quiz_checked" } {
  const selfLevel = profile.selfRatedSkills[skillName] ?? 0;
  const quizSignal = assessment?.verifiedSignals[skillName];

  if (!quizSignal) {
    return { level: selfLevel, signal: "self_reported" };
  }

  const signalFloor = quizSignal === "solid" ? 4 : quizSignal === "moderate" ? 3 : 1;
  const adjusted =
    selfLevel > 0 ? Math.round((selfLevel + signalFloor) / 2) : signalFloor;

  return { level: Math.max(1, Math.min(5, adjusted)), signal: "quiz_checked" };
}

/**
 * Ranks all 7 career paths against a student's academic background, interests, and skills.
 */
export function rankCareersForStudent(
  profile: StudentProfile,
  assessment: AssessmentResult | null = null
): CareerMatchRecommendation[] {
  const studentInterests = new Set(profile.interests.map((item) => item.toLowerCase()));

  const results = CAREER_PATHS.map((career): CareerMatchRecommendation => {
    const matchedInterests = career.interestTags.filter((tag) =>
      studentInterests.has(tag.toLowerCase())
    );
    const interestRatio =
      career.interestTags.length > 0
        ? matchedInterests.length / career.interestTags.length
        : 0;

    let earnedWeight = 0;
    let totalWeight = 0;
    const matchedSkills: string[] = [];
    const missingTopSkills: string[] = [];

    for (const req of career.requiredSkills) {
      const weight = PRIORITY_WEIGHT[req.priority];
      totalWeight += weight;

      const { level } = getEffectiveSkillLevel(req.name, profile, assessment);
      if (level >= req.minLevel) {
        earnedWeight += weight;
        matchedSkills.push(req.name);
      } else if (level > 0) {
        earnedWeight += weight * (level / req.minLevel) * 0.7;
        matchedSkills.push(`${req.name} (developing)`);
      } else if (req.priority !== "optional") {
        missingTopSkills.push(req.name);
      }
    }

    const skillRatio = totalWeight > 0 ? earnedWeight / totalWeight : 0;
    let rawScore = Math.round(interestRatio * 55 + skillRatio * 45);
    if (profile.targetCareerId === career.id) {
      rawScore = Math.min(98, rawScore + 8);
    }
    const matchScore = Math.max(22, Math.min(98, rawScore));

    const fitLabel: CareerMatchRecommendation["fitLabel"] =
      matchScore >= 60 ? "Strong Fit" : matchScore >= 40 ? "Good Fit" : "Exploratory";

    const reasons: string[] = [];
    if (matchedInterests.length > 0) {
      reasons.push(
        `Aligns directly with your interest in ${matchedInterests.join(" and ")}.`
      );
    } else {
      reasons.push(
        `Offers a structured entry path if you want to explore ${career.interestTags[0]}.`
      );
    }

    if (matchedSkills.length > 0) {
      reasons.push(
        `Builds on your existing foundation in ${matchedSkills.slice(0, 3).join(", ")}.`
      );
    } else {
      reasons.push(
        `Designed to build ${career.requiredSkills[0]?.name ?? "core skills"} from scratch.`
      );
    }

    if (profile.weeklyHours >= 10) {
      reasons.push(
        `Realistic progress within ${profile.durationWeeks} weeks at ${profile.weeklyHours} hrs/week.`
      );
    } else {
      reasons.push(
        `Can be paced cleanly across ${profile.durationWeeks} weeks at ${profile.weeklyHours} hrs/week.`
      );
    }

    return {
      career,
      matchScore,
      fitLabel,
      reasons,
      matchedSkills,
      missingTopSkills: missingTopSkills.slice(0, 4),
    };
  });

  return results.sort((a, b) => b.matchScore - a.matchScore);
}

export function classifyGapLevel(
  currentLevel: number,
  requiredLevel: number
): GapLevel {
  if (currentLevel >= 3) return "Advanced";
  if (currentLevel === 2 || requiredLevel >= 4) return "Intermediate";
  return "Beginner";
}

/**
 * Computes deterministic existing vs missing skills for a chosen (or top recommended) career.
 */
export function computeSkillGap(
  profile: StudentProfile,
  careerId: string,
  assessment: AssessmentResult | null = null
): SkillGapAnalysis {
  const effectiveCareerId =
    careerId === UNDECIDED_CAREER_ID
      ? rankCareersForStudent(profile, assessment)[0]?.career.id ?? "software-developer"
      : careerId;

  const career: CareerPath =
    getCareerById(effectiveCareerId) ?? CAREER_PATHS[0];

  const existingSkills: SkillMatch[] = [];
  const missingSkills: SkillGapItem[] = [];

  let earnedPoints = 0;
  let totalPoints = 0;

  for (const req of career.requiredSkills) {
    const weight = PRIORITY_WEIGHT[req.priority];
    totalPoints += weight * req.minLevel;

    const { level, signal } = getEffectiveSkillLevel(req.name, profile, assessment);
    earnedPoints += weight * Math.min(level, req.minLevel);

    if (level >= req.minLevel) {
      existingSkills.push({
        skill: req.name,
        currentLevel: level,
        requiredLevel: req.minLevel,
        signal,
      });
    } else {
      if (level > 0) {
        existingSkills.push({
          skill: `${req.name} (Basic)`,
          currentLevel: level,
          requiredLevel: req.minLevel,
          signal,
        });
      }
      const gapLevel = classifyGapLevel(level, req.minLevel);
      missingSkills.push({
        skill: req.name,
        currentLevel: level,
        requiredLevel: req.minLevel,
        gapLevel,
        priority: req.priority,
        reason:
          level === 0
            ? `Not yet in your profile; ${req.priority} foundation for ${career.title}.`
            : `Currently at level ${level}/5 vs ${req.minLevel}/5 expected for ${career.title}.`,
        suggestedResources: getResourcesForSkill(req.name),
      });
    }
  }

  missingSkills.sort(
    (a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority]
  );

  const readinessPct =
    totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;

  const criticalMissing = missingSkills
    .filter((item) => item.priority === "critical")
    .map((item) => item.skill);

  const identifiedGapSummary =
    criticalMissing.length > 0
      ? `Core gaps in ${criticalMissing.slice(0, 3).join(", ")}`
      : missingSkills.length > 0
        ? `Refinement needed in ${missingSkills.slice(0, 2).map((m) => m.skill).join(" and ")}`
        : "Core role skills covered — focus on portfolio depth and interview readiness";

  const summaryExplanation =
    existingSkills.length > 0
      ? `You already bring ${existingSkills
          .slice(0, 3)
          .map((s) => s.skill)
          .join(", ")} toward ${career.title}. Closing ${
          criticalMissing[0] ?? missingSkills[0]?.skill ?? "advanced practice"
        } will create the biggest readiness gain.`
      : `You are starting fresh for ${career.title}. Focus on the critical foundations first over your ${profile.durationWeeks}-week plan.`;

  const recommendedNextAction =
    missingSkills.length > 0
      ? `Start with ${missingSkills[0].skill} (${missingSkills[0].priority} priority) and build a targeted starter project.`
      : `Pick an intermediate portfolio project for ${career.title} and practice interview scenarios.`;

  return {
    careerId: career.id,
    existingSkills,
    missingSkills,
    identifiedGapSummary,
    readinessPct,
    summaryExplanation,
    recommendedNextAction,
    source: "fallback",
  };
}

/**
 * Returns top missing skills across top recommended career paths for undecided learners.
 */
export function getRecommendedFutureSkills(
  profile: StudentProfile,
  topRecommendations: CareerMatchRecommendation[],
  limit = 4
): string[] {
  const candidates: { name: string; score: number }[] = [];
  const seen = new Set<string>();

  for (const rec of topRecommendations.slice(0, 2)) {
    for (const req of rec.career.requiredSkills) {
      const current = profile.selfRatedSkills[req.name] ?? 0;
      if (current < req.minLevel && !seen.has(req.name)) {
        seen.add(req.name);
        const unlearnedBonus = current === 0 ? 10 : 0;
        candidates.push({
          name: req.name,
          score: unlearnedBonus + PRIORITY_WEIGHT[req.priority],
        });
      }
    }
  }

  return candidates
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.name);
}

/**
 * Picks the highest-value starter project matching a student's target or top recommended tracks.
 */
export function getStarterProjectSuggestion(
  careerIds: string[],
  experienceLevel: StudentProfile["experienceLevel"]
): ProjectTemplate | undefined {
  const matching = PROJECT_TEMPLATES.filter((proj) =>
    proj.careerIds.some((id) => careerIds.includes(id))
  );
  if (matching.length === 0) return PROJECT_TEMPLATES[0];

  if (experienceLevel === "beginner") {
    return (
      matching.find((proj) => proj.difficulty === "Beginner") ?? matching[0]
    );
  }
  return matching[0];
}

/**
 * Scores a completed baseline quiz and derives verified skill signals, strengths, and weaknesses.
 */
export function evaluateQuizSubmission(
  profile: StudentProfile,
  questions: QuizQuestion[],
  answers: Record<string, number>
): AssessmentResult {
  let correctCount = 0;
  const skillTallies: Record<string, { correct: number; total: number }> = {};

  for (const q of questions) {
    const chosen = answers[q.id];
    const isCorrect = chosen === q.correctIndex;
    if (isCorrect) correctCount += 1;

    if (!skillTallies[q.skill]) {
      skillTallies[q.skill] = { correct: 0, total: 0 };
    }
    skillTallies[q.skill].total += 1;
    if (isCorrect) skillTallies[q.skill].correct += 1;
  }

  const verifiedSignals: Record<string, ProficiencySignal> = {};
  const strengths: string[] = [];
  const weaknesses: string[] = [];

  for (const [skill, tally] of Object.entries(skillTallies)) {
    const ratio = tally.correct / tally.total;
    if (ratio >= 1) {
      verifiedSignals[skill] = "solid";
      strengths.push(`${skill} (quiz check passed)`);
    } else if (ratio > 0) {
      verifiedSignals[skill] = "moderate";
      strengths.push(`${skill} (partial baseline)`);
    } else {
      verifiedSignals[skill] = "low";
      weaknesses.push(`${skill} (missed check question)`);
    }
  }

  // Include high self-rated skills not covered by quiz if strengths are sparse
  for (const [skill, level] of Object.entries(profile.selfRatedSkills)) {
    if (level >= 3 && !(skill in verifiedSignals)) {
      strengths.push(`${skill} (self-rated ${level}/5)`);
    }
  }

  const quizScorePct =
    questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  return {
    completedAt: new Date().toISOString(),
    quizScorePct,
    questionsAnswered: questions.length,
    verifiedSignals,
    strengths: strengths.slice(0, 5),
    weaknesses: weaknesses.slice(0, 5),
    notes:
      "Baseline quiz check combined with self-reported skill levels (not an external formal certification).",
  };
}
