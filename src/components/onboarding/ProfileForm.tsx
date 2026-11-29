"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  Plus,
  Sparkles,
  Trash2,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { CAREER_PATHS } from "@/data/careers";
import { DEMO_PRESETS } from "@/data/demoProfile";
import {
  ACADEMIC_YEARS,
  EDUCATION_LEVELS,
  INTEREST_OPTIONS,
  SKILL_CATALOG,
} from "@/data/skills";
import { cn } from "@/lib/utils";
import {
  UNDECIDED_CAREER_ID,
  type ExperienceLevel,
  type StudentProfile,
} from "@/types/career";

interface ProfileFormProps {
  mode: "onboarding" | "profile";
  initialProfile: StudentProfile | null;
}

const EXPERIENCE_OPTIONS: { value: ExperienceLevel; label: string; hint: string }[] = [
  { value: "beginner", label: "Beginner", hint: "Learning core syntax or foundational concepts" },
  { value: "intermediate", label: "Intermediate", hint: "Built small projects or coursework apps" },
  { value: "advanced", label: "Advanced", hint: "Shipped multi-module apps or internships" },
];

const PROFICIENCY_LABELS: Record<number, string> = {
  1: "1 · Exposed",
  2: "2 · Basic",
  3: "3 · Working",
  4: "4 · Strong",
  5: "5 · Proficient",
};

