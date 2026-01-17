import * as React from "react";
import { loadGoals, saveGoals, loadMetrics, saveMetrics, resetAllToSample } from "../api/store";

function sortByOrder(a, b) {
  return (a.order ?? 0) - (b.order ?? 0);
}

function metricValue(metrics, id) {
  if (!id) return null;
  const m = metrics.find((x) => x.id === id);
  return m ? m.value : null;
}

function withDerived(goalsRaw, metrics) {
  const goals = [...goalsRaw].sort(sortByOrder);

  // 1) compute completion for each goal based on linkage
  const completedIds = new Set();
  const effectiveCurrentById = new Map();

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

    const status = isCompleted ? "completed" : g.id === activeId ? "active" : "upcoming";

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

/**
 * @param {import("../types/types").StretchGoal} goal
 */
export function getGoalProgress(goal) {
  const target = Number(goal.targetValue) || 0;
  const current = Number(goal.currentValue) || 0;
  const pct = target > 0 ? Math.min(100, (current / target) * 100) : 0;
  return { pct, current, target };
}

/**
 * Hook for managing stretch goals with optional storage namespace
 * @param {string} [namespace] - Optional namespace for storage isolation (default: "stretch_goals_v1")
 */
export function useStretchGoals(namespace) {
  const [goalsRaw, setGoalsRaw] = React.useState([]);
  const [metrics, setMetrics] = React.useState([]);

  React.useEffect(() => {
    setGoalsRaw(loadGoals(namespace));
    setMetrics(loadMetrics(namespace));
  }, [namespace]);

  const derived = React.useMemo(() => withDerived(goalsRaw, metrics), [goalsRaw, metrics]);

  const actions = React.useMemo(() => {
    return {
      upsertGoal(goal) {
        setGoalsRaw((prev) => {
          const next = prev.some((g) => g.id === goal.id)
            ? prev.map((g) => (g.id === goal.id ? goal : g))
            : [...prev, goal];

          saveGoals(next, namespace);
          return next;
        });
      },

      deleteGoal(id) {
        setGoalsRaw((prev) => {
          const next = prev.filter((g) => g.id !== id);
          saveGoals(next, namespace);
          return next;
        });
      },

      setActiveGoal(id) {
        // store preference; derived layer enforces exactly one active & prevents completed being active
        setGoalsRaw((prev) => {
          const next = prev.map((g) => ({
            ...g,
            status:
              g.id === id ? "active" : g.status === "active" ? "upcoming" : g.status
            ,
          }));

          saveGoals(next, namespace);
          return next;
        });
      },

      reorder(orderedIds) {
        setGoalsRaw((prev) => {
          const map = new Map(prev.map((g) => [g.id, g]));
          const next = orderedIds
            .map((id, idx) => {
              const g = map.get(id);
              return g ? { ...g, order: idx + 1 } : null;
            })
            .filter(Boolean);

          saveGoals(next, namespace);
          return next;
        });
      },

      upsertMetric(metric) {
        setMetrics((prev) => {
          const next = prev.some((m) => m.id === metric.id)
            ? prev.map((m) => (m.id === metric.id ? metric : m))
            : [...prev, metric];

          saveMetrics(next, namespace);
          return next;
        });
      },

      setMetricValue(id, value) {
        setMetrics((prev) => {
          const next = prev.map((m) =>
            m.id === id ? { ...m, value, updatedAt: new Date().toISOString() } : m
          );
          saveMetrics(next, namespace);
          return next;
        });
      },

      resetToSample() {
        resetAllToSample(namespace);
        setGoalsRaw(loadGoals(namespace));
        setMetrics(loadMetrics(namespace));
      },
    };
  }, [namespace]);

  return {
    goals: derived.goals,
    linkedGoals: derived.linkedGoals,
    standaloneGoals: derived.standaloneGoals,
    activeGoal: derived.activeGoal,
    metrics,
    actions,
  };
}
