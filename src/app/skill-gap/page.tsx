"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  GitCompareArrows,
  Loader2,
  Sparkles,
  Target,
} from "lucide-react";
import { SkillBaselineChart, type SkillChartPoint } from "@/components/dashboard/SkillBaselineChart";
import { AppShell } from "@/components/layout/AppShell";
import { AiSourceBadge } from "@/components/shared/AiSourceBadge";
import { useCareer } from "@/components/shared/CareerProvider";
import { EmptyStateGate } from "@/components/shared/EmptyStateGate";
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
import { fetchCareerPlan } from "@/lib/ai/clientPlan";
import {
  classifyGapLevel,
  computeSkillGap,
  getEffectiveSkillLevel,
  rankCareersForStudent,
} from "@/lib/assessment/scoring";
import { cn } from "@/lib/utils";
import { UNDECIDED_CAREER_ID, type GapLevel } from "@/types/career";

type GapFilter = "All" | GapLevel;

export default function SkillGapPage() {
  const { state, isHydrated, applyGeneratedPlan } = useCareer();
  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [gapFilter, setGapFilter] = React.useState<GapFilter>("All");

  const profile = state.profile;

  const handleGenerateAnalysis = async () => {
    if (!profile) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const plan = await fetchCareerPlan(profile, state.assessment);
      applyGeneratedPlan(plan);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Could not complete skill-gap analysis. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const baselineGap = React.useMemo(() => {
    if (!profile) return null;
    if (state.skillGap) return state.skillGap;
    return computeSkillGap(profile, profile.targetCareerId, state.assessment);
  }, [profile, state.skillGap, state.assessment]);

  const ranked = React.useMemo(() => {
    if (!profile) return [];
    return rankCareersForStudent(profile, state.assessment);
  }, [profile, state.assessment]);

  const focusedCareer = React.useMemo(() => {
    if (!profile || !baselineGap) return undefined;
    return getCareerById(baselineGap.careerId) ?? ranked[0]?.career;
  }, [profile, baselineGap, ranked]);

  const chartData: SkillChartPoint[] = React.useMemo(() => {
    if (!profile || !focusedCareer) return [];
    return focusedCareer.requiredSkills.map((req) => ({
      skill: req.name,
      current: getEffectiveSkillLevel(req.name, profile, state.assessment).level,
      target: req.minLevel,
    }));
  }, [profile, focusedCareer, state.assessment]);

  const filteredMissing = React.useMemo(() => {
    if (!baselineGap) return [];
    return baselineGap.missingSkills.filter((item) => {
      const level =
        item.gapLevel ?? classifyGapLevel(item.currentLevel, item.requiredLevel);
      return gapFilter === "All" || level === gapFilter;
    });
  }, [baselineGap, gapFilter]);

  const insights = state.aiInsights;

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <Badge variant="amber">
              <GitCompareArrows className="h-3.5 w-3.5" />
              Skill-Gap Analysis
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              AI Skill-Gap Diagnosis &amp; Career Insights
            </h1>
            <p className="text-sm text-muted-foreground max-w-2xl">
              Compares your self-rated skills and quiz signals against role requirements to prioritise what to learn next.
            </p>
          </div>

          {profile && (
            <Button
              variant="accent"
              size="lg"
              disabled={loading}
              onClick={handleGenerateAnalysis}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analysing Profile...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  {insights ? "Refresh AI Analysis" : "Generate AI Analysis & Roadmap"}
                </>
              )}
            </Button>
          )}
        </div>

        {!isHydrated ? (
          <div className="h-80 rounded-xl border border-border bg-card animate-pulse" />
        ) : !profile || !baselineGap || !focusedCareer ? (
          <EmptyStateGate />
        ) : (
          <>
            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-800 flex items-center gap-2"
              >
                <AlertTriangle className="h-4 w-4 shrink-0" />
                {errorMsg}
              </div>
            )}

            {/* Target Summary + AI/Fallback Status */}
            <Card className="border-border">
              <CardHeader className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="navy">
                      <Target className="h-3 w-3 text-amber-400" />
                      {profile.targetCareerId === UNDECIDED_CAREER_ID
                        ? `Top Match: ${focusedCareer.title}`
                        : `Target: ${focusedCareer.title}`}
                    </Badge>
                    <AiSourceBadge
                      source={baselineGap.source}
                      fallbackReason={insights?.fallbackReason}
                    />
                  </div>
                  <span className="font-mono text-sm font-semibold text-foreground">
                    Role Skill Coverage: {baselineGap.readinessPct}%
                  </span>
                </div>
                <Progress value={baselineGap.readinessPct} />
                <div className="pt-1 space-y-1">
                  <CardTitle className="text-lg">
                    {baselineGap.identifiedGapSummary}
                  </CardTitle>
                  <CardDescription className="text-sm leading-relaxed">
                    {baselineGap.summaryExplanation}
                  </CardDescription>
                </div>
              </CardHeader>

              {insights?.fallbackReason && baselineGap.source === "fallback" && (
                <CardContent className="pt-0">
                  <div className="rounded-lg border border-amber-300/60 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-900">
                    <strong>Fallback Mode Active:</strong> {insights.fallbackReason}
                  </div>
                </CardContent>
              )}
            </Card>

            {/* Recommended Next Action + Roadmap Link */}
            <Card className="bg-navy text-slate-100 border-slate-800">
              <CardContent className="p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="text-xs font-semibold uppercase tracking-wide text-amber-400">
                    Recommended Next Step
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {baselineGap.recommendedNextAction}
                  </p>
                </div>
                <Link href="/roadmap" className="shrink-0">
                  <Button variant="accent">
                    View Personalised Roadmap
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* AI Recommended Careers + Strengths/Weaknesses */}
            {insights && (
              <section className="grid gap-6 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle>Recommended Career Paths &amp; Rationale</CardTitle>
                    <CardDescription>
                      Ranked from your background, interests, skills, and assessment.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-3 sm:grid-cols-2">
                    {insights.recommendedCareers.map((item) => (
                      <div
                        key={item.careerId + item.title}
                        className="rounded-xl border border-border bg-muted/30 p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-sm text-foreground">
                            {item.title}
                          </span>
                          <Badge
                            variant={
                              item.fitLabel === "Strong Fit"
                                ? "emerald"
                                : item.fitLabel === "Good Fit"
                                  ? "amber"
                                  : "outline"
                            }
                          >
                            {item.fitLabel}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {item.whyItMatches}
                        </p>
                        <p className="text-xs font-medium text-amber-800">
                          Next: {item.nextStep}
                        </p>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Strengths &amp; Focus Areas</CardTitle>
                    <CardDescription>
                      Derived from your profile and quiz signals.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-1.5">
                      <div className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                        Strengths
                      </div>
                      <ul className="space-y-1 text-xs text-foreground">
                        {insights.strengths.map((s) => (
                          <li key={s} className="flex items-start gap-1.5">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 mt-0.5 shrink-0" />
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-xs font-semibold uppercase tracking-wide text-amber-700">
                        Priority Gaps
                      </div>
                      <ul className="space-y-1 text-xs text-foreground">
                        {insights.weaknesses.map((w) => (
                          <li key={w} className="flex items-start gap-1.5">
                            <AlertTriangle className="h-3.5 w-3.5 text-amber-600 mt-0.5 shrink-0" />
                            <span>{w}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </section>
            )}

            {/* Visual Comparison + Existing Skills */}
            <section className="grid gap-6 lg:grid-cols-5">
              <Card className="lg:col-span-3">
                <CardHeader>
                  <CardTitle>Required vs. Current Skill Levels</CardTitle>
                  <CardDescription>
                    Visual comparison for {focusedCareer.title} (scale 0–5).
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <SkillBaselineChart data={chartData} />
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Existing Skills ({baselineGap.existingSkills.length})</CardTitle>
                  <CardDescription>
                    Current proficiency signals carried into your plan.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  {baselineGap.existingSkills.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No matching role skills yet—your roadmap begins cleanly from Beginner foundations.
                    </p>
                  ) : (
                    baselineGap.existingSkills.map((skill) => (
                      <div
                        key={skill.skill}
                        className="flex items-center justify-between gap-2 rounded-lg border border-border p-3"
                      >
                        <div>
                          <div className="text-sm font-medium">{skill.skill}</div>
                          <div className="text-[11px] text-muted-foreground">
                            {skill.signal === "quiz_checked"
                              ? "Quiz-checked + self-rated"
                              : "Self-reported"}
                          </div>
                        </div>
                        <Badge variant="emerald" className="font-mono">
                          {skill.currentLevel}/{skill.requiredLevel}
                        </Badge>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </section>

            {/* Missing Skills Breakdown with Gap Level Filter */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold tracking-tight">
                    Missing &amp; Developing Skills ({baselineGap.missingSkills.length})
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Categorised by gap level (Beginner, Intermediate, Advanced) and role priority.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(["All", "Beginner", "Intermediate", "Advanced"] as GapFilter[]).map(
                    (lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setGapFilter(lvl)}
                        className={cn(
                          "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                          gapFilter === lvl
                            ? "border-navy bg-navy text-white"
                            : "border-border bg-card text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {lvl}
                      </button>
                    )
                  )}
                </div>
              </div>

              {filteredMissing.length === 0 ? (
                <Card>
                  <CardContent className="p-6 text-sm text-muted-foreground">
                    No missing skills match the selected filter.
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {filteredMissing.map((item) => {
                    const level =
                      item.gapLevel ??
                      classifyGapLevel(item.currentLevel, item.requiredLevel);
                    return (
                      <Card key={item.skill}>
                        <CardHeader className="pb-3 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <CardTitle className="text-base">{item.skill}</CardTitle>
                            <div className="flex flex-wrap gap-1.5">
                              <Badge
                                variant={
                                  item.priority === "critical"
                                    ? "rose"
                                    : item.priority === "important"
                                      ? "amber"
                                      : "outline"
                                }
                                className="capitalize"
                              >
                                {item.priority}
                              </Badge>
                              <Badge variant="outline">{level} Gap</Badge>
                            </div>
                          </div>
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span>
                              Current: <strong className="font-mono">{item.currentLevel}/5</strong>
                            </span>
                            <span>
                              Target: <strong className="font-mono">{item.requiredLevel}/5</strong>
                            </span>
                          </div>
                          <Progress
                            value={Math.round(
                              (item.currentLevel / Math.max(1, item.requiredLevel)) * 100
                            )}
                          />
                        </CardHeader>

                        <CardContent className="space-y-3">
                          {item.reason && (
                            <p className="text-xs text-muted-foreground leading-relaxed">
                              {item.reason}
                            </p>
                          )}

                          <div className="space-y-1.5">
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                              <BookOpen className="h-3.5 w-3.5 text-amber-600" />
                              Suggested Resources
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {item.suggestedResources.map((res) => (
                                <a
                                  key={res.url}
                                  href={res.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2.5 py-1 text-xs text-foreground hover:border-amber-500 transition-colors"
                                >
                                  {res.title}
                                  <ExternalLink className="h-3 w-3 text-muted-foreground" />
                                </a>
                              ))}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
