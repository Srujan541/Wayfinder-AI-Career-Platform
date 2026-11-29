"use client";

import * as React from "react";
import {
  AlertTriangle,
  Bot,
  Loader2,
  Send,
  Sparkles,
  Trash2,
  User,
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
import { Input } from "@/components/ui/input";
import { getCareerById } from "@/data/careers";
import { buildChatMessage, sendCareerChat } from "@/lib/ai/clientAssistant";
import { computeSkillGap, rankCareersForStudent } from "@/lib/assessment/scoring";
import { cn } from "@/lib/utils";
import { UNDECIDED_CAREER_ID } from "@/types/career";

export function CareerChatPanel() {
  const { state, appendChatMessage, clearChatHistory } = useCareer();
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [followUps, setFollowUps] = React.useState<string[]>([]);

  const profile = state.profile;
  if (!profile) return null;

  const ranked = rankCareersForStudent(profile, state.assessment);
  const isUndecided = profile.targetCareerId === UNDECIDED_CAREER_ID;
  const focusedCareer =
    (!isUndecided ? getCareerById(profile.targetCareerId) : undefined) ??
    ranked[0].career;

  const gap =
    state.skillGap ??
    computeSkillGap(profile, profile.targetCareerId, state.assessment);

  const starterPrompts = [
    isUndecided
      ? `Should I choose ${ranked[0]?.career.title} or ${ranked[1]?.career.title}?`
      : `Which missing skill matters most for ${focusedCareer.title}?`,
    `How should I split my ${profile.weeklyHours} hrs/week roadmap?`,
    "Which practical project should I build next for my gaps?",
    "Recommend free resources to close my top priority gap",
  ];

  const handleSend = async (textToSend?: string) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || loading) return;

    setInput("");
    setErrorMsg(null);

    appendChatMessage(
      buildChatMessage({
        role: "user",
        content: trimmed,
      })
    );

    setLoading(true);
    try {
      const response = await sendCareerChat(trimmed, state);
      appendChatMessage(
        buildChatMessage({
          role: "assistant",
          content: response.reply,
          source: response.source,
          fallbackReason: response.fallbackReason,
        })
      );
      setFollowUps(response.suggestedFollowUps ?? []);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Unable to get a response right now. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Grounded Profile Context Strip */}
      <Card className="bg-navy text-slate-100 border-slate-800">
        <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Badge className="bg-amber-500/20 text-amber-300 border-amber-400/30">
              <Sparkles className="h-3 w-3" />
              Grounded Context
            </Badge>
            <span className="text-slate-200 font-medium">
              {isUndecided ? "Goal: Not sure" : `Target: ${focusedCareer.title}`}
            </span>
            <span className="text-slate-400">·</span>
            <span className="font-mono text-slate-300">
              {gap.readinessPct}% skill coverage
            </span>
            <span className="text-slate-400">·</span>
            <span className="text-slate-300">
              Top gaps:{" "}
              {gap.missingSkills
                .slice(0, 2)
                .map((m) => m.skill)
                .join(", ") || "None"}
            </span>
          </div>
          {state.chatHistory.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                clearChatHistory();
                setFollowUps([]);
              }}
              className="text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Chat
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Main Conversation Card */}
      <Card className="flex flex-col">
        <CardHeader className="border-b border-border/60 pb-4">
          <CardTitle className="flex items-center gap-2 text-base">
            <Bot className="h-4 w-4 text-amber-500" />
            Career Companion Conversation
          </CardTitle>
          <CardDescription>
            Ask about career fit, missing skills, weekly study pacing, roadmap stages, or portfolio projects.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-5 space-y-5">
          {state.chatHistory.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-muted/30 p-6 space-y-4">
              <div className="space-y-1">
                <div className="text-sm font-semibold text-foreground">
                  Start a profile-aware conversation
                </div>
                <p className="text-xs text-muted-foreground">
                  Select a suggested prompt below or ask your own career question.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {starterPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleSend(prompt)}
                    className="rounded-lg border border-border bg-card px-3 py-2 text-left text-xs font-medium text-foreground hover:border-amber-500 transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
              {state.chatHistory.map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex flex-col gap-1.5",
                      isUser ? "items-end" : "items-start"
                    )}
                  >
                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                      {isUser ? (
                        <>
                          <span>{profile.name}</span>
                          <User className="h-3.5 w-3.5" />
                        </>
                      ) : (
                        <>
                          <Bot className="h-3.5 w-3.5 text-amber-600" />
                          <span>Wayfinder Assistant</span>
                          {msg.source && (
                            <AiSourceBadge
                              source={msg.source}
                              fallbackReason={msg.fallbackReason}
                            />
                          )}
                        </>
                      )}
                    </div>
                    <div
                      className={cn(
                        "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap",
                        isUser
                          ? "bg-navy text-white rounded-tr-sm"
                          : "border border-border bg-muted/50 text-foreground rounded-tl-sm"
                      )}
                    >
                      {msg.content}
                    </div>
                  </div>
                );
              })}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin text-amber-600" />
                  Thinking with your Wayfinder profile...
                </div>
              )}
            </div>
          )}

          {followUps.length > 0 && !loading && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {followUps.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleSend(q)}
                  className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground hover:border-amber-500 hover:text-foreground transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 flex items-center gap-2"
            >
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {errorMsg}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex gap-2"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your roadmap, skill gaps, projects, or career choice..."
              disabled={loading}
            />
            <Button
              type="submit"
              variant="accent"
              disabled={loading || !input.trim()}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Send
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
