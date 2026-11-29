"use client";

import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { ProfileForm } from "@/components/onboarding/ProfileForm";
import { useCareer } from "@/components/shared/CareerProvider";
import { Badge } from "@/components/ui/badge";

export default function OnboardingPage() {
  const { state, isHydrated } = useCareer();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-navy text-white">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-navy">
              <Compass className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight">Wayfinder</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 space-y-6">
        <div className="space-y-2">
          <Badge variant="amber">Student Onboarding</Badge>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Tell Wayfinder where you stand today
          </h1>
          <p className="text-sm text-muted-foreground">
            Your background, skills, and weekly hours carry across career exploration,
            skill-gap diagnosis, and personalised roadmap generation.
          </p>
        </div>

        {!isHydrated ? (
          <div className="h-72 rounded-xl border border-border bg-card animate-pulse" />
        ) : (
          <ProfileForm
            key={state.profile?.updatedAt ?? "onboarding-new"}
            mode="onboarding"
            initialProfile={state.profile}
          />
        )}
      </main>
    </div>
  );
}
