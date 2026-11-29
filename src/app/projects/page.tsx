"use client";

import * as React from "react";
import Link from "next/link";
import {
  Bookmark,
  CheckCircle2,
  FolderKanban,
  LayoutDashboard,
  Search,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { useCareer } from "@/components/shared/CareerProvider";
import { EmptyStateGate } from "@/components/shared/EmptyStateGate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PROJECT_CATEGORIES, PROJECT_TEMPLATES } from "@/data/projects";
import { computeSkillGap, rankCareersForStudent } from "@/lib/assessment/scoring";
import { cn } from "@/lib/utils";
import {
  UNDECIDED_CAREER_ID,
  type ProjectDifficulty,
  type ProjectRecommendation,
} from "@/types/career";

type DifficultyFilter = "All" | ProjectDifficulty;

export default function ProjectsPage() {
  const {
    state,
    isHydrated,
    toggleSaveProject,
    updateProjectStatus,
    toggleProjectStep,
  } = useCareer();

  const [query, setQuery] = React.useState("");
  const [difficultyFilter, setDifficultyFilter] =
    React.useState<DifficultyFilter>("All");
  const [categoryFilter, setCategoryFilter] = React.useState<string>("All");

  const profile = state.profile;

  const missingSkillNames = React.useMemo(() => {
    if (!profile) return new Set<string>();
    const gap =
      state.skillGap ??
      computeSkillGap(profile, profile.targetCareerId, state.assessment);
    return new Set(gap.missingSkills.map((m) => m.skill));
  }, [profile, state.skillGap, state.assessment]);

  const activeRoadmapTopics = React.useMemo(() => {
    const firstOpen =
      state.roadmap.find((s) => s.tasks.some((t) => !t.completed)) ??
      state.roadmap[0];
    return new Set(firstOpen?.topics ?? []);
  }, [state.roadmap]);

  const mergedProjects = React.useMemo<ProjectRecommendation[]>(() => {
    const byId = new Map<string, ProjectRecommendation>();
    for (const stored of state.projects) {
      byId.set(stored.id, stored);
    }
    for (const tpl of PROJECT_TEMPLATES) {
      if (!byId.has(tpl.id)) {
        byId.set(tpl.id, {
          id: tpl.id,
          title: tpl.title,
          category: tpl.category,
          difficulty: tpl.difficulty,
          estimatedDuration: tpl.estimatedDuration,
          skillsCovered: tpl.skillsCovered,
          technologies: tpl.technologies,
          description: tpl.description,
          expectedOutcome: tpl.expectedOutcome,
          steps: tpl.steps,
          completedSteps: [],
          saved: false,
          status: "not_started",
        });
      }
    }
    return Array.from(byId.values());
  }, [state.projects]);

  const recommendedProjects = React.useMemo(() => {
    if (!profile) return [];
    const rankedCareers = rankCareersForStudent(profile, state.assessment);
    const preferredCareerIds =
      profile.targetCareerId === UNDECIDED_CAREER_ID
        ? new Set(rankedCareers.slice(0, 2).map((r) => r.career.id))
        : new Set([profile.targetCareerId]);

    return mergedProjects
      .map((proj) => {
        const tpl = PROJECT_TEMPLATES.find((t) => t.id === proj.id);
        const careerMatch =
          tpl?.careerIds.some((id) => preferredCareerIds.has(id)) ?? true;
        const gapHits = proj.skillsCovered.filter((s) =>
          missingSkillNames.has(s)
        ).length;
        const roadmapHits = proj.skillsCovered.filter((s) =>
          activeRoadmapTopics.has(s)
        ).length;
        const levelBonus =
          profile.experienceLevel === "beginner" && proj.difficulty === "Beginner"
            ? 2
            : 0;
        const score =
          (careerMatch ? 6 : 0) + gapHits * 3 + roadmapHits * 2 + levelBonus;

        return { project: proj, score, gapHits };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [profile, state.assessment, mergedProjects, missingSkillNames, activeRoadmapTopics]);

  const filteredProjects = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return mergedProjects.filter((proj) => {
      const matchesDifficulty =
        difficultyFilter === "All" || proj.difficulty === difficultyFilter;
      const matchesCategory =
        categoryFilter === "All"
          ? true
          : categoryFilter === "Saved"
            ? Boolean(proj.saved || proj.status !== "not_started")
            : proj.category === categoryFilter;
      const matchesQuery =
        !q ||
        proj.title.toLowerCase().includes(q) ||
        proj.description.toLowerCase().includes(q) ||
        proj.skillsCovered.some((s) => s.toLowerCase().includes(q)) ||
        proj.technologies.some((t) => t.toLowerCase().includes(q));

      return matchesDifficulty && matchesCategory && matchesQuery;
    });
  }, [mergedProjects, difficultyFilter, categoryFilter, query]);

  const savedCount = mergedProjects.filter((p) => p.saved).length;
  const inProgressCount = mergedProjects.filter(
    (p) => p.status === "in_progress"
  ).length;
  const completedCount = mergedProjects.filter(
    (p) => p.status === "completed"
  ).length;

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <Badge variant="amber">
              <FolderKanban className="h-3.5 w-3.5" />
              Practical Projects &amp; Tracker
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Build Gap-Closing Portfolio Projects
            </h1>
            <p className="text-sm text-muted-foreground max-w-2xl">
              Save projects, track implementation steps, and mark progress as Not Started, In
              Progress, or Completed—updates sync live to your Dashboard.
            </p>
          </div>
          <Link href="/dashboard">
            <Button variant="outline" size="sm">
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </Button>
          </Link>
        </div>

        {!isHydrated ? (
          <div className="h-80 rounded-xl border border-border bg-card animate-pulse" />
        ) : !profile ? (
          <EmptyStateGate />
        ) : (
          <>
            {/* Tracker Summary Strip */}
            <section className="grid gap-4 sm:grid-cols-3">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                    <Bookmark className="h-3.5 w-3.5 text-amber-600" />
                    Saved Projects
                  </CardTitle>
                </CardHeader>
                <CardContent className="font-mono text-2xl font-bold">
                  {savedCount}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                    In Progress
                  </CardTitle>
                </CardHeader>
                <CardContent className="font-mono text-2xl font-bold">
                  {inProgressCount}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    Completed Projects
                  </CardTitle>
                </CardHeader>
                <CardContent className="font-mono text-2xl font-bold">
                  {completedCount}
                </CardContent>
              </Card>
            </section>

            {/* Recommended Next Based on Gaps & Roadmap */}
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-600" />
                <h2 className="text-lg font-bold tracking-tight">
                  Recommended Next For Your Skill Gaps
                </h2>
              </div>
              <div className="grid gap-5 lg:grid-cols-3">
                {recommendedProjects.map(({ project, gapHits }) => (
                  <ProjectCard
                    key={`rec-${project.id}`}
                    project={project}
                    missingSkillNames={missingSkillNames}
                    recommendedReason={
                      gapHits > 0
                        ? `Covers ${gapHits} of your missing skills and aligns with your current career plan.`
                        : "Matches your target career stack and experience level."
                    }
                    onToggleSave={toggleSaveProject}
                    onStatusChange={updateProjectStatus}
                    onToggleStep={toggleProjectStep}
                  />
                ))}
              </div>
            </section>

            {/* Filters & Full Catalog */}
            <section className="space-y-4 pt-2">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="relative max-w-sm w-full">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search projects, skills, or tech..."
                    className="pl-9"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(["All", "Beginner", "Intermediate", "Advanced"] as DifficultyFilter[]).map(
                    (lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setDifficultyFilter(lvl)}
                        className={cn(
                          "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                          difficultyFilter === lvl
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

              <div className="flex flex-wrap gap-1.5">
                {["All", "Saved", ...PROJECT_CATEGORIES].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                      categoryFilter === cat
                        ? "border-amber-500 bg-amber-500/15 text-amber-900"
                        : "border-border bg-card text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {cat === "Saved" ? `Saved & Active (${savedCount})` : cat}
                  </button>
                ))}
              </div>

              {filteredProjects.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center text-sm text-muted-foreground">
                    No projects matched your current filters.
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-5 md:grid-cols-2">
                  {filteredProjects.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      missingSkillNames={missingSkillNames}
                      onToggleSave={toggleSaveProject}
                      onStatusChange={updateProjectStatus}
                      onToggleStep={toggleProjectStep}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
