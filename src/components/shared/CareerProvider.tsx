"use client";

import * as React from "react";
import { DEMO_PRESETS, createInitialCareerState } from "@/data/demoProfile";
import { computeSkillGap } from "@/lib/assessment/scoring";
import type { HydratedCareerPlan } from "@/lib/recommendations/planHydrator";
import {
  getCareerServerSnapshot,
  getCareerSnapshot,
  resetCareerStore,
  subscribeCareerStore,
  writeCareerState,
} from "@/lib/storage/careerStore";
import type {
  AssessmentResult,
  CareerState,
  ChatMessage,
  InterviewEvaluation,
  InterviewQuestionItem,
  ProjectRecommendation,
  ProjectStatus,
  ResponseSource,
  RoadmapStage,
  SkillGapAnalysis,
  StudentProfile,
} from "@/types/career";

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function appendActivityDate(existing?: string[]): string[] {
  const today = getTodayIsoDate();
  const prev = existing ?? [];
  return prev.includes(today) ? prev : [...prev, today];
}

interface CareerContextValue {
  state: CareerState;
  isHydrated: boolean;
  saveProfile: (profile: StudentProfile) => void;
  selectTargetCareer: (careerId: string) => void;
  updateStudySchedule: (weeklyHours: number, durationWeeks: number) => void;
  loadDemoPreset: (presetId: string) => void;
  saveAssessment: (assessment: AssessmentResult) => void;
  applyGeneratedPlan: (plan: HydratedCareerPlan) => void;
  setSkillGap: (skillGap: SkillGapAnalysis) => void;
  setRoadmap: (stages: RoadmapStage[], source: ResponseSource) => void;
  toggleRoadmapTask: (stageId: string, taskId: string) => void;
  setProjects: (projects: ProjectRecommendation[]) => void;
  toggleSaveProject: (project: ProjectRecommendation) => void;
  updateProjectStatus: (
    projectOrId: ProjectRecommendation | string,
    status: ProjectStatus
  ) => void;
  toggleProjectStep: (project: ProjectRecommendation, stepLabel: string) => void;
  logWeeklyHours: (hours: number) => void;
  appendChatMessage: (message: ChatMessage) => void;
  clearChatHistory: () => void;
  saveInterviewQuestions: (
    careerId: string,
    difficulty: "Beginner" | "Intermediate",
    questions: InterviewQuestionItem[],
    source: ResponseSource,
    fallbackReason?: string
  ) => void;
  saveInterviewEvaluation: (evaluation: InterviewEvaluation) => void;
  clearAllData: () => void;
}

const CareerContext = React.createContext<CareerContextValue | null>(null);

const emptySubscribe = () => () => {};

