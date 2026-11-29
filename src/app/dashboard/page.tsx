"use client";

import { DashboardOverview } from "@/components/dashboard/DashboardOverview";
import { AppShell } from "@/components/layout/AppShell";
import { useCareer } from "@/components/shared/CareerProvider";
import { EmptyStateGate } from "@/components/shared/EmptyStateGate";

export default function DashboardPage() {
  const { state, isHydrated } = useCareer();

  return (
    <AppShell>
      {!isHydrated ? (
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="h-44 rounded-2xl border border-border bg-card animate-pulse" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="h-28 rounded-xl border border-border bg-card animate-pulse" />
            <div className="h-28 rounded-xl border border-border bg-card animate-pulse" />
            <div className="h-28 rounded-xl border border-border bg-card animate-pulse" />
            <div className="h-28 rounded-xl border border-border bg-card animate-pulse" />
          </div>
        </div>
      ) : !state.profile ? (
        <EmptyStateGate />
      ) : (
        <DashboardOverview />
      )}
    </AppShell>
  );
}
