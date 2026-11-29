import { getCareerById } from "@/data/careers";
import { PROJECT_TEMPLATES } from "@/data/projects";
import type { AIPlanPayload } from "@/lib/ai/schemas";
import {
  classifyGapLevel,
  computeSkillGap,
  rankCareersForStudent,
} from "@/lib/assessment/scoring";
import {
  UNDECIDED_CAREER_ID,
  type AssessmentResult,
  type CareerPath,
  type StudentProfile,
} from "@/types/career";

function buildWeekSlices(durationWeeks: number, stageCount: number): string[] {
  const safeWeeks = Math.max(2, durationWeeks);
  const slices: string[] = [];
  let start = 1;

  for (let i = 0; i < stageCount; i++) {
    const remainingStages = stageCount - i;
    const remainingWeeks = safeWeeks - start + 1;
    const span = Math.max(1, Math.ceil(remainingWeeks / remainingStages));
    const end = Math.min(safeWeeks, start + span - 1);
    slices.push(start === end ? `Week ${start}` : `Weeks ${start}–${end}`);
    start = end + 1;
  }

  return slices;
}

function getStageDurationWeeks(weekRange: string): number {
  const match = weekRange.match(/(\d+)(?:–(\d+))?/);
  if (!match) return 3;
  const start = Number(match[1]);
  const end = match[2] ? Number(match[2]) : start;
  return Math.max(1, end - start + 1);
}

function buildAdaptiveTaskMinutes(stageHours: number, taskCount: number): number[] {
  const totalMinutes = Math.max(60, stageHours * 60);
  const base = Math.max(30, Math.round(totalMinutes / taskCount / 15) * 15);
  return Array.from({ length: taskCount }, (_, idx) =>
    idx === taskCount - 1
      ? Math.max(30, totalMinutes - base * (taskCount - 1))
      : base
  );
}

/**
 * Generates a deterministic, genuinely profile- and time-adapted career plan
 * when the Gemini API key is unconfigured or unavailable.
 */
