"use client";

import * as React from "react";
import {
  AlertTriangle,
  BookOpen,
  Briefcase,
  CheckCircle2,
  HelpCircle,
  Loader2,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { AiSourceBadge } from "@/components/shared/AiSourceBadge";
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
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { CAREER_PATHS, getCareerById } from "@/data/careers";
import {
  requestInterviewQuestions,
  submitInterviewAnswer,
} from "@/lib/ai/clientAssistant";
import { rankCareersForStudent } from "@/lib/assessment/scoring";
import { cn } from "@/lib/utils";
import { UNDECIDED_CAREER_ID } from "@/types/career";

export function InterviewPrepPanel() {
  const { state, saveInterviewQuestions, saveInterviewEvaluation } = useCareer();
  const profile = state.profile;

  const ranked = React.useMemo(() => {
    if (!profile) return [];
    return rankCareersForStudent(profile, state.assessment);
  }, [profile, state.assessment]);

  const defaultCareerId = React.useMemo(() => {
    if (!profile) return CAREER_PATHS[0].id;
    if (profile.targetCareerId !== UNDECIDED_CAREER_ID) {
      return profile.targetCareerId;
    }
    return ranked[0]?.career.id ?? CAREER_PATHS[0].id;
  }, [profile, ranked]);

  const practice = state.interviewPractice;
  const [careerId, setCareerId] = React.useState(
    practice?.careerId ?? defaultCareerId
  );
  const [difficulty, setDifficulty] = React.useState<"Beginner" | "Intermediate">(
    practice?.difficulty ??
      (profile?.experienceLevel === "beginner" ? "Beginner" : "Intermediate")
  );
  const [selectedQuestionId, setSelectedQuestionId] = React.useState<string>(
    practice?.questions[0]?.id ?? ""
  );
  const [answerText, setAnswerText] = React.useState("");
  const [showHint, setShowHint] = React.useState(false);
  const [genLoading, setGenLoading] = React.useState(false);
  const [evalLoading, setEvalLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const batchVersionRef = React.useRef(0);

  if (!profile) return null;

  const questions = practice?.questions ?? [];
  const activeQuestion =
    questions.find((q) => q.id === selectedQuestionId) ?? questions[0];

  const rawEvaluation = activeQuestion
    ? practice?.evaluations[activeQuestion.id]
    : undefined;
  const activeEvaluation =
    rawEvaluation &&
    activeQuestion &&
    rawEvaluation.question === activeQuestion.question
      ? rawEvaluation
      : undefined;

  const selectedCareer = getCareerById(careerId);
  const batchCareer = practice ? getCareerById(practice.careerId) : undefined;
  const hasUnregeneratedSelectionChange = Boolean(
    practice &&
      questions.length > 0 &&
      (practice.careerId !== careerId || practice.difficulty !== difficulty)
  );

  const handleSelectQuestion = (questionId: string) => {
    if (evalLoading) return;
    const nextQuestion = questions.find((q) => q.id === questionId);
    if (!nextQuestion) return;

    const existingEval = practice?.evaluations[nextQuestion.id];
    const matchingAnswer =
      existingEval && existingEval.question === nextQuestion.question
        ? existingEval.userAnswer
        : "";

    setSelectedQuestionId(nextQuestion.id);
    setAnswerText(matchingAnswer);
    setShowHint(false);
    setErrorMsg(null);
  };

  const handleGenerateQuestions = async () => {
    setGenLoading(true);
    setErrorMsg(null);
    setShowHint(false);
    try {
      const res = await requestInterviewQuestions(careerId, difficulty, state);
      batchVersionRef.current += 1;
      saveInterviewQuestions(
        careerId,
        difficulty,
        res.questions,
        res.source,
        res.fallbackReason
      );
      setSelectedQuestionId(res.questions[0]?.id ?? "");
      setAnswerText("");
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Could not generate interview questions. Please try again."
      );
    } finally {
      setGenLoading(false);
    }
  };

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuestion || !activeQuestion.id.trim() || !activeQuestion.question.trim()) {
      setErrorMsg("No valid interview question is selected.");
      return;
    }

    const trimmedAnswer = answerText.trim();
    if (trimmedAnswer.length < 5) {
      setErrorMsg("Write at least a few words before submitting for feedback.");
      return;
    }

    // Snapshot exact question context at submission time so async updates cannot mismatch
    const submittedBatchVersion = batchVersionRef.current;
    const submittedQuestion = activeQuestion;
    const evaluationCareerId = practice?.careerId ?? careerId;
    const evaluationDifficulty = submittedQuestion.difficulty ?? difficulty;

    setEvalLoading(true);
    setErrorMsg(null);
    try {
      const res = await submitInterviewAnswer({
        careerId: evaluationCareerId,
        difficulty: evaluationDifficulty,
        questionId: submittedQuestion.id,
        question: submittedQuestion.question,
        focusTopic: submittedQuestion.focusTopic,
        userAnswer: trimmedAnswer,
        state,
      });

      if (submittedBatchVersion !== batchVersionRef.current) {
        return;
      }

      if (
        res.evaluatedQuestionId !== submittedQuestion.id ||
        res.evaluatedQuestion !== submittedQuestion.question
      ) {
        throw new Error(
          "Question verification failed: evaluation response did not match the selected question."
        );
      }

      saveInterviewEvaluation({
        questionId: submittedQuestion.id,
        question: submittedQuestion.question,
        userAnswer: trimmedAnswer,
        feedbackSummary: res.feedbackSummary,
        strengths: res.strengths,
        improvements: res.improvements,
        reviseNext: res.reviseNext,
        source: res.source,
        fallbackReason: res.fallbackReason,
        evaluatedAt: new Date().toISOString(),
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Unable to evaluate your answer right now."
      );
    } finally {
      setEvalLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Honest Practice Disclaimer */}
      <div className="rounded-xl border border-amber-300/70 bg-amber-500/10 px-4 py-3 text-xs text-amber-950 flex items-start gap-2.5">
        <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
        <span>
          <strong>Practice Guidance Only:</strong> Interview questions and feedback help
          you structure technical explanations and spot topics to revise. They are not a
          formal assessment or guarantee of employability.
        </span>
      </div>

      {/* Controls Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Briefcase className="h-4 w-4 text-amber-500" />
            Configure Practice Session
          </CardTitle>
          <CardDescription>
            Pick a target career and difficulty level to generate tailored questions.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="interview-career">Target Career</Label>
              <select
                id="interview-career"
                value={careerId}
                disabled={genLoading || evalLoading}
                onChange={(e) => setCareerId(e.target.value)}
                className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
              >
                {CAREER_PATHS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label>Difficulty Level</Label>
              <div className="grid grid-cols-2 gap-2">
                {(["Beginner", "Intermediate"] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    disabled={genLoading || evalLoading}
                    onClick={() => setDifficulty(lvl)}
                    className={cn(
                      "h-10 rounded-lg border text-sm font-medium transition-colors cursor-pointer disabled:opacity-60",
                      difficulty === lvl
                        ? "border-navy bg-navy text-white"
                        : "border-border bg-card text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {selectedCareer && (
            <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground space-y-1">
              <div>
                <strong className="text-foreground">Core Topics:</strong>{" "}
                {selectedCareer.interviewPrep.coreTopics.join(" · ")}
              </div>
              <div>
                <strong className="text-foreground">Portfolio Tip:</strong>{" "}
                {selectedCareer.interviewPrep.portfolioTip}
              </div>
            </div>
          )}

          {hasUnregeneratedSelectionChange && (
            <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              Currently showing questions for{" "}
              <strong>
                {batchCareer?.title ?? practice?.careerId} ({practice?.difficulty})
              </strong>
              . Click <strong>Regenerate Questions</strong> to fetch new questions for{" "}
              <strong>
                {selectedCareer?.title} ({difficulty})
              </strong>
              .
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            {practice?.source ? (
              <AiSourceBadge
                source={practice.source}
                fallbackReason={practice.fallbackReason}
              />
            ) : (
              <span className="text-xs text-muted-foreground">
                Ready to generate 4 role-specific questions
              </span>
            )}
            <Button
              type="button"
              variant="accent"
              disabled={genLoading || evalLoading}
              onClick={handleGenerateQuestions}
            >
              {genLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  {questions.length > 0
                    ? "Regenerate Questions"
                    : "Generate Practice Questions"}
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-800 flex items-center gap-2"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {errorMsg}
        </div>
      )}

      {questions.length > 0 && activeQuestion && (
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Question Selector List */}
          <div className="lg:col-span-2 space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Practice Questions ({questions.length})
            </div>
            {questions.map((q, idx) => {
              const isSelected = q.id === activeQuestion.id;
              const savedEval = practice?.evaluations[q.id];
              const isDone = Boolean(savedEval && savedEval.question === q.question);
              return (
                <button
                  key={q.id}
                  type="button"
                  disabled={evalLoading}
                  onClick={() => handleSelectQuestion(q.id)}
                  className={cn(
                    "w-full text-left rounded-xl border p-3.5 space-y-1.5 transition-colors cursor-pointer disabled:opacity-60",
                    isSelected
                      ? "border-amber-500 bg-amber-500/10"
                      : "border-border bg-card hover:bg-muted/50"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-amber-800">
                      Q{idx + 1} · {q.focusTopic}
                    </span>
                    {isDone && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs font-medium text-foreground line-clamp-2">
                    {q.question}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Answer & Evaluation Panel */}
          <Card className="lg:col-span-3">
            <CardHeader className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="navy">{activeQuestion.focusTopic}</Badge>
                <div className="flex items-center gap-1.5">
                  <Badge variant="outline">
                    {batchCareer?.title ?? selectedCareer?.title}
                  </Badge>
                  <Badge variant="outline">{activeQuestion.difficulty}</Badge>
                </div>
              </div>
              <CardTitle className="text-base sm:text-lg leading-snug">
                {activeQuestion.question}
              </CardTitle>
              <div>
                <button
                  type="button"
                  onClick={() => setShowHint((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 hover:underline cursor-pointer"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  {showHint ? "Hide coaching hint" : "Show coaching hint"}
                </button>
                {showHint && (
                  <p className="mt-1.5 rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
                    {activeQuestion.hint}
                  </p>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-5">
              <form onSubmit={handleEvaluate} className="space-y-3">
                <Label htmlFor="interview-answer">Your Practice Answer</Label>
                <textarea
                  id="interview-answer"
                  rows={5}
                  value={answerText}
                  disabled={evalLoading}
                  onChange={(e) => setAnswerText(e.target.value)}
                  placeholder="Structure your answer: define the concept, explain how/why it works, and share one concrete example..."
                  className="w-full rounded-xl border border-input bg-card p-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                />
                <div className="flex justify-end">
                  <Button
                    type="submit"
                    variant="accent"
                    disabled={evalLoading || answerText.trim().length < 5}
                  >
                    {evalLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Evaluating...
                      </>
                    ) : (
                      "Submit Answer for Feedback"
                    )}
                  </Button>
                </div>
              </form>

              {activeEvaluation && (
                <div className="space-y-4 pt-2">
                  <Separator />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      Coaching Feedback
                    </span>
                    <AiSourceBadge
                      source={activeEvaluation.source}
                      fallbackReason={activeEvaluation.fallbackReason}
                    />
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    Evaluated for:{" "}
                    <span className="font-medium text-foreground">
                      {activeEvaluation.question}
                    </span>
                  </div>
                  <p className="text-sm text-foreground leading-relaxed rounded-lg bg-muted/40 p-3.5 border border-border">
                    {activeEvaluation.feedbackSummary}
                  </p>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 space-y-1.5">
                      <div className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
                        Strengths
                      </div>
                      <ul className="space-y-1 text-xs text-emerald-950">
                        {activeEvaluation.strengths.map((s) => (
                          <li key={s} className="flex items-start gap-1.5">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 mt-0.5 shrink-0" />
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-1.5">
                      <div className="text-xs font-semibold uppercase tracking-wide text-amber-900">
                        Areas to Improve
                      </div>
                      <ul className="space-y-1 text-xs text-amber-950">
                        {activeEvaluation.improvements.map((imp) => (
                          <li key={imp} className="flex items-start gap-1.5">
                            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-600 shrink-0" />
                            <span>{imp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="rounded-xl border border-border bg-card p-3.5 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                      <BookOpen className="h-3.5 w-3.5 text-amber-600" />
                      Suggested Topics to Revise Next
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {activeEvaluation.reviseNext.map((topic, idx) => (
                        <Badge key={`${topic}-${idx}`} variant="outline">
                          {topic}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
