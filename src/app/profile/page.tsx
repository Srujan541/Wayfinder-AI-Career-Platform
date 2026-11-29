"use client";

import { AppShell } from "@/components/layout/AppShell";
import { ProfileForm } from "@/components/onboarding/ProfileForm";
import { useCareer } from "@/components/shared/CareerProvider";
import { EmptyStateGate } from "@/components/shared/EmptyStateGate";
import { Badge } from "@/components/ui/badge";

export default function ProfilePage() {
  const { state, isHydrated } = useCareer();

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="space-y-1.5">
          <Badge variant="outline">Student Profile</Badge>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Profile & Learning Preferences
          </h1>
          <p className="text-sm text-muted-foreground">
            Update your skills, career target, or weekly study hours anytime to recalculate recommendations.
          </p>
        </div>

        {!isHydrated ? (
          <div className="h-80 rounded-xl border border-border bg-card animate-pulse" />
        ) : !state.profile ? (
          <EmptyStateGate />
        ) : (
          <ProfileForm
            key={state.profile.updatedAt}
            mode="profile"
            initialProfile={state.profile}
          />
        )}
      </div>
    </AppShell>
  );
}
