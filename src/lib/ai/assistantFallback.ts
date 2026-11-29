import { getCareerById } from "@/data/careers";
import { getResourcesForSkill } from "@/data/skills";
import type {
  AssistantChatRequest,
  AssistantChatResponse,
  InterviewEvaluateRequest,
  InterviewEvaluationResponse,
  InterviewGenerateRequest,
  InterviewQuestionsResponse,
} from "@/lib/ai/schemas";
import {
  computeSkillGap,
  getStarterProjectSuggestion,
  rankCareersForStudent,
} from "@/lib/assessment/scoring";
import { UNDECIDED_CAREER_ID } from "@/types/career";

/**
 * Generates profile-grounded career guidance when Gemini API is unavailable.
 */
export function generateChatFallbackReply(
  req: AssistantChatRequest
): AssistantChatResponse {
  const { profile, assessment } = req;
  const query = req.message.toLowerCase();
  const ranked = rankCareersForStudent(profile, assessment ?? null);
  const gap = computeSkillGap(profile, profile.targetCareerId, assessment ?? null);
  const isUndecided = profile.targetCareerId === UNDECIDED_CAREER_ID;
  const targetCareer =
    (!isUndecided ? getCareerById(profile.targetCareerId) : undefined) ??
    ranked[0].career;

  const topMissing = gap.missingSkills.slice(0, 3).map((m) => m.skill);
  const topOwned = Object.keys(profile.selfRatedSkills);
  const starterProj = getStarterProjectSuggestion(
    [targetCareer.id],
    profile.experienceLevel
  );

  if (query.includes("career") || query.includes("choose") || query.includes("undecided") || query.includes("fit")) {
    const topTwo = ranked.slice(0, 2);
    return {
      reply: [
        `Hi ${profile.name} — based on your ${profile.academicYear} ${profile.branch} background, interests in ${profile.interests.join(" & ")}, and current skills (${topOwned.join(", ") || "starting baseline"}), your top matches are **${topTwo[0]?.career.title}** (${topTwo[0]?.matchScore}%) and **${topTwo[1]?.career.title}** (${topTwo[1]?.matchScore}%).`,
        isUndecided
          ? `Because your goal is currently exploratory, try comparing their required skills on Explore Careers, or run a 2-week beginner project like **${starterProj?.title ?? "a starter build"}** to test which workflow clicks most.`
          : `Your current target **${targetCareer.title}** sits at **${gap.readinessPct}%** baseline skill coverage. Focus on ${topMissing.slice(0, 2).join(" and ") || "portfolio depth"} next.`,
      ].join("\n\n"),
      suggestedFollowUps: [
        `Which missing skill matters most for ${targetCareer.title}?`,
        "Recommend a starter project for my skill gaps",
        "How should I split my weekly study hours?",
      ],
    };
  }

  if (query.includes("roadmap") || query.includes("week") || query.includes("hour") || query.includes("schedule") || query.includes("exam")) {
    const stageInfo = req.roadmapSummary?.currentStageTitle
      ? `Your active roadmap focus is **${req.roadmapSummary.currentStageTitle}** (${req.roadmapSummary.completedTasks}/${req.roadmapSummary.totalTasks} tasks complete).`
      : `You haven't generated your ${profile.durationWeeks}-week roadmap yet—head to **My Roadmap** to generate weekly stages fitted to **${profile.weeklyHours} hrs/week**.`;

    const splitHours = Math.max(2, Math.round(profile.weeklyHours * 0.4));
    const buildHours = Math.max(2, profile.weeklyHours - splitHours);

    return {
      reply: [
        stageInfo,
        `With **${profile.weeklyHours} hrs/week** across **${profile.durationWeeks} weeks**, split your time intentionally: spend ~${splitHours}h/week learning core concepts (${topMissing[0] ?? targetCareer.technologies[0]}) and ~${buildHours}h/week writing code or completing exercises.`,
        `If exams or deadlines tighten your schedule, use the weekly hours slider on **My Roadmap** to scale down cleanly instead of skipping practice.`,
      ].join("\n\n"),
      suggestedFollowUps: [
        "Explain what resources to use for my top missing skill",
        "Which project fits my current roadmap stage?",
        "How should I prepare for interviews?",
      ],
    };
  }

  if (query.includes("project") || query.includes("portfolio") || query.includes("build")) {
    const savedActive = (req.projectsSummary ?? []).filter(
      (p) => p.status !== "not_started"
    );
    return {
      reply: [
        savedActive.length > 0
          ? `You currently have **${savedActive.length}** active/completed project(s) (${savedActive[0].title}). Keep documenting trade-offs and edge cases in your README.`
          : `For **${targetCareer.title}** at your **${profile.experienceLevel}** level, a strong next build is **${starterProj?.title}** (${starterProj?.difficulty}).`,
        `Why it helps right now: it directly exercises **${starterProj?.skillsCovered.join(", ")}**, closing your highest-priority gaps (${topMissing.slice(0, 2).join(", ") || "applied architecture"}).`,
        `Open **Projects** to save it, check off implementation steps, and update its status as you build.`,
      ].join("\n\n"),
      suggestedFollowUps: [
        "How do I explain this project in an interview?",
        "What skills am I still missing for my goal?",
        "Suggest free learning resources for my gaps",
      ],
    };
  }

  if (query.includes("interview") || query.includes("opportunity") || query.includes("resume")) {
    return {
      reply: [
        `To prepare for **${targetCareer.title}** opportunities, focus on three core interview areas: ${targetCareer.interviewPrep.coreTopics.join("; ")}.`,
        `**Portfolio tip:** ${targetCareer.interviewPrep.portfolioTip}`,
        `Switch to the **Interview Preparation** tab right here to practice ${profile.experienceLevel === "beginner" ? "Beginner" : "Intermediate"} questions and get feedback on your answers.`,
      ].join("\n\n"),
      suggestedFollowUps: [
        "What are my biggest strengths and weaknesses?",
        "Which project should I build for my portfolio?",
        "How do I close my top missing skill?",
      ],
    };
  }

  // Default: skill gap + resource guidance grounded in profile
  const primaryGap = gap.missingSkills[0]?.skill;
  const primaryResources = primaryGap
    ? getResourcesForSkill(primaryGap)
        .map((r) => `${r.title} (${r.url})`)
        .join(" or ")
    : "official documentation and small build drills";

  return {
    reply: [
      `For **${targetCareer.title}**, you already bring **${topOwned.join(", ") || "your foundational coursework"}** (${gap.readinessPct}% role skill coverage${assessment ? `, ${assessment.quizScorePct}% assessment score` : ""}).`,
      primaryGap
        ? `**Highest-priority next gap:** **${primaryGap}** (${gap.missingSkills[0].priority}). Start with ${primaryResources}.`
        : `Your core required skills are well covered—focus on shipping an end-to-end portfolio project.`,
      `**Next concrete move:** ${gap.recommendedNextAction}`,
    ].join("\n\n"),
    suggestedFollowUps: [
      "How should I split my weekly study hours?",
      "Which project should I build next?",
      "How do I prepare for technical interviews?",
    ],
  };
}

