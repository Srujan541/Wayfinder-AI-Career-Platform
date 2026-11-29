"use client";

import * as React from "react";
import {
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Layers,
  Sparkles,
  Target,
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
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { CareerMatchRecommendation } from "@/types/career";

interface CareerCardProps {
  recommendation: CareerMatchRecommendation;
  isTarget: boolean;
  onSelectTarget: (careerId: string) => void;
}

export function CareerCard({
  recommendation,
  isTarget,
  onSelectTarget,
}: CareerCardProps) {
  const [expanded, setExpanded] = React.useState(false);
  const { career, matchScore, fitLabel, reasons, matchedSkills } = recommendation;

  const fitVariant =
    fitLabel === "Strong Fit"
      ? "emerald"
      : fitLabel === "Good Fit"
        ? "amber"
        : "outline";

  const matchedNormalized = new Set(
    matchedSkills.map((item) => item.replace(" (developing)", ""))
  );

  return (
    <Card
      className={cn(
        "flex flex-col justify-between transition-all",
        isTarget && "border-amber-500 ring-1 ring-amber-500/40"
      )}
    >
      <div>
        <CardHeader className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant={fitVariant}>
              {fitLabel} · <span className="font-mono">{matchScore}%</span>
            </Badge>
            {isTarget && (
              <Badge variant="navy">
                <Target className="h-3 w-3 text-amber-400" />
                Active Goal
              </Badge>
            )}
          </div>
          <div>
            <CardTitle className="text-lg">{career.title}</CardTitle>
            <CardDescription className="mt-1.5 text-sm leading-relaxed">
              {career.description}
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Why this fits */}
          <div className="rounded-lg bg-muted/60 p-3 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              Why this matches your profile
            </div>
            <ul className="space-y-1 text-xs text-muted-foreground">
              {reasons.map((reason) => (
                <li key={reason} className="flex items-start gap-1.5">
                  <span className="mt-1 h-1 w-1 rounded-full bg-amber-500 shrink-0" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Required Skills */}
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-foreground">Required Skills</div>
            <div className="flex flex-wrap gap-1.5">
              {career.requiredSkills.map((req) => {
                const hasSkill = matchedNormalized.has(req.name);
                return (
                  <Badge
                    key={req.name}
                    variant={hasSkill ? "emerald" : "outline"}
                    className="text-[11px]"
                  >
                    {hasSkill && <CheckCircle2 className="h-3 w-3" />}
                    {req.name}
                  </Badge>
                );
              })}
            </div>
          </div>

          {/* Recommended Technologies */}
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-foreground">
              Recommended Technologies
            </div>
            <div className="flex flex-wrap gap-1.5">
              {career.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Expandable Progression & Opportunity Prep */}
          {expanded && (
            <div className="pt-2 space-y-4">
              <Separator />
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <Layers className="h-3.5 w-3.5 text-amber-600" />
                  Expected Learning Progression
                </div>
                <ol className="space-y-1.5 text-xs text-muted-foreground list-decimal list-inside">
                  {career.progressionSummary.map((stage) => (
                    <li key={stage}>{stage}</li>
                  ))}
                </ol>
              </div>

              <div className="space-y-2 rounded-lg border border-border p-3 bg-card">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <Briefcase className="h-3.5 w-3.5 text-amber-600" />
                  Opportunity & Interview Prep Focus
                </div>
                <ul className="space-y-1 text-xs text-muted-foreground">
                  {career.interviewPrep.coreTopics.map((topic) => (
                    <li key={topic}>• {topic}</li>
                  ))}
                </ul>
                <p className="text-[11px] text-amber-800 bg-amber-500/10 rounded px-2 py-1.5">
                  <strong>Portfolio Tip:</strong> {career.interviewPrep.portfolioTip}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </div>

      <CardFooter className="flex items-center justify-between gap-2 pt-2 border-t border-border/60">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setExpanded((prev) => !prev)}
        >
          {expanded ? (
            <>
              Hide Details <ChevronUp className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              Progression & Prep <ChevronDown className="h-3.5 w-3.5" />
            </>
          )}
        </Button>

        <Button
          type="button"
          variant={isTarget ? "secondary" : "accent"}
          size="sm"
          onClick={() => onSelectTarget(career.id)}
        >
          {isTarget ? "Selected Goal" : "Set as Target Career"}
        </Button>
      </CardFooter>
    </Card>
  );
}
