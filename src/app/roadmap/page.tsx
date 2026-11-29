"use client";

import { Map } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { RoadmapTimeline } from "@/components/roadmap/RoadmapTimeline";
import { useCareer } from "@/components/shared/CareerProvider";
import { EmptyStateGate } from "@/components/shared/EmptyStateGate";
import { Badge } from "@/components/ui/badge";

export default function RoadmapPage() {
  const { state, isHydrated } = useCareer();

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="space-y-1.5">
          <Badge variant="amber">
            <Map className="h-3.5 w-3.5" />
            My Learning Roadmap
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Personalised Time-Adapted Roadmap
          </h1>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Structured week-by-week stages fitted to your weekly availability, existing skills,
            and priority career gaps. Check off tasks to update your dashboard progress.
          </p>
        </div>

        {!isHydrated ? (
          <div className="h-80 rounded-xl border border-border bg-card animate-pulse" />
        ) : !state.profile ? (
          <EmptyStateGate />
        ) : (
          <RoadmapTimeline key={`${state.profile.id}-${state.profile.updatedAt}`} />
        )}
      </div>
    </AppShell>
  );
}
