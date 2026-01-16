"use client";

import * as React from "react";
import type { StretchGoal } from "../types/types";
import { getGoalProgress } from "../hooks/useStretchGoals";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

function fmtISODate(d?: string) {
  if (!d) return "";
  // If it's already yyyy-mm-dd (from <input type="date">), keep it stable.
  if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return d;
  const yyyy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function ActiveGoalHero({ goal }: { goal: StretchGoal | null }) {
  if (!goal) {
    return (
      <Card className="rounded-2xl shadow-sm">
        <CardHeader>
          <CardTitle>Active goal</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          No goals yet. Head to <span className="font-medium">Stretch Goals Lab</span> to add one.
        </CardContent>
      </Card>
    );
  }

  const { pct, current, target } = getGoalProgress(goal);

  return (
    <Card className="rounded-2xl shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-medium tracking-wide text-muted-foreground">ACTIVE GOAL</p>
            <CardTitle className="text-2xl md:text-3xl leading-tight">{goal.title}</CardTitle>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-prose">
              {goal.description}
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex items-baseline justify-between gap-4">
          <p className="font-medium tabular-nums">
            {current.toLocaleString()} / {target.toLocaleString()} {goal.unitLabel}
          </p>
          <p className="text-sm text-muted-foreground tabular-nums">{Math.round(pct)}%</p>
        </div>

        <Progress value={pct} />

        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          {goal.startAt && <span>Start: {fmtISODate(goal.startAt)}</span>}
          {goal.dueAt && <span>Due: {fmtISODate(goal.dueAt)}</span>}
        </div>
      </CardContent>
    </Card>
  );
}
