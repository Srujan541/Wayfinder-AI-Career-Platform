"use client";

import * as React from "react";
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { ProjectRecommendation, ProjectStatus } from "@/types/career";

interface ProjectCardProps {
  project: ProjectRecommendation;
  missingSkillNames: Set<string>;
  recommendedReason?: string;
  onToggleSave: (project: ProjectRecommendation) => void;
  onStatusChange: (project: ProjectRecommendation, status: ProjectStatus) => void;
  onToggleStep: (project: ProjectRecommendation, stepLabel: string) => void;
}

const STATUS_OPTIONS: { value: ProjectStatus; label: string }[] = [
  { value: "not_started", label: "Not Started" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
];

export function ProjectCard({
  project,
  missingSkillNames,
  recommendedReason,
  onToggleSave,
  onStatusChange,
  onToggleStep,
}: ProjectCardProps) {
  const [expanded, setExpanded] = React.useState(false);

  const completedSteps = project.completedSteps ?? [];
  const stepPct =
    project.steps.length > 0
      ? Math.round((completedSteps.length / project.steps.length) * 100)
      : 0;

  const gapsClosedCount = project.skillsCovered.filter((s) =>
    missingSkillNames.has(s)
  ).length;

  return (
    <Card
      className={cn(
        "flex flex-col justify-between transition-all",
        project.status === "completed" && "border-emerald-500/50 bg-emerald-500/5",
        project.status === "in_progress" && "border-amber-500/50"
      )}
    >
      <div>
        <CardHeader className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge
                variant={
                  project.difficulty === "Beginner"
                    ? "emerald"
                    : project.difficulty === "Intermediate"
                      ? "amber"
                      : "navy"
                }
              >
                {project.difficulty}
              </Badge>
              {project.category && (
                <Badge variant="outline">{project.category}</Badge>
              )}
              {gapsClosedCount > 0 && (
                <Badge variant="amber" className="text-[11px]">
                  <Sparkles className="h-3 w-3" />
                  Closes {gapsClosedCount} gap{gapsClosedCount > 1 ? "s" : ""}
                </Badge>
              )}
            </div>

            <button
              type="button"
              onClick={() => onToggleSave(project)}
              aria-label={project.saved ? "Remove from saved" : "Save project"}
              className={cn(
                "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                project.saved
                  ? "border-amber-500 bg-amber-500/15 text-amber-900"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              )}
            >
              <Bookmark
                className={cn("h-3.5 w-3.5", project.saved && "fill-amber-500 text-amber-600")}
              />
              {project.saved ? "Saved" : "Save"}
            </button>
          </div>

          <div>
            <CardTitle className="text-base sm:text-lg leading-snug">
              {project.title}
            </CardTitle>
            {project.estimatedDuration && (
              <div className="mt-1 flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
                <Clock className="h-3.5 w-3.5 text-amber-600" />
                {project.estimatedDuration}
              </div>
            )}
            <CardDescription className="mt-2 text-sm leading-relaxed">
              {project.description}
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {recommendedReason && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-950">
              <strong>Why now:</strong> {recommendedReason}
            </div>
          )}

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-foreground">Skills Covered</div>
            <div className="flex flex-wrap gap-1.5">
              {project.skillsCovered.map((skill) => {
                const closesGap = missingSkillNames.has(skill);
                return (
                  <Badge
                    key={skill}
                    variant={closesGap ? "amber" : "outline"}
                    className="text-[11px]"
                  >
                    {skill}
                    {closesGap ? " (Gap)" : ""}
                  </Badge>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-foreground">Technologies</div>
            <div className="flex flex-wrap gap-1.5">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground leading-relaxed">
            <strong className="text-foreground">Expected Outcome:</strong>{" "}
            {project.expectedOutcome}
          </div>

          {/* Step completion indicator */}
          {completedSteps.length > 0 && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                <span>Implementation Steps</span>
                <span className="font-mono">
                  {completedSteps.length}/{project.steps.length}
                </span>
              </div>
              <Progress value={stepPct} />
            </div>
          )}

          {expanded && (
            <div className="space-y-2.5 pt-1">
              <Separator />
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Implementation Checklist
              </div>
              <div className="space-y-1.5">
                {project.steps.map((step) => {
                  const checked = completedSteps.includes(step);
                  return (
                    <label
                      key={step}
                      className={cn(
                        "flex items-start gap-2.5 rounded-lg border p-2.5 text-xs cursor-pointer transition-colors",
                        checked
                          ? "border-emerald-300 bg-emerald-50/70 text-emerald-950"
                          : "border-border bg-card hover:bg-muted/40"
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => onToggleStep(project, step)}
                        className="mt-0.5 h-3.5 w-3.5 accent-amber-500 cursor-pointer"
                      />
                      <span className={cn(checked && "line-through opacity-75")}>
                        {step}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </div>

      <CardFooter className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border/60">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setExpanded((prev) => !prev)}
        >
          {expanded ? (
            <>
              Hide Steps <ChevronUp className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              Build Steps ({project.steps.length}) <ChevronDown className="h-3.5 w-3.5" />
            </>
          )}
        </Button>

        <div className="flex items-center gap-1 rounded-lg border border-border bg-muted/40 p-1">
          {STATUS_OPTIONS.map((opt) => {
            const active = project.status === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onStatusChange(project, opt.value)}
                className={cn(
                  "rounded-md px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer inline-flex items-center gap-1",
                  active
                    ? opt.value === "completed"
                      ? "bg-emerald-600 text-white"
                      : opt.value === "in_progress"
                        ? "bg-amber-500 text-navy font-semibold"
                        : "bg-navy text-white"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {active && opt.value === "completed" && (
                  <CheckCircle2 className="h-3 w-3" />
                )}
                {opt.label}
              </button>
            );
          })}
        </div>
      </CardFooter>
    </Card>
  );
}
