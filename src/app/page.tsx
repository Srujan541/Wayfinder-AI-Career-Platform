"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FolderKanban,
  GitCompareArrows,
  Layers,
  Map,
  Sparkles,
} from "lucide-react";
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

const PAIN_TO_SOLUTION = [
  {
    problem: "Scattered Playlists & Docs",
    solution: "One sequenced multi-week roadmap built around your missing skills and exact weekly study hours.",
    icon: Map,
  },
  {
    problem: "Generic Career Advice",
    solution: "Recommendations tailored to your degree year, interests, self-rated baseline, and quiz checks.",
    icon: GitCompareArrows,
  },
  {
    problem: "No Sense of Progress",
    solution: "Clear readiness indicators, milestone tracking, gap-closing projects, and interview prep focus.",
    icon: Layers,
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Profile & Bandwidth",
    detail: "Share your branch, interests, current skills, and realistic weekly study hours—even if your career goal is 'Not sure'.",
    icon: Compass,
  },
  {
    step: "02",
    title: "Career Fit & Quiz",
    detail: "Compare ranked tech paths with match explanations and take a quick baseline quiz to validate strengths.",
    icon: ClipboardCheck,
  },
  {
    step: "03",
    title: "Skill Gap & AI Roadmap",
    detail: "See critical vs optional missing skills alongside a week-by-week AI roadmap adapted to your timeline.",
    icon: Bot,
  },
  {
    step: "04",
    title: "Projects & Opportunity Prep",
    detail: "Build portfolio projects that close your top gaps, track milestones, and practice role interview topics.",
    icon: FolderKanban,
  },
];

export default function LandingPage() {
  const router = useRouter();
  const { state, isHydrated, loadDemoPreset } = useCareer();
  const hasProfile = isHydrated && Boolean(state.profile);

  const handleLaunchDemo = (presetId: string, defaultRoute: string) => {
    loadDemoPreset(presetId);
    router.push(defaultRoute);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-navy text-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-navy">
              <Compass className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight">Wayfinder</span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/careers"
              className="hidden sm:inline-flex text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Explore Careers
            </Link>
            {hasProfile ? (
              <Link href="/dashboard">
                <Button variant="accent" size="sm">
                  Dashboard ({state.profile?.name.split(" ")[0]})
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            ) : (
              <Link href="/onboarding">
                <Button variant="accent" size="sm">
                  Get Started
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-navy text-slate-100 border-b border-slate-800">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 space-y-8">
            <div className="max-w-3xl space-y-5">
              <Badge className="bg-amber-500/20 text-amber-300 border-amber-400/30">
                <Sparkles className="h-3.5 w-3.5" />
                AI-Powered Career Development Platform
              </Badge>
              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
                Move from career confusion to a structured, measurable path.
              </h1>
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                Wayfinder understands your academic background, current skills, interests,
                and weekly study hours—helping you pick a fitting tech career, diagnose
                skill gaps, follow an adaptive roadmap, and build portfolio projects.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link href="/onboarding">
                  <Button variant="accent" size="lg">
                    Start Your Profile
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/careers">
                  <Button
                    variant="outline"
                    size="lg"
                    className="border-slate-700 bg-slate-900/70 text-slate-100 hover:bg-slate-800 hover:text-white"
                  >
                    Explore 7 Career Tracks
                  </Button>
                </Link>
              </div>
            </div>

            {/* Instant Evaluator Presets */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-amber-400">
                  Instant Demo Scenarios (1-Click Setup)
                </span>
                <span className="text-xs text-slate-400">
                  No sign-up required · Saved locally in your browser
                </span>
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                {DEMO_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleLaunchDemo(preset.id, preset.defaultRoute)}
                    className="group flex items-start justify-between gap-3 rounded-lg border border-slate-800 bg-navy p-3.5 text-left hover:border-amber-500/60 transition-colors cursor-pointer"
                  >
                    <div className="space-y-1">
                      <div className="text-sm font-semibold text-white group-hover:text-amber-300 transition-colors">
                        {preset.label}
                      </div>
                      <p className="text-xs text-slate-400">{preset.description}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-amber-400 shrink-0 mt-1" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Problem -> Solution Strip */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 space-y-8">
          <div className="max-w-2xl space-y-2">
            <Badge variant="outline">Why Students Stall</Badge>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Built to solve scattered learning and generic advice
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {PAIN_TO_SOLUTION.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.problem}>
                  <CardHeader className="space-y-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/15 text-amber-700">
                      <Icon className="h-5 w-5" />
                    </span>
                    <CardTitle>{item.problem}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-sm leading-relaxed">
                      {item.solution}
                    </CardDescription>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* How It Works */}
        <section className="border-t border-border bg-card">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 space-y-8">
            <div className="max-w-2xl space-y-2">
              <Badge variant="amber">How Wayfinder Works</Badge>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                One connected workflow from discovery to readiness
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {WORKFLOW_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="rounded-xl border border-border bg-background p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-amber-700">
                        STEP {item.step}
                      </span>
                      <Icon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <h3 className="text-base font-semibold">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-background">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 sm:px-6 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5 font-medium text-foreground">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            Wayfinder · UnsaidTalks Hackathon MVP
          </span>
          <span>
            Transparent self-rated &amp; quiz-checked baselines — zero fabricated placement guarantees.
          </span>
        </div>
      </footer>
    </div>
  );
}