export function ProfileForm({ mode, initialProfile }: ProfileFormProps) {
  const router = useRouter();
  const { saveProfile, loadDemoPreset, clearAllData } = useCareer();

  const [step, setStep] = React.useState<1 | 2 | 3>(1);
  const [name, setName] = React.useState(initialProfile?.name ?? "");
  const [educationLevel, setEducationLevel] = React.useState(
    initialProfile?.educationLevel ?? EDUCATION_LEVELS[0]
  );
  const [degree, setDegree] = React.useState(initialProfile?.degree ?? "B.Tech");
  const [branch, setBranch] = React.useState(
    initialProfile?.branch ?? "Computer Science"
  );
  const [academicYear, setAcademicYear] = React.useState(
    initialProfile?.academicYear ?? ACADEMIC_YEARS[1]
  );
  const [experienceLevel, setExperienceLevel] = React.useState<ExperienceLevel>(
    initialProfile?.experienceLevel ?? "beginner"
  );
  const [interests, setInterests] = React.useState<string[]>(
    initialProfile?.interests ?? ["Web Development", "Problem Solving"]
  );
  const [selfRatedSkills, setSelfRatedSkills] = React.useState<Record<string, number>>(
    initialProfile?.selfRatedSkills ?? { Python: 2, Git: 1 }
  );
  const [customSkill, setCustomSkill] = React.useState("");
  const [targetCareerId, setTargetCareerId] = React.useState(
    initialProfile?.targetCareerId ?? UNDECIDED_CAREER_ID
  );
  const [weeklyHours, setWeeklyHours] = React.useState(
    initialProfile?.weeklyHours ?? 10
  );
  const [durationWeeks, setDurationWeeks] = React.useState(
    initialProfile?.durationWeeks ?? 12
  );
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [savedNotice, setSavedNotice] = React.useState(false);

  const toggleInterest = (interest: string) => {
    setInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((item) => item !== interest)
        : [...prev, interest]
    );
    setErrorMsg(null);
  };

  const toggleSkill = (skillName: string) => {
    setSelfRatedSkills((prev) => {
      const next = { ...prev };
      if (skillName in next) {
        delete next[skillName];
      } else {
        next[skillName] = 2;
      }
      return next;
    });
  };

  const updateSkillLevel = (skillName: string, level: number) => {
    setSelfRatedSkills((prev) => ({ ...prev, [skillName]: level }));
  };

  const addCustomSkill = () => {
    const trimmed = customSkill.trim();
    if (!trimmed) return;
    if (!(trimmed in selfRatedSkills)) {
      setSelfRatedSkills((prev) => ({ ...prev, [trimmed]: 2 }));
    }
    setCustomSkill("");
  };

  const validateBeforeSave = (): boolean => {
    if (!name.trim()) {
      setErrorMsg("Please enter your name to personalise your workspace.");
      if (mode === "onboarding") setStep(1);
      return false;
    }
    if (interests.length === 0) {
      setErrorMsg("Select at least one area of interest so recommendations fit your goals.");
      if (mode === "onboarding") setStep(2);
      return false;
    }
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(false);
    if (!validateBeforeSave()) return;

    const nextProfile: StudentProfile = {
      id: initialProfile?.id ?? `student-${Date.now()}`,
      name: name.trim(),
      educationLevel,
      degree: degree.trim() || "Undergraduate",
      branch: branch.trim() || "Technology",
      academicYear,
      experienceLevel,
      interests,
      selfRatedSkills,
      targetCareerId,
      weeklyHours,
      durationWeeks,
      updatedAt: new Date().toISOString(),
    };

    saveProfile(nextProfile);
    if (mode === "onboarding") {
      router.push(
        nextProfile.targetCareerId === UNDECIDED_CAREER_ID
          ? "/careers"
          : "/dashboard"
      );
    } else {
      setSavedNotice(true);
    }
  };

  const handlePresetClick = (presetId: string) => {
    loadDemoPreset(presetId);
    if (mode === "onboarding") {
      const preset = DEMO_PRESETS.find((item) => item.id === presetId);
      router.push(preset?.defaultRoute ?? "/dashboard");
    }
  };

  const showStep1 = mode === "profile" || step === 1;
  const showStep2 = mode === "profile" || step === 2;
  const showStep3 = mode === "profile" || step === 3;

  const selectedSkillsList = Object.entries(selfRatedSkills);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Quick Demo Bar */}
      <Card className="border-amber-500/30 bg-amber-500/5">
        <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-amber-800">
              <Sparkles className="h-3.5 w-3.5" />
              1-Click Hackathon Demo Presets
            </div>
            <p className="text-xs text-muted-foreground">
              Instantly load scenarios from the UnsaidTalks brief, or fill in your own profile below.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {DEMO_PRESETS.map((preset) => (
              <Button
                key={preset.id}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handlePresetClick(preset.id)}
                className="bg-card"
              >
                {preset.badge}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {mode === "onboarding" && (
        <div className="grid grid-cols-3 gap-2">
          {[
            { num: 1 as const, label: "1. Background" },
            { num: 2 as const, label: "2. Skills & Interests" },
            { num: 3 as const, label: "3. Goal & Time" },
          ].map((item) => (
            <button
              key={item.num}
              type="button"
              onClick={() => setStep(item.num)}
              className={cn(
                "rounded-lg border px-3 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer",
                step === item.num
                  ? "border-navy bg-navy text-white"
                  : step > item.num
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-800"
                    : "border-border bg-card text-muted-foreground hover:bg-muted"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {errorMsg}
        </div>
      )}

      {savedNotice && (
        <div
          role="status"
          className="rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 flex flex-wrap items-center justify-between gap-3"
        >
          <span>Profile updated. Career rankings and skill gaps have been recalculated.</span>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => router.push("/dashboard")}
              className="bg-white"
            >
              Dashboard
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => router.push("/careers")}
              className="bg-white"
            >
              Explore Careers
            </Button>
          </div>
        </div>
      )}

      {/* Step 1: Academic Background */}
      {showStep1 && (
        <Card>
          <CardHeader>
            <CardTitle>Academic Background & Experience</CardTitle>
            <CardDescription>
              Used to calibrate career paths and explanations to your current stage.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="student-name">Full Name</Label>
                <Input
                  id="student-name"
                  placeholder="e.g. Aarav Sharma"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setErrorMsg(null);
                  }}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="education-level">Education Level</Label>
                <select
                  id="education-level"
                  value={educationLevel}
                  onChange={(e) => setEducationLevel(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {EDUCATION_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="degree">Degree</Label>
                <Input
                  id="degree"
                  placeholder="e.g. B.Tech, B.Sc, BCA"
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="branch">Branch / Major</Label>
                <Input
                  id="branch"
                  placeholder="e.g. Computer Science, ECE, IT"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="academic-year">Current Academic Year</Label>
                <select
                  id="academic-year"
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {ACADEMIC_YEARS.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <Label>Current Experience Level</Label>
              <div className="grid gap-3 sm:grid-cols-3">
                {EXPERIENCE_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setExperienceLevel(option.value)}
                    className={cn(
                      "rounded-xl border p-3 text-left transition-colors cursor-pointer",
                      experienceLevel === option.value
                        ? "border-amber-500 bg-amber-500/10"
                        : "border-border bg-card hover:bg-muted/60"
                    )}
                  >
                    <div className="text-sm font-semibold">{option.label}</div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {option.hint}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Skills & Interests */}
      {showStep2 && (
        <Card>
          <CardHeader>
            <CardTitle>Interests & Existing Technical Skills</CardTitle>
            <CardDescription>
              Select what excites you and rate skills you already know (self-reported baseline).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2.5">
              <Label>Areas of Interest</Label>
              <div className="flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map((interest) => {
                  const active = interests.includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => toggleInterest(interest)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                        active
                          ? "border-navy bg-navy text-white"
                          : "border-border bg-card text-foreground hover:bg-muted"
                      )}
                    >
                      {active && <Check className="h-3 w-3 text-amber-400" />}
                      {interest}
                    </button>
                  );
                })}
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label>Select Your Current Skills</Label>
                <span className="text-xs text-muted-foreground">
                  {selectedSkillsList.length} selected (self-reported)
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {SKILL_CATALOG.map((skill) => {
                  const selected = skill.name in selfRatedSkills;
                  return (
                    <button
                      key={skill.name}
                      type="button"
                      onClick={() => toggleSkill(skill.name)}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                        selected
                          ? "border-amber-500 bg-amber-500/15 text-amber-900"
                          : "border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted"
                      )}
                    >
                      {selected ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                      {skill.name}
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2 pt-1 max-w-md">
                <Input
                  placeholder="Add another skill (e.g. C++, Java, Next.js)"
                  value={customSkill}
                  onChange={(e) => setCustomSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCustomSkill();
                    }
                  }}
                />
                <Button type="button" variant="secondary" onClick={addCustomSkill}>
                  Add
                </Button>
              </div>
            </div>

            {selectedSkillsList.length > 0 && (
              <div className="space-y-3 rounded-xl border border-border bg-muted/40 p-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Rate Your Comfort Level (1 = Exposed, 5 = Proficient)
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {selectedSkillsList.map(([skillName, level]) => (
                    <div
                      key={skillName}
                      className="rounded-lg border border-border bg-card p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium">{skillName}</span>
                        <Badge variant="outline" className="font-mono text-[11px]">
                          {PROFICIENCY_LABELS[level]}
                        </Badge>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={5}
                        step={1}
                        value={level}
                        aria-label={`${skillName} proficiency`}
                        onChange={(e) =>
                          updateSkillLevel(skillName, Number(e.target.value))
                        }
                        className="w-full accent-amber-500 cursor-pointer"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Step 3: Career Goal & Weekly Study Bandwidth */}
      {showStep3 && (
        <Card>
          <CardHeader>
            <CardTitle>Career Goal & Study Bandwidth</CardTitle>
            <CardDescription>
              Not sure yet? Leave it on exploratory mode and Wayfinder will recommend best-fit paths.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="career-goal">Target Career Path</Label>
              <select
                id="career-goal"
                value={targetCareerId}
                onChange={(e) => setTargetCareerId(e.target.value)}
                className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value={UNDECIDED_CAREER_ID}>
                  Not sure yet — Recommend best-fit career paths for me
                </option>
                {CAREER_PATHS.map((career) => (
                  <option key={career.id} value={career.id}>
                    {career.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="rounded-xl border border-border p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="weekly-hours">Weekly Learning Time</Label>
                  <span className="font-mono text-sm font-semibold text-amber-700">
                    {weeklyHours} hrs/week
                  </span>
                </div>
                <input
                  id="weekly-hours"
                  type="range"
                  min={3}
                  max={35}
                  step={1}
                  value={weeklyHours}
                  onChange={(e) => setWeeklyHours(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
                <p className="text-xs text-muted-foreground">
                  Roadmap stages automatically pace tasks to fit your weekly schedule.
                </p>
              </div>

              <div className="rounded-xl border border-border p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="duration-weeks">Target Timeline</Label>
                  <span className="font-mono text-sm font-semibold text-amber-700">
                    {durationWeeks} weeks
                  </span>
                </div>
                <input
                  id="duration-weeks"
                  type="range"
                  min={4}
                  max={24}
                  step={2}
                  value={durationWeeks}
                  onChange={(e) => setDurationWeeks(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
                <p className="text-xs text-muted-foreground">
                  Total estimated budget:{" "}
                  <span className="font-mono font-medium text-foreground">
                    {weeklyHours * durationWeeks} hours
                  </span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Navigation / Submit Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {mode === "onboarding" ? (
          <>
            <div>
              {step > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>
              )}
            </div>
            <div className="flex items-center gap-3">
              {step < 3 ? (
                <Button
                  type="button"
                  variant="default"
                  onClick={() => {
                    if (step === 1 && !name.trim()) {
                      setErrorMsg("Please enter your name before continuing.");
                      return;
                    }
                    setErrorMsg(null);
                    setStep((s) => (s === 1 ? 2 : 3));
                  }}
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button type="submit" variant="accent" size="lg">
                  <Compass className="h-4 w-4" />
                  Save & Explore Career Paths
                </Button>
              )}
            </div>
          </>
        ) : (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                clearAllData();
                router.push("/onboarding");
              }}
              className="text-rose-700 hover:bg-rose-50 hover:text-rose-800"
            >
              <Trash2 className="h-4 w-4" />
              Reset Local Data
            </Button>
            <Button type="submit" variant="accent" size="lg">
              Save Profile Changes
            </Button>
          </>
        )}
      </div>
    </form>
  );
}
