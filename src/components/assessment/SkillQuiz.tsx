"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  XCircle,
} from "lucide-react";
import { useCareer } from "@/components/shared/CareerProvider";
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
import { getCareerById } from "@/data/careers";
import { selectQuizQuestionsForProfile } from "@/data/quizQuestions";
import { evaluateQuizSubmission } from "@/lib/assessment/scoring";
import { cn } from "@/lib/utils";
import { UNDECIDED_CAREER_ID } from "@/types/career";

export function SkillQuiz() {
  const { state, saveAssessment } = useCareer();
  const profile = state.profile;
  const existingAssessment = state.assessment;

  const questions = React.useMemo(() => {
    if (!profile) return [];
    return selectQuizQuestionsForProfile(profile, 8);
  }, [profile]);

  const [mode, setMode] = React.useState<"quiz" | "summary">(
    existingAssessment ? "summary" : "quiz"
  );
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [answers, setAnswers] = React.useState<Record<string, number>>({});
  const [validationError, setValidationError] = React.useState<string | null>(null);
  const [lastSubmissionQuestions, setLastSubmissionQuestions] = React.useState(
    questions
  );
  const [lastSubmissionAnswers, setLastSubmissionAnswers] = React.useState<
    Record<string, number>
  >({});

  if (!profile) return null;

  const targetLabel =
    profile.targetCareerId === UNDECIDED_CAREER_ID
      ? "Exploratory Baseline"
      : getCareerById(profile.targetCareerId)?.title ?? "Career Track";

  const currentQuestion = questions[currentIndex];
  const answeredCount = questions.filter((q) => q.id in answers).length;
  const progressPct =
    questions.length > 0 ? Math.round(((currentIndex + 1) / questions.length) * 100) : 0;

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
    setValidationError(null);
  };

  const handleSubmit = () => {
    const firstUnanswered = questions.findIndex((q) => !(q.id in answers));
    if (firstUnanswered !== -1) {
      setValidationError(
        `Please answer question ${firstUnanswered + 1} before submitting your assessment.`
      );
      setCurrentIndex(firstUnanswered);
      return;
    }

    const result = evaluateQuizSubmission(profile, questions, answers);
    saveAssessment(result);
    setLastSubmissionQuestions(questions);
    setLastSubmissionAnswers(answers);
    setMode("summary");
  };

  const handleRetake = () => {
    setAnswers({});
    setCurrentIndex(0);
    setValidationError(null);
    setMode("quiz");
  };

  if (mode === "summary" && existingAssessment) {
    const signalEntries = Object.entries(existingAssessment.verifiedSignals);

    return (
      <div className="space-y-6">
        <Card className="border-border">
          <CardHeader className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Badge variant="emerald">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Assessment Saved
              </Badge>
              <Button variant="outline" size="sm" onClick={handleRetake}>
                <RotateCcw className="h-3.5 w-3.5" />
                Retake Quiz
              </Button>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <CardTitle className="text-xl sm:text-2xl">
                  Assessment Summary ({targetLabel})
                </CardTitle>
                <CardDescription className="mt-1">
                  {existingAssessment.notes}
                </CardDescription>
              </div>
              <div className="rounded-xl bg-navy px-4 py-3 text-right text-white">
                <div className="text-[11px] uppercase tracking-wide text-slate-400">
                  Quiz Score
                </div>
                <div className="font-mono text-2xl font-bold text-amber-400">
                  {existingAssessment.quizScorePct}%
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
                  Identified Strengths
                </div>
                {existingAssessment.strengths.length > 0 ? (
                  <ul className="space-y-1.5 text-sm text-emerald-950">
                    {existingAssessment.strengths.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-emerald-900">
                    Complete targeted modules in your roadmap to establish core strengths.
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wide text-amber-900">
                  Areas Requiring Improvement
                </div>
                {existingAssessment.weaknesses.length > 0 ? (
                  <ul className="space-y-1.5 text-sm text-amber-950">
                    {existingAssessment.weaknesses.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-amber-950">
                    Strong baseline across tested topics—proceed to gap analysis for role depth.
                  </p>
                )}
              </div>
            </div>

            {signalEntries.length > 0 && (
              <div className="space-y-2.5">
                <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Quiz-Checked Skill Signals
                </div>
                <div className="flex flex-wrap gap-2">
                  {signalEntries.map(([skill, signal]) => (
                    <Badge
                      key={skill}
                      variant={
                        signal === "solid"
                          ? "emerald"
                          : signal === "moderate"
                            ? "amber"
                            : "rose"
                      }
                    >
                      {skill}: {signal}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <Separator />

            {/* Answer Review (when taken in current session) */}
            {Object.keys(lastSubmissionAnswers).length > 0 && (
              <div className="space-y-3">
                <div className="text-sm font-semibold text-foreground">
                  Question-by-Question Review
                </div>
                <div className="grid gap-3">
                  {lastSubmissionQuestions.map((q, idx) => {
                    const picked = lastSubmissionAnswers[q.id];
                    const isCorrect = picked === q.correctIndex;
                    return (
                      <div
                        key={q.id}
                        className="rounded-lg border border-border bg-muted/30 p-3.5 space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-semibold text-foreground">
                            {idx + 1}. [{q.skill}] {q.prompt}
                          </span>
                          {isCorrect ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                          ) : (
                            <XCircle className="h-4 w-4 text-rose-600 shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          <strong className="text-foreground">Explanation:</strong>{" "}
                          {q.explanation}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </CardContent>

          <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
            <Link href="/profile">
              <Button variant="outline" size="sm">
                Adjust Self-Rated Skills
              </Button>
            </Link>
            <Link href="/skill-gap">
              <Button variant="accent" size="lg">
                <Sparkles className="h-4 w-4" />
                Run AI Skill-Gap &amp; Recommendations
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Progress & Context Header */}
      <Card>
        <CardContent className="p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <ClipboardCheck className="h-4 w-4 text-amber-600" />
              <span>
                Tailored Baseline Assessment ({targetLabel})
              </span>
            </div>
            <span className="font-mono text-xs text-muted-foreground">
              Question {currentIndex + 1} of {questions.length} · {answeredCount}/
              {questions.length} answered
            </span>
          </div>
          <Progress value={progressPct} />
        </CardContent>
      </Card>

      {validationError && (
        <div
          role="alert"
          className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-800 flex items-center gap-2"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          {validationError}
        </div>
      )}

      {/* Active Question Card */}
      {currentQuestion && (
        <Card>
          <CardHeader className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="navy">{currentQuestion.skill}</Badge>
              <Badge
                variant={
                  currentQuestion.difficulty === "beginner" ? "emerald" : "amber"
                }
                className="capitalize"
              >
                {currentQuestion.difficulty}
              </Badge>
            </div>
            <CardTitle className="text-lg sm:text-xl leading-snug">
              {currentQuestion.prompt}
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-2.5">
            {currentQuestion.options.map((option, optIdx) => {
              const selected = answers[currentQuestion.id] === optIdx;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => handleSelectOption(currentQuestion.id, optIdx)}
                  className={cn(
                    "w-full text-left rounded-xl border p-3.5 text-sm transition-all flex items-start gap-3 cursor-pointer",
                    selected
                      ? "border-amber-500 bg-amber-500/10 text-foreground font-medium ring-1 ring-amber-500/40"
                      : "border-border bg-card text-foreground hover:bg-muted/60"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-xs",
                      selected
                        ? "border-amber-600 bg-amber-500 text-navy font-bold"
                        : "border-border text-muted-foreground"
                    )}
                  >
                    {String.fromCharCode(65 + optIdx)}
                  </span>
                  <span className="pt-0.5">{option}</span>
                </button>
              );
            })}
          </CardContent>

          <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
            <Button
              type="button"
              variant="outline"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </Button>

            {/* Quick question dots */}
            <div className="hidden sm:flex items-center gap-1.5">
              {questions.map((q, idx) => (
                <button
                  key={q.id}
                  type="button"
                  aria-label={`Jump to question ${idx + 1}`}
                  onClick={() => setCurrentIndex(idx)}
                  className={cn(
                    "h-2.5 w-2.5 rounded-full transition-colors cursor-pointer",
                    idx === currentIndex
                      ? "bg-navy scale-125"
                      : q.id in answers
                        ? "bg-amber-500"
                        : "bg-slate-300"
                  )}
                />
              ))}
            </div>

            {currentIndex < questions.length - 1 ? (
              <Button
                type="button"
                variant="default"
                onClick={() =>
                  setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))
                }
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button type="button" variant="accent" onClick={handleSubmit}>
                <CheckCircle2 className="h-4 w-4" />
                Submit Assessment
              </Button>
            )}
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
