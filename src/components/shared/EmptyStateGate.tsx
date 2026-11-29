"use client";

import Link from "next/link";
import { Compass, Sparkles, UserPlus } from "lucide-react";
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
import { DEMO_PRESETS } from "@/data/demoProfile";

interface EmptyStateGateProps {
  title?: string;
  description?: string;
}

export function EmptyStateGate({
  title = "Create your student profile to unlock personalised guidance",
  description = "Wayfinder tailors career recommendations, skill gaps, and roadmaps around your background, skills, and weekly study bandwidth.",
}: EmptyStateGateProps) {
  const { loadDemoPreset } = useCareer();

  return (
    <div className="mx-auto max-w-2xl py-8">
      <Card className="border-border">
        <CardHeader className="space-y-3">
          <Badge variant="amber" className="w-fit">
            <Compass className="h-3.5 w-3.5" />
            Profile Required
          </Badge>
          <CardTitle className="text-xl">{title}</CardTitle>
          <CardDescription className="text-sm leading-relaxed">
            {description}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex flex-wrap gap-3">
            <Link href="/onboarding">
              <Button variant="accent" size="lg">
                <UserPlus className="h-4 w-4" />
                Start Student Onboarding
              </Button>
            </Link>
          </div>

          <div className="rounded-xl border border-border bg-muted/60 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              Or load a sample student profile in 1 click
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {DEMO_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => loadDemoPreset(preset.id)}
                  className="text-left rounded-lg border border-border bg-card p-3 hover:border-amber-500 transition-colors cursor-pointer"
                >
                  <div className="text-xs font-semibold text-foreground">
                    {preset.label}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {preset.description}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
