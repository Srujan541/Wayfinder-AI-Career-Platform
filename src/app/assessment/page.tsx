"use client";

import { ClipboardCheck } from "lucide-react";
import { SkillQuiz } from "@/components/assessment/SkillQuiz";
import { AppShell } from "@/components/layout/AppShell";
import { useCareer } from "@/components/shared/CareerProvider";
import { EmptyStateGate } from "@/components/shared/EmptyStateGate";
import { Badge } from "@/components/ui/badge";

export default function AssessmentPage() {
  const { state, isHydrated } = useCareer();

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="space-y-1.5">
          <Badge variant="amber">
            <ClipboardCheck className="h-3.5 w-3.5" />
            Skill Assessment
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Evaluate Your Technical Baseline
          </h1>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Questions adapt to your target career and self-rated skills. Results combine with your
            profile to sharpen skill-gap diagnosis and AI roadmap recommendations.
          </p>
        </div>

        {!isHydrated ? (
          <div className="h-80 rounded-xl border border-border bg-card animate-pulse" />
        ) : !state.profile ? (
          <EmptyStateGate />
        ) : (
          <SkillQuiz key={state.profile.id} />
        )}
      </div>
    </AppShell>
  );
}
