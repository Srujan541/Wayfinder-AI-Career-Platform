"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  CircleDot,
  ClipboardCheck,
  Compass,
  Flame,
  FolderKanban,
  Map,
  Plus,
  Sparkles,
  Target,
  UserCog,
} from "lucide-react";
import {
  SkillBaselineChart,
  type SkillChartPoint,
} from "@/components/dashboard/SkillBaselineChart";
import { WeeklyActivityChart } from "@/components/dashboard/WeeklyActivityChart";
import { useCareer } from "@/components/shared/CareerProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getCareerById } from "@/data/careers";
import {
  computeSkillGap,
  getEffectiveSkillLevel,
  getRecommendedFutureSkills,
  getStarterProjectSuggestion,
  rankCareersForStudent,
} from "@/lib/assessment/scoring";
import { UNDECIDED_CAREER_ID } from "@/types/career";

function computeStreakDays(activityDates?: string[]): number {
  if (!activityDates || activityDates.length === 0) return 0;
  const dateSet = new Set(activityDates);

  const toIso = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  const cursor = new Date();
  if (!dateSet.has(toIso(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!dateSet.has(toIso(cursor))) {
      return 0;
    }
  }

  let streak = 0;
  while (dateSet.has(toIso(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function DashboardOverview() {
  const { state, logWeeklyHours } = useCareer();
  const [customHours, setCustomHours] = React.useState("1.5");
  const profile = state.profile;
  if (!profile) return null;

  const rankedCareers = rankCareersForStudent(profile, state.assessment);
  const isUndecided = profile.targetCareerId === UNDECIDED_CAREER_ID;

  const focusedCareer =
    (!isUndecided ? getCareerById(profile.targetCareerId) : undefined) ??
    rankedCareers[0]?.career;

  const skillGap =
    state.skillGap ??
    computeSkillGap(profile, profile.targetCareerId, state.assessment);

  const skillCount = Object.keys(profile.selfRatedSkills).length;
  const futureSkills = getRecommendedFutureSkills(profile, rankedCareers, 3);
  const starterProject =
    state.projects[0] ??
    getStarterProjectSuggestion(
      isUndecided
        ? rankedCareers.slice(0, 2).map((r) => r.career.id)
        : [focusedCareer.id],
      profile.experienceLevel
    );

  const totalRoadmapTasks = state.roadmap.reduce(
    (acc, stage) => acc + stage.tasks.length,
    0
  );
  const completedRoadmapTasks = state.roadmap.reduce(
    (acc, stage) => acc + stage.tasks.filter((t) => t.completed).length,
    0
  );
  const roadmapPct =
    totalRoadmapTasks > 0
      ? Math.round((completedRoadmapTasks / totalRoadmapTasks) * 100)
      : 0;
  const currentStage =
    state.roadmap.find((stage) => stage.tasks.some((t) => !t.completed)) ??
    state.roadmap[state.roadmap.length - 1];

  const completedProjectsCount = state.projects.filter(
    (p) => p.status === "completed"
  ).length;
  const inProgressProjectsCount = state.projects.filter(
    (p) => p.status === "in_progress"
  ).length;
  const savedProjectsCount = state.projects.filter((p) => p.saved).length;

  const totalLoggedHours = state.weeklyActivity.reduce(
    (acc, item) => acc + item.hoursLogged,
    0
  );
  const streakDays = computeStreakDays(state.activityDates);

  const chartData: SkillChartPoint[] = focusedCareer.requiredSkills
    .slice(0, 7)
    .map((req) => ({
      skill: req.name,
      current: getEffectiveSkillLevel(req.name, profile, state.assessment).level,
      target: req.minLevel,
    }));

  const journeyChecklist = [
    {
      label: "Student Onboarding Profile",
      status: "done" as const,
      detail: `${profile.degree} ${profile.branch} · ${profile.academicYear}`,
      href: "/profile",
    },
    {
      label: "Career Path Selection",
      status: isUndecided ? ("active" as const) : ("done" as const),
      detail: isUndecided
        ? `Undecided — Top fits: ${rankedCareers.slice(0, 2).map((r) => r.career.title).join(" & ")}`
        : focusedCareer.title,
      href: "/careers",
    },
    {
      label: "Skill Assessment Quiz",
      status: state.assessment ? ("done" as const) : ("active" as const),
      detail: state.assessment
        ? `${state.assessment.quizScorePct}% baseline check completed`
        : "Take 8-question tailored assessment to sharpen your profile",
      href: "/assessment",
    },
    {
      label: "AI Skill-Gap Analysis",
      status: state.aiInsights ? ("done" as const) : ("active" as const),
      detail: state.aiInsights
        ? skillGap.identifiedGapSummary
        : "Run Gemini AI + fallback diagnosis on missing skills",
      href: "/skill-gap",
    },
    {
      label: "Personalised Learning Roadmap",
      status:
        totalRoadmapTasks > 0 && completedRoadmapTasks === totalRoadmapTasks
          ? ("done" as const)
          : state.roadmap.length > 0
            ? ("active" as const)
            : ("upcoming" as const),
      detail:
        state.roadmap.length > 0
          ? `${completedRoadmapTasks}/${totalRoadmapTasks} tasks complete (${roadmapPct}%)`
          : `Generate ${profile.durationWeeks}-week plan for ${profile.weeklyHours}h/wk`,
      href: "/roadmap",
    },
    {
      label: "Practical Projects Tracker",
      status:
        completedProjectsCount > 0
          ? ("done" as const)
          : inProgressProjectsCount > 0 || savedProjectsCount > 0
            ? ("active" as const)
            : ("upcoming" as const),
      detail:
        completedProjectsCount > 0 || inProgressProjectsCount > 0
          ? `${completedProjectsCount} completed · ${inProgressProjectsCount} in progress`
          : "Save and build gap-closing portfolio projects",
      href: "/projects",
    },
    {
      label: "AI Assistant & Interview Prep",
      status:
        state.chatHistory.length > 0 ||
        Object.keys(state.interviewPractice?.evaluations ?? {}).length > 0
          ? ("done" as const)
          : ("upcoming" as const),
      detail:
        Object.keys(state.interviewPractice?.evaluations ?? {}).length > 0
          ? `${Object.keys(state.interviewPractice?.evaluations ?? {}).length} interview answers reviewed`
          : "Ask contextual questions or practice mock interviews",
      href: "/assistant",
    },
  ];

  const nextActionHref = !state.assessment
    ? "/assessment"
    : !state.aiInsights
      ? "/skill-gap"
      : state.roadmap.length === 0
        ? "/roadmap"
        : completedProjectsCount === 0 && inProgressProjectsCount === 0
          ? "/projects"
          : "/assistant";

  const nextActionButtonLabel = !state.assessment
    ? "Take Skill Assessment"
    : !state.aiInsights
      ? "Run AI Skill-Gap Analysis"
      : state.roadmap.length === 0
        ? "Generate My Roadmap"
        : completedProjectsCount === 0 && inProgressProjectsCount === 0
          ? "Start a Practical Project"
          : "Practice Interview & Career Prep";

  const handleCustomLog = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(customHours);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    logWeeklyHours(parsed);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Welcome & Goal Header */}
      <section className="rounded-2xl bg-navy p-6 sm:p-8 text-slate-100 border border-slate-800">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-amber-500/20 text-amber-300 border-amber-400/30">
                <Compass className="h-3.5 w-3.5" />
                Student Workspace
              </Badge>
              <span className="text-xs font-mono text-slate-400">
                {profile.degree} · {profile.branch} · {profile.academicYear}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Welcome back, {profile.name}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              {isUndecided ? (
                <>
                  Your career goal is currently{" "}
                  <strong className="text-white">Not sure</strong>. Based on{" "}
                  <span className="text-amber-300">
                    {profile.interests.join(" & ")}
                  </span>
                  , your strongest matches are{" "}
                  <strong className="text-white">
                    {rankedCareers.slice(0, 2).map((r) => r.career.title).join(" and ")}
                  </strong>
                  .
                </>
              ) : (
                <>
                  Active target:{" "}
                  <strong className="text-amber-300">{focusedCareer.title}</strong>.{" "}
                  {skillGap.identifiedGapSummary}.
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link href={nextActionHref}>
              <Button variant="accent" size="sm">
                {nextActionButtonLabel}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
            <Link href="/profile">
              <Button
                variant="outline"
                size="sm"
                className="border-slate-700 bg-slate-900/70 text-slate-100 hover:bg-slate-800 hover:text-white"
              >
                <UserCog className="h-3.5 w-3.5" />
                Edit Profile
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 5 Grounded KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>
              {isUndecided ? "Top Match" : "Target Career"}
            </CardDescription>
            <CardTitle className="flex items-center gap-2 text-base">
              <Target className="h-4 w-4 text-amber-500 shrink-0" />
              <span className="truncate">{focusedCareer.title}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <Badge variant={isUndecided ? "amber" : "emerald"}>
              {isUndecided ? "Exploratory" : "Active Target"}
            </Badge>
            <span className="block text-[11px] font-mono text-muted-foreground">
              {skillCount} profiled skills
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Role Skill Coverage</CardDescription>
            <CardTitle className="font-mono text-2xl">
              {skillGap.readinessPct}%
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5">
            <Progress value={skillGap.readinessPct} />
            <span className="block text-[11px] text-muted-foreground">
              {skillGap.existingSkills.length} met · {skillGap.missingSkills.length} to grow
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Assessment Quiz</CardDescription>
            <CardTitle className="flex items-center gap-2 font-mono text-2xl">
              <ClipboardCheck className="h-4 w-4 text-amber-500" />
              {state.assessment ? `${state.assessment.quizScorePct}%` : "—"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {state.assessment ? (
              <span className="text-[11px] text-muted-foreground">
                {state.assessment.questionsAnswered} questions ·{" "}
                <Link href="/assessment" className="text-amber-700 hover:underline">
                  Review
                </Link>
              </span>
            ) : (
              <Link
                href="/assessment"
                className="text-xs font-medium text-amber-700 hover:underline"
              >
                Take quiz &rarr;
              </Link>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Roadmap Progress</CardDescription>
            <CardTitle className="flex items-center gap-2 font-mono text-2xl">
              <Map className="h-4 w-4 text-amber-500" />
              {state.roadmap.length > 0 ? `${roadmapPct}%` : "—"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5">
            {state.roadmap.length > 0 ? (
              <>
                <Progress value={roadmapPct} />
                <span className="block text-[11px] text-muted-foreground truncate">
                  {completedRoadmapTasks}/{totalRoadmapTasks} tasks · {currentStage?.weekRange}
                </span>
              </>
            ) : (
              <Link
                href="/roadmap"
                className="text-xs font-medium text-amber-700 hover:underline"
              >
                Generate roadmap &rarr;
              </Link>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Projects &amp; Streak</CardDescription>
            <CardTitle className="flex items-center gap-2 font-mono text-2xl">
              <FolderKanban className="h-4 w-4 text-amber-500" />
              {completedProjectsCount}/{inProgressProjectsCount + completedProjectsCount}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <span className="block text-[11px] text-muted-foreground">
              {completedProjectsCount} done · {inProgressProjectsCount} active
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-amber-800">
              <Flame className="h-3 w-3 text-amber-500" />
              {streakDays > 0
                ? `${streakDays}-day activity streak`
                : "0-day streak (log activity)"}
            </span>
          </CardContent>
        </Card>
      </section>

      {/* Main Charts Row */}
      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Skill Development Progress ({focusedCareer.title})</CardTitle>
            <CardDescription>
              Compares your current baseline (0–5) against target levels required for{" "}
              {focusedCareer.title}.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SkillBaselineChart data={chartData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <CardTitle>Weekly Learning Activity</CardTitle>
                <CardDescription>
                  Actual study hours &amp; completed roadmap tasks ({totalLoggedHours}h logged total).
                </CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {[1, 2].map((hrs) => (
                  <Button
                    key={hrs}
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => logWeeklyHours(hrs)}
                  >
                    <Plus className="h-3 w-3" />
                    {hrs}h
                  </Button>
                ))}
                <form onSubmit={handleCustomLog} className="flex items-center gap-1">
                  <input
                    type="number"
                    min="0.5"
                    max="24"
                    step="0.5"
                    aria-label="Custom study hours"
                    value={customHours}
                    onChange={(e) => setCustomHours(e.target.value)}
                    className="h-8 w-14 rounded-lg border border-input bg-card px-2 font-mono text-xs"
                  />
                  <Button type="submit" size="sm" variant="secondary">
                    Log
                  </Button>
                </form>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <WeeklyActivityChart data={state.weeklyActivity} />
          </CardContent>
        </Card>
      </section>

      {/* Recommended Next Action + Career Matches + Journey Tracker */}
      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="flex flex-col justify-between">
          <div>
            <CardHeader>
              <Badge variant="amber" className="w-fit">
                <Sparkles className="h-3 w-3" />
                Recommended Next Action
              </Badge>
              <CardTitle className="pt-1 text-base">
                {isUndecided
                  ? "Explore Top Career Matches"
                  : skillGap.identifiedGapSummary}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground leading-relaxed">
                {isUndecided
                  ? `Compare ${rankedCareers[0]?.career.title} and ${rankedCareers[1]?.career.title}. Prioritize learning ${futureSkills.join(", ")} next.`
                  : skillGap.recommendedNextAction}
              </p>

              {starterProject && (
                <div className="rounded-xl border border-border bg-muted/50 p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                      <FolderKanban className="h-3.5 w-3.5 text-amber-600" />
                      Suggested Project
                    </span>
                    <Badge variant="outline" className="text-[10px]">
                      {starterProject.difficulty}
                    </Badge>
                  </div>
                  <div className="text-sm font-medium text-foreground">
                    {starterProject.title}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {starterProject.description}
                  </p>
                </div>
              )}
            </CardContent>
          </div>

          <div className="px-6 pb-6 space-y-2">
            <Link href={nextActionHref}>
              <Button variant="default" className="w-full">
                {nextActionButtonLabel}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/assistant" className="block">
              <Button variant="outline" size="sm" className="w-full">
                <Bot className="h-3.5 w-3.5" />
                Open AI Career &amp; Interview Assistant
              </Button>
            </Link>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Career Matches For You</CardTitle>
            <CardDescription>
              Live ranking from your interests, skills, and quiz performance.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {rankedCareers.slice(0, 3).map((rec) => (
              <div key={rec.career.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-foreground">
                    {rec.career.title}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {rec.matchScore}% · {rec.fitLabel}
                  </span>
                </div>
                <Progress value={rec.matchScore} />
                <p className="text-xs text-muted-foreground">{rec.reasons[0]}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Development Journey Tracker</CardTitle>
            <CardDescription>
              Connected progression across every Wayfinder capability.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {journeyChecklist.map((step) => (
              <div
                key={step.label}
                className="flex items-start justify-between gap-2.5 rounded-lg border border-border p-2.5"
              >
                <div className="flex items-start gap-2">
                  {step.status === "done" ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                  ) : step.status === "active" ? (
                    <CircleDot className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                  ) : (
                    <span className="h-4 w-4 rounded-full border border-slate-300 mt-0.5 shrink-0" />
                  )}
                  <div>
                    <div className="text-xs font-medium text-foreground">
                      {step.label}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {step.detail}
                    </div>
                  </div>
                </div>
                <Link
                  href={step.href}
                  className="text-xs font-medium text-amber-700 hover:underline shrink-0"
                >
                  Open
                </Link>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
