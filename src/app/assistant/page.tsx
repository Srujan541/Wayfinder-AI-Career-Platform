"use client";

import * as React from "react";
import { Bot, Briefcase } from "lucide-react";
import { CareerChatPanel } from "@/components/assistant/CareerChatPanel";
import { InterviewPrepPanel } from "@/components/assistant/InterviewPrepPanel";
import { AppShell } from "@/components/layout/AppShell";
import { useCareer } from "@/components/shared/CareerProvider";
import { EmptyStateGate } from "@/components/shared/EmptyStateGate";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type AssistantTab = "chat" | "interview";

export default function AssistantPage() {
  const { state, isHydrated } = useCareer();
  const [activeTab, setActiveTab] = React.useState<AssistantTab>("chat");

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <Badge variant="amber">
              <Bot className="h-3.5 w-3.5" />
              AI Career Companion &amp; Interview Prep
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              AI Assistant &amp; Opportunity Preparation
            </h1>
            <p className="text-sm text-muted-foreground max-w-2xl">
              Context-aware career guidance and interactive mock interview practice grounded
              in your profile, skill gaps, roadmap, and projects.
            </p>
          </div>

          {state.profile && (
            <div className="inline-flex rounded-xl border border-border bg-card p-1">
              <button
                type="button"
                onClick={() => setActiveTab("chat")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer",
                  activeTab === "chat"
                    ? "bg-navy text-white"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Bot className="h-3.5 w-3.5" />
                Career Assistant
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("interview")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer",
                  activeTab === "interview"
                    ? "bg-navy text-white"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Briefcase className="h-3.5 w-3.5" />
                Interview Preparation
              </button>
            </div>
          )}
        </div>

        {!isHydrated ? (
          <div className="h-96 rounded-xl border border-border bg-card animate-pulse" />
        ) : !state.profile ? (
          <EmptyStateGate />
        ) : activeTab === "chat" ? (
          <CareerChatPanel />
        ) : (
          <InterviewPrepPanel key={state.profile.id} />
        )}
      </div>
    </AppShell>
  );
}