/**
 * Generates structured beginner/intermediate interview questions from career data & profile.
 */
export function generateInterviewQuestionsFallback(
  req: InterviewGenerateRequest
): InterviewQuestionsResponse {
  const career = getCareerById(req.careerId) ?? rankCareersForStudent(req.profile)[0].career;
  const activeProject = req.projectsSummary?.[0]?.title;
  const ownedSkills = Object.keys(req.profile.selfRatedSkills);

  const batchId = crypto.randomUUID().slice(0, 6);

  if (req.difficulty === "Beginner") {
    return {
      questions: [
        {
          id: `${career.id}-beg-${batchId}-1`,
          difficulty: "Beginner",
          focusTopic: career.interviewPrep.coreTopics[0] ?? career.requiredSkills[0]?.name ?? "Fundamentals",
          question: career.interviewPrep.sampleQuestions[0] ??
            `Explain a foundational concept in ${career.requiredSkills[0]?.name ?? career.title} as if onboarding a classmate.`,
          hint: "Define the concept simply, mention when to use it, and give one concrete example.",
        },
        {
          id: `${career.id}-beg-${batchId}-2`,
          difficulty: "Beginner",
          focusTopic: ownedSkills[0] ?? career.technologies[0],
          question: `How have you applied ${ownedSkills.slice(0, 2).join(" and ") || career.technologies[0]} so far, and what tripped you up while learning it?`,
          hint: "Mention a specific mistake or bug you encountered and how you verified the fix.",
        },
        {
          id: `${career.id}-beg-${batchId}-3`,
          difficulty: "Beginner",
          focusTopic: career.interviewPrep.coreTopics[1] ?? "Debugging & Workflow",
          question: career.interviewPrep.sampleQuestions[2] ??
            "Walk through how you debug an unexpected error step-by-step instead of guessing randomly.",
          hint: "Cover reproducing the bug, inspecting inputs/logs, isolating the root cause, and verifying.",
        },
        {
          id: `${career.id}-beg-${batchId}-4`,
          difficulty: "Beginner",
          focusTopic: "Learning & Growth Mindset",
          question: `What is the biggest skill gap you are currently working on for ${career.title}, and how are you practicing it?`,
          hint: "Connect a real gap from your profile to concrete weekly practice or a mini-project.",
        },
      ],
    };
  }

  return {
    questions: [
      {
        id: `${career.id}-int-${batchId}-1`,
        difficulty: "Intermediate",
        focusTopic: career.interviewPrep.coreTopics[0] ?? career.title,
        question: career.interviewPrep.sampleQuestions[0] ??
          `Compare two common technical approaches in ${career.title} and explain the trade-offs of each.`,
        hint: "Explain time/cost/complexity trade-offs and when you would pick option A vs B.",
      },
      {
        id: `${career.id}-int-${batchId}-2`,
        difficulty: "Intermediate",
        focusTopic: career.interviewPrep.coreTopics[1] ?? "System & Reliability",
        question: career.interviewPrep.sampleQuestions[1] ??
          `How do you handle validation, edge cases, and failure states in a ${career.title} workflow?`,
        hint: "Describe concrete safeguards (input validation, error handling, monitoring/metrics).",
      },
      {
        id: `${career.id}-int-${batchId}-3`,
        difficulty: "Intermediate",
        focusTopic: activeProject ? `Project: ${activeProject}` : "Project Architecture",
        question: activeProject
          ? `Walk through the architecture of "${activeProject}" and one design decision you would improve next.`
          : `If tasked with building a production ${career.title} project in 3 weeks, how would you structure data, logic, and testing?`,
        hint: "Be specific about components, data flow, testing strategy, and one bottleneck.",
      },
      {
        id: `${career.id}-int-${batchId}-4`,
        difficulty: "Intermediate",
        focusTopic: career.interviewPrep.coreTopics[2] ?? "Evaluation & Quality",
        question: `How do you measure correctness and quality before calling a ${career.title} deliverable "done"?`,
        hint: "Mention automated tests, edge-case checks, metrics, or user feedback.",
      },
    ],
  };
}