export function generateFallbackCareerPlan(
  profile: StudentProfile,
  assessment: AssessmentResult | null = null
): AIPlanPayload {
  const ranked = rankCareersForStudent(profile, assessment);
  const gap = computeSkillGap(profile, profile.targetCareerId, assessment);
  const focusedCareer: CareerPath =
    (profile.targetCareerId !== UNDECIDED_CAREER_ID
      ? getCareerById(profile.targetCareerId)
      : undefined) ?? ranked[0].career;

  const isUndecided = profile.targetCareerId === UNDECIDED_CAREER_ID;
  const topThree = ranked.slice(0, 3);

  // Derive strengths & weaknesses honestly from profile + assessment
  const strengths: string[] = [];
  if (assessment && assessment.strengths.length > 0) {
    strengths.push(...assessment.strengths);
  }
  for (const existing of gap.existingSkills.slice(0, 3)) {
    const label = `${existing.skill} (${existing.currentLevel}/5)`;
    if (!strengths.some((s) => s.startsWith(existing.skill))) {
      strengths.push(label);
    }
  }
  if (strengths.length === 0) {
    strengths.push(
      `Motivated ${profile.academicYear} ${profile.branch} learner committing ${profile.weeklyHours} hrs/week`
    );
  }

  const weaknesses: string[] = [];
  if (assessment && assessment.weaknesses.length > 0) {
    weaknesses.push(...assessment.weaknesses);
  }
  for (const missing of gap.missingSkills.slice(0, 3)) {
    weaknesses.push(
      `${missing.skill} (${missing.priority} gap: ${missing.currentLevel}/${missing.requiredLevel})`
    );
  }
  if (weaknesses.length === 0) {
    weaknesses.push("Needs end-to-end production portfolio depth and mock interview practice");
  }

  // Pick projects aligned with focused career & top gaps
  const missingSkillSet = new Set(gap.missingSkills.map((m) => m.skill));
  const candidateProjects = PROJECT_TEMPLATES.filter(
    (proj) =>
      proj.careerIds.includes(focusedCareer.id) ||
      (isUndecided && ranked.slice(0, 2).some((r) => proj.careerIds.includes(r.career.id)))
  ).sort((a, b) => {
    const aHits = a.skillsCovered.filter((s) => missingSkillSet.has(s)).length;
    const bHits = b.skillsCovered.filter((s) => missingSkillSet.has(s)).length;
    if (bHits !== aHits) return bHits - aHits;
    if (profile.experienceLevel === "beginner") {
      return a.difficulty === "Beginner" ? -1 : 1;
    }
    return 0;
  });

  const chosenProjects = (
    candidateProjects.length > 0 ? candidateProjects : PROJECT_TEMPLATES
  ).slice(0, 3);

  // Build adaptive multi-stage roadmap matching weeklyHours & durationWeeks
  const stageCount = profile.durationWeeks <= 4 ? 2 : profile.durationWeeks <= 6 ? 3 : 4;
  const weekSlices = buildWeekSlices(profile.durationWeeks, stageCount);
  const orderedGaps = gap.missingSkills;
  const foundationSkill = orderedGaps[0]?.skill ?? focusedCareer.requiredSkills[0]?.name ?? "Core Foundations";
  const secondSkill = orderedGaps[1]?.skill ?? focusedCareer.requiredSkills[1]?.name ?? foundationSkill;
  const thirdSkill = orderedGaps[2]?.skill ?? focusedCareer.requiredSkills[2]?.name ?? secondSkill;
  const capstoneProject = chosenProjects[0];

  const isAIML = focusedCareer.id === "ai-ml-engineer" || focusedCareer.id === "data-scientist";
  const hasPythonAndMath =
    (profile.selfRatedSkills["Python"] ?? 0) >= 2 &&
    (profile.selfRatedSkills["Basic Mathematics"] ?? 0) >= 2;

  const rawStages =
    stageCount === 2
      ? [
          {
            learningFocus: `${foundationSkill} & ${secondSkill}`,
            title: `Core Gap Sprint: ${foundationSkill}`,
            objectives: [
              `Close foundational gaps in ${foundationSkill} and ${secondSkill}`,
              `Establish repeatable daily practice within ${profile.weeklyHours} hrs/week`,
            ],
            topics: [foundationSkill, secondSkill, ...focusedCareer.technologies.slice(0, 2)],
            activities: [
              `Complete structured modules for ${foundationSkill}`,
              `Solve targeted exercises bridging your current level to role expectations`,
            ],
            exercises: [
              `Build a mini-sandbox exercise demonstrating ${foundationSkill}`,
            ],
            taskLabels: [
              `Review fundamentals and setup workflow for ${foundationSkill}`,
              `Complete core practice set on ${secondSkill}`,
              `Check off mini-checkpoint matching ${focusedCareer.title} baseline`,
            ],
          },
          {
            learningFocus: `Practical ${focusedCareer.title} Application`,
            title: `Build & Document: ${capstoneProject.title}`,
            objectives: [
              `Apply ${foundationSkill} and ${secondSkill} in an end-to-end project`,
              `Prepare project talking points for technical interviews`,
            ],
            topics: [thirdSkill, ...capstoneProject.technologies.slice(0, 3)],
            activities: capstoneProject.steps.slice(0, 2),
            exercises: [
              `Ship a clean repository with README architecture notes`,
            ],
            taskLabels: [
              `Implement core logic for ${capstoneProject.title}`,
              `Test edge cases and document outcomes in README`,
              `Practice 3 interview questions on ${focusedCareer.title}`,
            ],
          },
        ]
      : stageCount === 3
        ? [
            {
              learningFocus: `${foundationSkill} Foundations`,
              title: isUndecided
                ? `Explore ${ranked[0].career.title} via ${foundationSkill}`
                : `Close Priority Gap: ${foundationSkill}`,
              objectives: [
                `Build working fluency in ${foundationSkill}`,
                `Connect existing skills (${Object.keys(profile.selfRatedSkills).slice(0, 2).join(", ") || "core basics"}) to ${focusedCareer.title}`,
              ],
              topics: [foundationSkill, ...focusedCareer.technologies.slice(0, 2)],
              activities: [
                `Work through curated lessons for ${foundationSkill}`,
                `Keep concise study notes of patterns and mistakes`,
              ],
              exercises: [
                `Complete 3 hands-on exercises applying ${foundationSkill}`,
              ],
              taskLabels: [
                `Study core concepts of ${foundationSkill}`,
                `Complete guided coding drills`,
                `Review progress and update skill comfort level`,
              ],
            },
            {
              learningFocus: `${secondSkill} & ${thirdSkill}`,
              title: `Core Stack Integration: ${secondSkill}`,
              objectives: [
                `Develop working proficiency in ${secondSkill} and ${thirdSkill}`,
                `Combine multiple tools into structured workflows`,
              ],
              topics: [secondSkill, thirdSkill],
              activities: [
                `Build small connected components/pipelines using ${secondSkill}`,
                `Debug common failure modes and edge cases`,
              ],
              exercises: [
                `Create a standalone integration prototype combining ${foundationSkill} & ${secondSkill}`,
              ],
              taskLabels: [
                `Learn core workflows in ${secondSkill}`,
                `Practice ${thirdSkill} fundamentals`,
                `Connect both skills in a mini-module`,
              ],
            },
            {
              learningFocus: `Practical End-to-End Application`,
              title: `Portfolio Project: ${capstoneProject.title}`,
              objectives: [
                `Ship a portfolio-ready ${focusedCareer.title} application`,
                `Prepare concise technical explanations for interviews`,
              ],
              topics: capstoneProject.technologies,
              activities: capstoneProject.steps.slice(0, 3),
              exercises: [
                `Publish working project + document architecture & trade-offs`,
              ],
              taskLabels: [
                `Scaffold and build MVP of ${capstoneProject.title}`,
                `Verify functionality and write clear documentation`,
                `Review ${focusedCareer.title} interview topics`,
              ],
            },
          ]
        : [
            {
              learningFocus:
                isAIML && hasPythonAndMath
                  ? "Python and Mathematics Consolidation"
                  : `${foundationSkill} Foundations`,
              title:
                isAIML && hasPythonAndMath
                  ? "Python & Mathematical Foundations (Linear Algebra + Statistics)"
                  : `Stage 1 · ${foundationSkill} Core`,
              objectives: [
                isAIML && hasPythonAndMath
                  ? "Strengthen Python patterns while adding Linear Algebra and Statistics"
                  : `Build solid working competence in ${foundationSkill}`,
                `Adapt pace to ${profile.weeklyHours} hrs/week without burnout`,
              ],
              topics:
                isAIML && hasPythonAndMath
                  ? ["Python data structures & NumPy", "Linear Algebra vectors & matrices", "Probability & Statistics"]
                  : [foundationSkill, ...focusedCareer.technologies.slice(0, 2)],
              activities: [
                isAIML && hasPythonAndMath
                  ? "Practice Python scripts alongside core linear algebra and statistics exercises"
                  : `Complete foundational tutorials and hands-on drills for ${foundationSkill}`,
              ],
              exercises: [
                isAIML && hasPythonAndMath
                  ? "Implement vector operations and summary statistics from scratch in Python"
                  : `Build a focused starter exercise demonstrating ${foundationSkill}`,
              ],
              taskLabels: [
                isAIML && hasPythonAndMath
                  ? "Consolidate Python NumPy array workflows"
                  : `Complete core module on ${foundationSkill}`,
                isAIML && hasPythonAndMath
                  ? "Practice Linear Algebra & Statistics fundamentals"
                  : `Solve 3 targeted drills on ${foundationSkill}`,
                "Complete Stage 1 self-check checkpoint",
              ],
            },
            {
              learningFocus: isAIML ? "Data Analysis & Datasets" : `${secondSkill} Development`,
              title: isAIML
                ? "Exploratory Data Analysis & Real Datasets"
                : `Stage 2 · ${secondSkill} Mastery`,
              objectives: [
                isAIML
                  ? "Clean, inspect, and visualize real tabular datasets"
                  : `Build fluency in ${secondSkill} and modern tooling`,
              ],
              topics: isAIML
                ? ["Data Analysis", "Pandas & Data Cleaning", "Data Visualization"]
                : [secondSkill, ...focusedCareer.technologies.slice(1, 3)],
              activities: [
                isAIML
                  ? "Work with real CSV datasets to handle missing values and explore distributions"
                  : `Implement guided workflows using ${secondSkill}`,
              ],
              exercises: [
                isAIML
                  ? "Produce an exploratory dataset notebook with 4 clean visual insights"
                  : `Build a small functional module using ${secondSkill}`,
              ],
              taskLabels: [
                isAIML ? "Clean and profile a real dataset in Pandas" : `Study core patterns of ${secondSkill}`,
                isAIML ? "Plot distributions & correlations" : `Apply ${secondSkill} in an isolated mini-app`,
                "Document key learnings and pitfalls",
              ],
            },
            {
              learningFocus: isAIML ? "Machine Learning Fundamentals" : `${thirdSkill} & Integration`,
              title: isAIML
                ? "Core ML Models & Evaluation"
                : `Stage 3 · ${thirdSkill} Integration`,
              objectives: [
                isAIML
                  ? "Train baseline supervised models and evaluate them without data leakage"
                  : `Integrate ${thirdSkill} cleanly with ${foundationSkill} and ${secondSkill}`,
              ],
              topics: isAIML
                ? ["Machine Learning Fundamentals", "Train/Test Split & Cross-Validation", "Metrics (Precision/Recall/RMSE)"]
                : [thirdSkill, foundationSkill, secondSkill],
              activities: [
                isAIML
                  ? "Learn core ML algorithms and build a clean baseline scikit-learn model"
                  : `Connect layers end-to-end and handle validation/errors properly`,
              ],
              exercises: [
                isAIML
                  ? "Compare 2 ML models on the same validation split and analyze errors"
                  : `Test an integrated workflow covering ${secondSkill} and ${thirdSkill}`,
              ],
              taskLabels: [
                isAIML ? "Train baseline regression/classification model" : `Build integration layer for ${thirdSkill}`,
                isAIML ? "Evaluate metrics and prevent data leakage" : "Add input validation & error handling",
                "Verify stage readiness milestone",
              ],
            },
            {
              learningFocus: "Practical Application",
              title: `End-to-End Project: ${capstoneProject.title}`,
              objectives: [
                `Build and document an end-to-end ${focusedCareer.title} project`,
                "Translate your finished project into interview-ready talking points",
              ],
              topics: capstoneProject.technologies,
              activities: capstoneProject.steps.slice(0, 3),
              exercises: [
                `Ship ${capstoneProject.title} with clear architecture notes and demo walkthrough`,
              ],
              taskLabels: [
                `Build core features of ${capstoneProject.title}`,
                "Test edge cases and finalize README documentation",
                `Review ${focusedCareer.title} interview questions`,
              ],
            },
          ];

  const roadmapStages = weekSlices.map((weekRange, idx) => {
    const template = rawStages[idx] ?? rawStages[rawStages.length - 1];
    const stageWeeks = getStageDurationWeeks(weekRange);
    const estimatedHours = Math.max(4, stageWeeks * profile.weeklyHours);
    const minuteBudgets = buildAdaptiveTaskMinutes(
      estimatedHours,
      template.taskLabels.length
    );

    return {
      id: `stage-${idx + 1}`,
      weekRange,
      learningFocus: template.learningFocus,
      title: template.title,
      objectives: template.objectives,
      topics: template.topics,
      activities: template.activities,
      exercises: template.exercises,
      estimatedHours,
      tasks: template.taskLabels.map((label, taskIdx) => ({
        label,
        estimatedMinutes: minuteBudgets[taskIdx] ?? 120,
      })),
    };
  });

  return {
    recommendedCareers: topThree.map((rec) => ({
      careerId: rec.career.id,
      title: rec.career.title,
      fitLabel: rec.fitLabel,
      whyItMatches: rec.reasons.join(" "),
      nextStep:
        rec.missingTopSkills.length > 0
          ? `Prioritize ${rec.missingTopSkills.slice(0, 2).join(" and ")} next.`
          : `Build a portfolio project showcasing ${rec.career.title} depth.`,
    })),
    strengths: strengths.slice(0, 4),
    weaknesses: weaknesses.slice(0, 4),
    identifiedGapSummary: gap.identifiedGapSummary,
    gapExplanation: gap.summaryExplanation,
    recommendedNextAction: gap.recommendedNextAction,
    skillGuidance: gap.missingSkills.map((item) => ({
      skill: item.skill,
      gapLevel:
        item.gapLevel ?? classifyGapLevel(item.currentLevel, item.requiredLevel),
      priority: item.priority,
      reason:
        item.reason ??
        `Required at level ${item.requiredLevel}/5 for ${focusedCareer.title}.`,
    })),
    roadmapStages,
    recommendedProjects: chosenProjects.map((proj) => ({
      title: proj.title,
      difficulty: proj.difficulty,
      skillsCovered: proj.skillsCovered,
      technologies: proj.technologies,
      description: proj.description,
      expectedOutcome: proj.expectedOutcome,
      steps: proj.steps,
    })),
    practicalNextSteps: [
      isUndecided
        ? `Compare ${topThree[0]?.career.title} and ${topThree[1]?.career.title} in Career Explorer and lock one goal.`
        : `Lock your ${profile.weeklyHours} hrs/week calendar blocks for Week 1 (${roadmapStages[0]?.learningFocus}).`,
      gap.missingSkills[0]
        ? `Start closing ${gap.missingSkills[0].skill} (${gap.missingSkills[0].priority} priority) using the linked resource.`
        : `Begin scoping ${capstoneProject.title}.`,
      `Complete ${capstoneProject.title} by ${weekSlices[weekSlices.length - 1]} to prove readiness with real code.`,
    ],
  };
}
