"use client";

import * as React from "react";
import type { StretchGoal, StretchGoalStatus, Metric } from "../types/types";
import { loadGoals, saveGoals, loadMetrics, saveMetrics, resetAllToSample } from "../api/store";

function sortByOrder(a: StretchGoal, b: StretchGoal) {
  return (a.order ?? 0) - (b.order ?? 0);
}

function metricValue(metrics: Metric[], id?: string) {
  if (!id) return null;
  const m = metrics.find((x) => x.id === id);
  return m ? m.value : null;
}

function withDerived(goalsRaw: StretchGoal[], metrics: Metric[]) {
  const goals = [...goalsRaw].sort(sortByOrder);

  // 1) compute completion for each goal based on linkage
  const completedIds = new Set<string>();
  const effectiveCurrentById = new Map<string, number>();

  for (const g of goals) {
    const linked = metricValue(metrics, g.linkedMetricId);
    const effectiveCurrent = linked ?? g.currentValue ?? 0;
    effectiveCurrentById.set(g.id, effectiveCurrent);

    if (g.targetValue > 0 && effectiveCurrent >= g.targetValue) {
      completedIds.add(g.id);
    }
  }

  // 2) pick exactly one active among non-completed goals
  const nonCompleted = goals.filter((g) => !completedIds.has(g.id));
  const preferredActive = nonCompleted.filter((g) => g.status === "active").sort(sortByOrder)[0]?.id;
  const fallbackActive = nonCompleted.sort(sortByOrder)[0]?.id;
  const activeId = preferredActive ?? fallbackActive ?? null;

  // 3) produce derived goals
  const derived = goals.map((g) => {
    const effectiveCurrent = effectiveCurrentById.get(g.id) ?? 0;
    const isCompleted = completedIds.has(g.id);

    const status: StretchGoalStatus = isCompleted ? "completed" : g.id === activeId ? "active" : "upcoming";

    return {
      ...g,
      status,
      currentValue: effectiveCurrent, // IMPORTANT: UI reads this
    };
  });

  const activeGoal = activeId ? derived.find((g) => g.id === activeId) ?? null : null;

  // 4) separate into linked (auto-sorted by target) and standalone (manual order)
  const linkedGoals = derived
    .filter((g) => !!g.linkedMetricId)
    .sort((a, b) => a.targetValue - b.targetValue);

  const standaloneGoals = derived
    .filter((g) => !g.linkedMetricId)
    .sort(sortByOrder);

  return { goals: derived, linkedGoals, standaloneGoals, activeGoal };
}

export function getGoalProgress(goal: StretchGoal) {
  const target = Number(goal.targetValue) || 0;
  const current = Number(goal.currentValue) || 0;
  const pct = target > 0 ? Math.min(100, (current / target) * 100) : 0;
  return { pct, current, target };
}

export function useStretchGoals() {
  const [goalsRaw, setGoalsRaw] = React.useState<StretchGoal[]>([]);
  const [metrics, setMetrics] = React.useState<Metric[]>([]);

  React.useEffect(() => {
    setGoalsRaw(loadGoals());
    setMetrics(loadMetrics());
  }, []);

  const derived = React.useMemo(() => withDerived(goalsRaw, metrics), [goalsRaw, metrics]);

  const actions = React.useMemo(() => {
    return {
      upsertGoal(goal: StretchGoal) {
        setGoalsRaw((prev) => {
          const next = prev.some((g) => g.id === goal.id)
            ? prev.map((g) => (g.id === goal.id ? goal : g))
            : [...prev, goal];

          saveGoals(next);
          return next;
        });
      },

      deleteGoal(id: string) {
        setGoalsRaw((prev) => {
          const next = prev.filter((g) => g.id !== id);
          saveGoals(next);
          return next;
        });
      },

      setActiveGoal(id: string) {
        const asStatus = (s: StretchGoalStatus) => s;
        // store preference; derived layer enforces exactly one active & prevents completed being active
        setGoalsRaw((prev) => {
          const next = prev.map<StretchGoal>((g) => ({
            ...g,
            status: asStatus(
              g.id === id ? "active" : g.status === "active" ? "upcoming" : g.status
            ),
          }));

          saveGoals(next);
          return next;
        });
      },

      reorder(orderedIds: string[]) {
        setGoalsRaw((prev) => {
          const map = new Map(prev.map((g) => [g.id, g] as const));
          const next = orderedIds
            .map((id, idx) => {
              const g = map.get(id);
              return g ? { ...g, order: idx + 1 } : null;
            })
            .filter(Boolean) as StretchGoal[];

          saveGoals(next);
          return next;
        });
      },

      upsertMetric(metric: Metric) {
        setMetrics((prev) => {
          const next = prev.some((m) => m.id === metric.id)
            ? prev.map((m) => (m.id === metric.id ? metric : m))
            : [...prev, metric];

          saveMetrics(next);
          return next;
        });
      },

      setMetricValue(id: string, value: number) {
        setMetrics((prev) => {
          const next = prev.map((m) =>
            m.id === id ? { ...m, value, updatedAt: new Date().toISOString() } : m
          );
          saveMetrics(next);
          return next;
        });
      },

      resetToSample() {
        resetAllToSample();
        setGoalsRaw(loadGoals());
        setMetrics(loadMetrics());
      },
    };
  }, []);

  return {
    goals: derived.goals,
    linkedGoals: derived.linkedGoals,
    standaloneGoals: derived.standaloneGoals,
    activeGoal: derived.activeGoal,
    metrics,
    actions,
  };
}
