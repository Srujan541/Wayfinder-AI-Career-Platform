"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FolderKanban,
  Loader2,
  Map,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { AiSourceBadge } from "@/components/shared/AiSourceBadge";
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
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { getCareerById } from "@/data/careers";
import { fetchCareerPlan } from "@/lib/ai/clientPlan";
import { rankCareersForStudent } from "@/lib/assessment/scoring";
import { cn } from "@/lib/utils";
import { UNDECIDED_CAREER_ID } from "@/types/career";

function formatMinutes(minutes?: number): string {
  if (!minutes) return "2h";
  if (minutes < 60) return `${minutes}m`;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
}

export function RoadmapTimeline() {
  const {
    state,
    updateStudySchedule,
    applyGeneratedPlan,
    toggleRoadmapTask,
  } = useCareer();

  const profile = state.profile;
  const [hoursInput, setHoursInput] = React.useState(profile?.weeklyHours ?? 10);
  const [weeksInput, setWeeksInput] = React.useState(profile?.durationWeeks ?? 12);
  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  if (!profile) return null;

  const ranked = rankCareersForStudent(profile, state.assessment);
  const targetTitle =
    profile.targetCareerId === UNDECIDED_CAREER_ID
      ? `Exploratory Track (${ranked[0]?.career.title})`
      : getCareerById(profile.targetCareerId)?.title ?? "Career Track";

  const handleGenerate = async (overrideSchedule = false) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const effectiveProfile = overrideSchedule
        ? {
            ...profile,
            weeklyHours: hoursInput,
            durationWeeks: weeksInput,
          }
        : profile;

      if (overrideSchedule) {
        updateStudySchedule(hoursInput, weeksInput);
      }

      const plan = await fetchCareerPlan(effectiveProfile, state.assessment);
      applyGeneratedPlan(plan);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Unable to generate roadmap right now. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const stages = state.roadmap;
  const totalTasks = stages.reduce((acc, s) => acc + s.tasks.length, 0);
  const completedTasks = stages.reduce(
    (acc, s) => acc + s.tasks.filter((t) => t.completed).length,
    0
  );
  const overallPct =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const totalPlannedHours = stages.reduce((acc, s) => acc + s.estimatedHours, 0);

  return (
    <div className="space-y-6">
      {/* Schedule & Generation Controls */}
      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="navy">{targetTitle}</Badge>
                {state.roadmapSource && (
                  <AiSourceBadge
                    source={state.roadmapSource}
                    fallbackReason={state.aiInsights?.fallbackReason}
                  />
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Roadmap stages adapt automatically to your weekly study budget and missing skills.
              </p>
            </div>

            <Button
              variant="accent"
              disabled={loading}
              onClick={() => handleGenerate(true)}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating Roadmap...
                </>
              ) : stages.length > 0 ? (
                <>
                  <RefreshCw className="h-4 w-4" />
                  Adapt &amp; Regenerate
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate My Roadmap
                </>
              )}
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 rounded-xl border border-border bg-muted/40 p-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <Label htmlFor="roadmap-hours">Weekly Learning Time</Label>
                <span className="font-mono font-semibold text-amber-700">
                  {hoursInput} hrs/week
                </span>
              </div>
              <input
                id="roadmap-hours"
                type="range"
                min={3}
                max={35}
                step={1}
                value={hoursInput}
                onChange={(e) => setHoursInput(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <Label htmlFor="roadmap-weeks">Target Duration</Label>
                <span className="font-mono font-semibold text-amber-700">
                  {weeksInput} weeks
                </span>
              </div>
              <input
                id="roadmap-weeks"
                type="range"
                min={4}
                max={24}
                step={2}
                value={weeksInput}
                onChange={(e) => setWeeksInput(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>
          </div>

          {stages.length > 0 && (
            <div className="space-y-2 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-foreground">
                  Overall Roadmap Progress ({completedTasks}/{totalTasks} tasks completed)
                </span>
                <span className="font-mono text-muted-foreground">
                  {overallPct}% · {totalPlannedHours}h planned
                </span>
              </div>
              <Progress value={overallPct} />
            </div>
          )}
        </CardContent>
      </Card>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-800 flex items-center gap-2"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {errorMsg}
        </div>
      )}

      {stages.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Map className="h-5 w-5 text-amber-500" />
              No Roadmap Generated Yet
            </CardTitle>
            <CardDescription>
              Click <strong>Generate My Roadmap</strong> above to create a{" "}
              {weeksInput}-week plan tailored to {hoursInput} hrs/week and your identified skill gaps.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button
              variant="accent"
              disabled={loading}
              onClick={() => handleGenerate(true)}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Building Plan...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate {weeksInput}-Week Roadmap
                </>
              )}
            </Button>
            <Link href="/skill-gap">
              <Button variant="outline">Review Skill Gaps First</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Timeline Stages */}
          <div className="space-y-5">
            {stages.map((stage, index) => {
              const stageDone = stage.tasks.filter((t) => t.completed).length;
              const stageTotal = stage.tasks.length;
              const isStageComplete = stageTotal > 0 && stageDone === stageTotal;

              return (
                <Card
                  key={stage.id}
                  className={cn(
                    "transition-colors",
                    isStageComplete && "border-emerald-500/50 bg-emerald-500/5"
                  )}
                >
                  <CardHeader className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="navy" className="font-mono">
                          {stage.weekRange}
                        </Badge>
                        <Badge variant="amber">{stage.learningFocus}</Badge>
                        {isStageComplete && (
                          <Badge variant="emerald">
                            <CheckCircle2 className="h-3 w-3" />
                            Stage Complete
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs font-mono text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-amber-600" />
                          ~{stage.estimatedHours}h total
                        </span>
                        <span>
                          {stageDone}/{stageTotal} tasks
                        </span>
                      </div>
                    </div>

                    <div>
                      <CardTitle className="text-lg">
                        Phase {index + 1}: {stage.title}
                      </CardTitle>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-5">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          Learning Objectives &amp; Milestones
                        </div>
                        <ul className="space-y-1 text-sm text-foreground">
                          {stage.objectives.map((obj) => (
                            <li key={obj} className="flex items-start gap-2">
                              <span className="mt-2 h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
                              <span>{obj}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-2">
                        <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          Topics &amp; Skills Covered
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {stage.topics.map((topic) => (
                            <Badge key={topic} variant="outline">
                              {topic}
                            </Badge>
                          ))}
                        </div>
                        {stage.exercises.length > 0 && (
                          <p className="pt-1 text-xs text-muted-foreground">
                            <strong className="text-foreground">Practical Exercise:</strong>{" "}
                            {stage.exercises[0]}
                          </p>
                        )}
                      </div>
                    </div>

                    <Separator />

                    {/* Interactive Checklist */}
                    <div className="space-y-2.5">
                      <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Actionable Tasks (Checked progress syncs to Dashboard)
                      </div>
                      <div className="space-y-2">
                        {stage.tasks.map((task) => (
                          <label
                            key={task.id}
                            className={cn(
                              "flex items-center justify-between gap-3 rounded-lg border p-3 text-sm transition-colors cursor-pointer",
                              task.completed
                                ? "border-emerald-300 bg-emerald-50/70 text-emerald-950"
                                : "border-border bg-card hover:bg-muted/50"
                            )}
                          >
                            <span className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                checked={task.completed}
                                onChange={() => toggleRoadmapTask(stage.id, task.id)}
                                className="h-4 w-4 rounded border-input accent-amber-500 cursor-pointer"
                              />
                              <span className={cn(task.completed && "line-through opacity-75")}>
                                {task.label}
                              </span>
                            </span>
                            <span className="font-mono text-xs text-muted-foreground shrink-0">
                              {formatMinutes(task.estimatedMinutes)}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Recommended Practical Projects Preview */}
          {state.projects.length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <FolderKanban className="h-5 w-5 text-amber-500" />
                      Recommended Practical Projects
                    </CardTitle>
                    <CardDescription>
                      Selected to demonstrate the missing skills targeted in this roadmap.
                    </CardDescription>
                  </div>
                  <Link href="/projects">
                    <Button variant="outline" size="sm">
                      Open Project Tracker
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-3">
                {state.projects.map((proj) => (
                  <div
                    key={proj.id}
                    className="rounded-xl border border-border bg-muted/30 p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="amber">{proj.difficulty}</Badge>
                    </div>
                    <div className="text-sm font-semibold text-foreground">
                      {proj.title}
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {proj.description}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {proj.skillsCovered.slice(0, 3).map((skill) => (
                        <span
                          key={skill}
                          className="rounded bg-card border border-border px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
