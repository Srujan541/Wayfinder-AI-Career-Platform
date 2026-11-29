"use client";

import * as React from "react";
import Link from "next/link";
import {
  Compass,
  FolderKanban,
  LayoutDashboard,
  Search,
  Sparkles,
  UserCog,
} from "lucide-react";
import { CareerCard } from "@/components/careers/CareerCard";
import { AppShell } from "@/components/layout/AppShell";
import { useCareer } from "@/components/shared/CareerProvider";
import { EmptyStateGate } from "@/components/shared/EmptyStateGate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  getRecommendedFutureSkills,
  getStarterProjectSuggestion,
  rankCareersForStudent,
} from "@/lib/assessment/scoring";
import { cn } from "@/lib/utils";
import { UNDECIDED_CAREER_ID } from "@/types/career";

type FitFilter = "all" | "Strong Fit" | "Good Fit";

export default function CareersPage() {
  const { state, isHydrated, selectTargetCareer } = useCareer();
  const [query, setQuery] = React.useState("");
  const [fitFilter, setFitFilter] = React.useState<FitFilter>("all");
  const [justSelectedTitle, setJustSelectedTitle] = React.useState<string | null>(null);

  const profile = state.profile;

  const ranked = React.useMemo(() => {
    if (!profile) return [];
    return rankCareersForStudent(profile, state.assessment);
  }, [profile, state.assessment]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return ranked.filter((item) => {
      const matchesFilter = fitFilter === "all" || item.fitLabel === fitFilter;
      const matchesQuery =
        !q ||
        item.career.title.toLowerCase().includes(q) ||
        item.career.description.toLowerCase().includes(q) ||
        item.career.technologies.some((t) => t.toLowerCase().includes(q)) ||
        item.career.requiredSkills.some((s) => s.name.toLowerCase().includes(q));
      return matchesFilter && matchesQuery;
    });
  }, [ranked, query, fitFilter]);

  const topTwo = ranked.slice(0, 2);
  const isUndecided = profile?.targetCareerId === UNDECIDED_CAREER_ID;

  const futureSkills = React.useMemo(() => {
    if (!profile || topTwo.length === 0) return [];
    return getRecommendedFutureSkills(profile, topTwo, 4);
  }, [profile, topTwo]);

  const starterProject = React.useMemo(() => {
    if (!profile || topTwo.length === 0) return undefined;
    return getStarterProjectSuggestion(
      topTwo.map((t) => t.career.id),
      profile.experienceLevel
    );
  }, [profile, topTwo]);

  const handleSelectTarget = (careerId: string) => {
    selectTargetCareer(careerId);
    const chosen = ranked.find((r) => r.career.id === careerId)?.career.title ?? null;
    setJustSelectedTitle(chosen);
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <Badge variant="amber">
              <Compass className="h-3.5 w-3.5" />
              Career Exploration
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Explore Tech Career Paths
            </h1>
            <p className="text-sm text-muted-foreground max-w-2xl">
              Ranked dynamically using your interests, self-rated skills, and weekly study bandwidth.
            </p>
          </div>
          {profile && (
            <div className="flex flex-wrap gap-2">
              <Link href="/dashboard">
                <Button variant="outline" size="sm">
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Button>
              </Link>
              <Link href="/profile">
                <Button variant="outline" size="sm">
                  <UserCog className="h-4 w-4" />
                  Edit Profile ({profile.weeklyHours}h/wk)
                </Button>
              </Link>
            </div>
          )}
        </div>

        {!isHydrated ? (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="h-72 rounded-xl border border-border bg-card animate-pulse" />
            <div className="h-72 rounded-xl border border-border bg-card animate-pulse" />
          </div>
        ) : !profile ? (
          <EmptyStateGate />
        ) : (
          <>
            {/* Undecided Student Recommendation Banner (Scenario A) */}
            {isUndecided && topTwo.length > 0 && (
              <Card className="border-amber-500/40 bg-navy text-slate-100">
                <CardContent className="p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <Badge className="bg-amber-500/20 text-amber-300 border-amber-400/30">
                        <Sparkles className="h-3.5 w-3.5" />
                        Recommended for Exploratory Mode (Goal: Not Sure)
                      </Badge>
                      <h2 className="text-lg sm:text-xl font-semibold text-white">
                        Top Matches: {topTwo.map((t) => t.career.title).join(" & ")}
                      </h2>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {topTwo.map((item) => (
                        <Button
                          key={item.career.id}
                          variant="accent"
                          size="sm"
                          onClick={() => handleSelectTarget(item.career.id)}
                        >
                          Choose {item.career.title}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <p className="text-sm text-slate-300 leading-relaxed">
                    Because your career goal is currently{" "}
                    <span className="font-semibold text-white">Not sure</span>, Wayfinder
                    matched your background in{" "}
                    <span className="text-amber-300">
                      {Object.keys(profile.selfRatedSkills).join(", ") || "core foundations"}
                    </span>{" "}
                    and interests in{" "}
                    <span className="text-amber-300">
                      {profile.interests.join(", ")}
                    </span>{" "}
                    to highlight your strongest paths. Suggested next step: explore both
                    paths through introductory modules and a beginner project.
                  </p>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {futureSkills.length > 0 && (
                      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-2">
                        <div className="text-xs font-semibold uppercase tracking-wide text-amber-400">
                          Recommended Future Skills
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {futureSkills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-full border border-slate-700 bg-navy px-2.5 py-1 text-xs text-slate-200"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {starterProject && (
                      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-amber-400">
                            <FolderKanban className="h-3.5 w-3.5" />
                            Suggested Starter Action
                          </span>
                          <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-mono text-amber-300">
                            {starterProject.difficulty}
                          </span>
                        </div>
                        <div className="text-sm font-medium text-white">
                          {starterProject.title}
                        </div>
                        <p className="text-xs text-slate-400">
                          {starterProject.description}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {justSelectedTitle && (
              <div
                role="status"
                className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 flex flex-wrap items-center justify-between gap-3"
              >
                <span>
                  Target career locked to <strong>{justSelectedTitle}</strong>. Your
                  dashboard readiness and skill gap baseline updated automatically.
                </span>
                <Link href="/dashboard">
                  <Button size="sm" variant="outline" className="bg-white">
                    View Updated Dashboard
                  </Button>
                </Link>
              </div>
            )}

            {/* Search & Fit Filters */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative max-w-sm w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search roles, skills, or technologies..."
                  className="pl-9"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {(["all", "Strong Fit", "Good Fit"] as FitFilter[]).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setFitFilter(option)}
                    className={cn(
                      "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                      fitFilter === option
                        ? "border-navy bg-navy text-white"
                        : "border-border bg-card text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {option === "all" ? `All (${ranked.length})` : option}
                  </button>
                ))}
              </div>
            </div>

            {filtered.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center text-sm text-muted-foreground">
                  No career paths matched your search. Clear filters to view all 7 tech paths.
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {filtered.map((rec) => (
                  <CareerCard
                    key={rec.career.id}
                    recommendation={rec}
                    isTarget={profile.targetCareerId === rec.career.id}
                    onSelectTarget={handleSelectTarget}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
