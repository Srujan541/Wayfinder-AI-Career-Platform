"use client";

import * as React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { WeeklyActivityEntry } from "@/types/career";

const emptySubscribe = () => () => {};

/**
 * Recharts visualization of actual logged weekly study hours and completed tasks.
 * Displays an honest empty state when no activity has been recorded yet.
 */
export function WeeklyActivityChart({
  data,
}: {
  data: WeeklyActivityEntry[];
}) {
  const isClient = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const hasAnyActivity = data.some(
    (entry) => entry.hoursLogged > 0 || entry.tasksCompleted > 0
  );

  if (!isClient) {
    return <div className="h-[240px] w-full rounded-lg bg-muted animate-pulse" />;
  }

  if (!hasAnyActivity) {
    return (
      <div className="flex h-[240px] w-full flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 px-6 text-center">
        <p className="text-sm font-medium text-foreground">
          No learning activity logged yet
        </p>
        <p className="mt-1 max-w-sm text-xs text-muted-foreground">
          Use the study logger above or check off tasks on your roadmap to plot real weekly hours and completed tasks here.
        </p>
      </div>
    );
  }

  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -20, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis
            dataKey="weekLabel"
            tick={{ fontSize: 12, fill: "#475569" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "#475569" }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip
            cursor={{ fill: "#f1f5f9" }}
            contentStyle={{
              borderRadius: "8px",
              border: "1px solid #e2e8f0",
              fontSize: "12px",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
          <Bar
            dataKey="hoursLogged"
            name="Hours Logged"
            fill="#f59e0b"
            radius={[4, 4, 0, 0]}
          />
          <Bar
            dataKey="tasksCompleted"
            name="Tasks Completed"
            fill="#0f172a"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