const STOP_WORDS = new Set([
  "what", "when", "where", "which", "explain", "difference", "between",
  "would", "should", "could", "about", "using", "your", "with", "that",
  "this", "from", "have", "into", "they", "them", "there", "their",
  "does", "make", "how", "why", "and", "the", "for", "are", "you",
]);

/**
 * Evaluates a practice interview answer deterministically against the exact submitted question.
 */
export function evaluateInterviewAnswerFallback(
  req: InterviewEvaluateRequest
): InterviewEvaluationResponse {
  const career = getCareerById(req.careerId);
  const answer = req.userAnswer.trim();
  const words = answer.split(/\s+/).filter(Boolean);
  const lower = answer.toLowerCase();

  // Extract question-specific terms directly from the exact submitted question + focusTopic
  const questionTerms = req.question
    .toLowerCase()
    .split(/[^a-z0-9+.#-]+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));

  const domainTerms = [
    ...(career?.technologies ?? []),
    ...(career?.requiredSkills.map((s) => s.name) ?? []),
    req.focusTopic,
  ]
    .flatMap((k) => k.toLowerCase().split(/[^a-z0-9+.#-]+/))
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));

  const matchedQuestionTerms = Array.from(
    new Set(questionTerms.filter((kw) => lower.includes(kw)))
  );
  const matchedDomainTerms = Array.from(
    new Set(domainTerms.filter((kw) => lower.includes(kw)))
  );
  const combinedMatched = Array.from(
    new Set([...matchedQuestionTerms, ...matchedDomainTerms])
  );

  const hasConcreteExample =
    lower.includes("for example") ||
    lower.includes("e.g.") ||
    lower.includes("project") ||
    lower.includes("when i") ||
    lower.includes("such as");

  const hasReasoning =
    lower.includes("because") ||
    lower.includes("trade") ||
    lower.includes("instead") ||
    lower.includes("so that") ||
    lower.includes("therefore");

  const strengths: string[] = [];
  const improvements: string[] = [];

  if (words.length >= 35) {
    strengths.push("Provided a reasonably detailed explanation rather than a one-line reply.");
  } else {
    improvements.push(
      `Your answer is quite brief (${words.length} words). Aim for 45–90 words covering context, mechanism, and an example.`
    );
  }

  if (combinedMatched.length >= 2) {
    strengths.push(
      `Directly addressed core concepts from the question (${combinedMatched.slice(0, 4).join(", ")}).`
    );
  } else {
    improvements.push(
      `Tie your explanation more explicitly to the question's key terms (${questionTerms.slice(0, 4).join(", ") || req.focusTopic}).`
    );
  }

  if (hasConcreteExample) {
    strengths.push("Grounded the explanation with a concrete example or practical scenario.");
  } else {
    improvements.push("Add one concrete example from coursework, a bug you fixed, or a project.");
  }

  if (hasReasoning) {
    strengths.push("Explained the 'why' or trade-off behind the technical choice.");
  } else {
    improvements.push("Explicitly state why your approach works or what trade-offs it involves.");
  }

  if (strengths.length === 0) {
    strengths.push("Addressed the prompt directly and attempted a structured response.");
  }
  if (improvements.length === 0) {
    improvements.push(
      "Sharpen clarity further by quantifying results or mentioning how you verify edge cases."
    );
  }

  const gap = computeSkillGap(req.profile, req.careerId, null);
  const reviseNext = Array.from(
    new Set([
      req.focusTopic,
      ...(career?.interviewPrep.coreTopics.slice(0, 2) ?? []),
      ...gap.missingSkills.slice(0, 2).map((m) => `${m.skill} fundamentals`),
    ])
  ).slice(0, 3);

  const feedbackSummary =
    improvements.length <= 1 && words.length >= 35
      ? `Solid ${req.difficulty.toLowerCase()} practice answer on ${req.focusTopic}. You connected key concepts with clear reasoning; polishing edge-case verification will make it even stronger.`
      : `Good start on ${req.focusTopic}, with room to deepen technical precision. Expanding with a concrete example and explicit trade-offs will make your explanation interview-ready.`;

  return {
    feedbackSummary,
    strengths,
    improvements,
    reviseNext,
  };
}