export function CareerProvider({ children }: { children: React.ReactNode }) {
  const state = React.useSyncExternalStore(
    subscribeCareerStore,
    getCareerSnapshot,
    getCareerServerSnapshot
  );

  const isHydrated = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const saveProfile = React.useCallback((profile: StudentProfile) => {
    const current = getCareerSnapshot();
    const updatedProfile: StudentProfile = {
      ...profile,
      updatedAt: new Date().toISOString(),
    };
    const nextSkillGap = computeSkillGap(
      updatedProfile,
      updatedProfile.targetCareerId,
      current.assessment
    );
    writeCareerState({
      ...current,
      profile: updatedProfile,
      skillGap: nextSkillGap,
    });
  }, []);

  const selectTargetCareer = React.useCallback((careerId: string) => {
    const current = getCareerSnapshot();
    if (!current.profile) return;

    const updatedProfile: StudentProfile = {
      ...current.profile,
      targetCareerId: careerId,
      updatedAt: new Date().toISOString(),
    };
    const nextSkillGap = computeSkillGap(
      updatedProfile,
      careerId,
      current.assessment
    );

    writeCareerState({
      ...current,
      profile: updatedProfile,
      skillGap: nextSkillGap,
    });
  }, []);

  const updateStudySchedule = React.useCallback(
    (weeklyHours: number, durationWeeks: number) => {
      const current = getCareerSnapshot();
      if (!current.profile) return;

      const updatedProfile: StudentProfile = {
        ...current.profile,
        weeklyHours,
        durationWeeks,
        updatedAt: new Date().toISOString(),
      };

      writeCareerState({
        ...current,
        profile: updatedProfile,
      });
    },
    []
  );

  const loadDemoPreset = React.useCallback((presetId: string) => {
    const preset =
      DEMO_PRESETS.find((item) => item.id === presetId) ?? DEMO_PRESETS[0];
    const baseState = createInitialCareerState({
      ...preset.profile,
      updatedAt: new Date().toISOString(),
    });
    const gap = computeSkillGap(
      preset.profile,
      preset.profile.targetCareerId,
      null
    );
    writeCareerState({
      ...baseState,
      skillGap: gap,
    });
  }, []);

  const saveAssessment = React.useCallback((assessment: AssessmentResult) => {
    const current = getCareerSnapshot();
    const nextSkillGap = current.profile
      ? computeSkillGap(current.profile, current.profile.targetCareerId, assessment)
      : null;

    writeCareerState({
      ...current,
      assessment,
      skillGap: nextSkillGap,
    });
  }, []);

  const applyGeneratedPlan = React.useCallback((plan: HydratedCareerPlan) => {
    const current = getCareerSnapshot();

    // Preserve any projects the student already saved, started, or completed
    const preserved = current.projects.filter(
      (proj) => proj.saved || proj.status !== "not_started"
    );
    const preservedById = new Map(preserved.map((p) => [p.id, p]));
    const merged = [...preserved];
    for (const incoming of plan.projects) {
      if (!preservedById.has(incoming.id)) {
        merged.push(incoming);
      }
    }

    writeCareerState({
      ...current,
      aiInsights: plan.aiInsights,
      skillGap: plan.skillGap,
      roadmap: plan.roadmap,
      roadmapSource: plan.source,
      projects: merged,
    });
  }, []);

  const setSkillGap = React.useCallback((skillGap: SkillGapAnalysis) => {
    const current = getCareerSnapshot();
    writeCareerState({
      ...current,
      skillGap,
    });
  }, []);

  const setRoadmap = React.useCallback(
    (roadmap: RoadmapStage[], roadmapSource: ResponseSource) => {
      const current = getCareerSnapshot();
      writeCareerState({
        ...current,
        roadmap,
        roadmapSource,
      });
    },
    []
  );

  const toggleRoadmapTask = React.useCallback((stageId: string, taskId: string) => {
    const current = getCareerSnapshot();
    let deltaTasks = 0;

    const updatedRoadmap = current.roadmap.map((stage) => {
      if (stage.id !== stageId) return stage;
      return {
        ...stage,
        tasks: stage.tasks.map((task) => {
          if (task.id !== taskId) return task;
          const nextDone = !task.completed;
          deltaTasks = nextDone ? 1 : -1;
          return { ...task, completed: nextDone };
        }),
      };
    });

    const updatedActivity = current.weeklyActivity.map((entry, idx) =>
      idx === current.weeklyActivity.length - 1
        ? {
            ...entry,
            tasksCompleted: Math.max(0, entry.tasksCompleted + deltaTasks),
          }
        : entry
    );

    const nextDates =
      deltaTasks > 0 ? appendActivityDate(current.activityDates) : current.activityDates;

    writeCareerState({
      ...current,
      roadmap: updatedRoadmap,
      weeklyActivity: updatedActivity,
      activityDates: nextDates,
    });
  }, []);

  const setProjects = React.useCallback((projects: ProjectRecommendation[]) => {
    const current = getCareerSnapshot();
    writeCareerState({
      ...current,
      projects,
    });
  }, []);

  const toggleSaveProject = React.useCallback((project: ProjectRecommendation) => {
    const current = getCareerSnapshot();
    const existing = current.projects.find((p) => p.id === project.id);

    const updatedProjects = existing
      ? current.projects.map((p) =>
          p.id === project.id ? { ...p, saved: !p.saved } : p
        )
      : [...current.projects, { ...project, saved: true }];

    writeCareerState({
      ...current,
      projects: updatedProjects,
    });
  }, []);

  const updateProjectStatus = React.useCallback(
    (projectOrId: ProjectRecommendation | string, status: ProjectStatus) => {
      const current = getCareerSnapshot();
      const targetId =
        typeof projectOrId === "string" ? projectOrId : projectOrId.id;
      const exists = current.projects.some((p) => p.id === targetId);

      const updatedProjects = exists
        ? current.projects.map((proj) =>
            proj.id === targetId
              ? { ...proj, status, saved: status !== "not_started" ? true : proj.saved }
              : proj
          )
        : typeof projectOrId === "string"
          ? current.projects
          : [
              ...current.projects,
              {
                ...projectOrId,
                status,
                saved: status !== "not_started" ? true : projectOrId.saved,
              },
            ];

      const nextDates =
        status !== "not_started"
          ? appendActivityDate(current.activityDates)
          : current.activityDates;

      writeCareerState({
        ...current,
        projects: updatedProjects,
        activityDates: nextDates,
      });
    },
    []
  );

  const toggleProjectStep = React.useCallback(
    (project: ProjectRecommendation, stepLabel: string) => {
      const current = getCareerSnapshot();
      const existing = current.projects.find((p) => p.id === project.id);
      const target = existing ?? { ...project, saved: true };
      const currentSteps = target.completedSteps ?? [];
      const nextSteps = currentSteps.includes(stepLabel)
        ? currentSteps.filter((s) => s !== stepLabel)
        : [...currentSteps, stepLabel];

      const nextStatus: ProjectStatus =
        nextSteps.length === target.steps.length && target.steps.length > 0
          ? "completed"
          : nextSteps.length > 0 && target.status === "not_started"
            ? "in_progress"
            : target.status;

      const updatedTarget: ProjectRecommendation = {
        ...target,
        saved: true,
        completedSteps: nextSteps,
        status: nextStatus,
      };

      const updatedProjects = existing
        ? current.projects.map((p) => (p.id === project.id ? updatedTarget : p))
        : [...current.projects, updatedTarget];

      writeCareerState({
        ...current,
        projects: updatedProjects,
        activityDates: appendActivityDate(current.activityDates),
      });
    },
    []
  );

  const logWeeklyHours = React.useCallback((hours: number) => {
    const current = getCareerSnapshot();
    const safeHours = Math.max(0.5, Math.min(40, hours));
    const updatedActivity = current.weeklyActivity.map((entry, idx) =>
      idx === current.weeklyActivity.length - 1
        ? {
            ...entry,
            hoursLogged: Number((entry.hoursLogged + safeHours).toFixed(1)),
          }
        : entry
    );
    writeCareerState({
      ...current,
      weeklyActivity: updatedActivity,
      activityDates: appendActivityDate(current.activityDates),
    });
  }, []);

  const appendChatMessage = React.useCallback((message: ChatMessage) => {
    const current = getCareerSnapshot();
    writeCareerState({
      ...current,
      chatHistory: [...current.chatHistory, message],
    });
  }, []);

  const clearChatHistory = React.useCallback(() => {
    const current = getCareerSnapshot();
    writeCareerState({
      ...current,
      chatHistory: [],
    });
  }, []);

  const saveInterviewQuestions = React.useCallback(
    (
      careerId: string,
      difficulty: "Beginner" | "Intermediate",
      questions: InterviewQuestionItem[],
      source: ResponseSource,
      fallbackReason?: string
    ) => {
      const current = getCareerSnapshot();
      writeCareerState({
        ...current,
        interviewPractice: {
          careerId,
          difficulty,
          questions,
          source,
          fallbackReason,
          // Always clear stale evaluations from previous question batches
          evaluations: {},
        },
      });
    },
    []
  );

  const saveInterviewEvaluation = React.useCallback(
    (evaluation: InterviewEvaluation) => {
      const current = getCareerSnapshot();
      if (!current.interviewPractice) return;

      const matchingQuestion = current.interviewPractice.questions.find(
        (q) => q.id === evaluation.questionId
      );
      if (!matchingQuestion || matchingQuestion.question !== evaluation.question) {
        return;
      }

      writeCareerState({
        ...current,
        interviewPractice: {
          ...current.interviewPractice,
          evaluations: {
            ...current.interviewPractice.evaluations,
            [evaluation.questionId]: evaluation,
          },
        },
      });
    },
    []
  );

  const clearAllData = React.useCallback(() => {
    resetCareerStore();
  }, []);

  const value = React.useMemo<CareerContextValue>(
    () => ({
      state,
      isHydrated,
      saveProfile,
      selectTargetCareer,
      updateStudySchedule,
      loadDemoPreset,
      saveAssessment,
      applyGeneratedPlan,
      setSkillGap,
      setRoadmap,
      toggleRoadmapTask,
      setProjects,
      toggleSaveProject,
      updateProjectStatus,
      toggleProjectStep,
      logWeeklyHours,
      appendChatMessage,
      clearChatHistory,
      saveInterviewQuestions,
      saveInterviewEvaluation,
      clearAllData,
    }),
    [
      state,
      isHydrated,
      saveProfile,
      selectTargetCareer,
      updateStudySchedule,
      loadDemoPreset,
      saveAssessment,
      applyGeneratedPlan,
      setSkillGap,
      setRoadmap,
      toggleRoadmapTask,
      setProjects,
      toggleSaveProject,
      updateProjectStatus,
      toggleProjectStep,
      logWeeklyHours,
      appendChatMessage,
      clearChatHistory,
      saveInterviewQuestions,
      saveInterviewEvaluation,
      clearAllData,
    ]
  );

  return (
    <CareerContext.Provider value={value}>{children}</CareerContext.Provider>
  );
}

export function useCareer(): CareerContextValue {
  const ctx = React.useContext(CareerContext);
  if (!ctx) {
    throw new Error("useCareer must be used within a CareerProvider");
  }
  return ctx;
}
