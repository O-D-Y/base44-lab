import type { StretchGoal, Metric } from "../types/types";
import { sampleGoals, sampleMetrics } from "../data/sample";

const GOALS_KEY = "stretch_goals_tracker_v1";
const METRICS_KEY = "stretch_goals_metrics_v1";

export function loadGoals(): StretchGoal[] {
  try {
    const raw = window.localStorage.getItem(GOALS_KEY);
    if (!raw) return sampleGoals;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : sampleGoals;
  } catch {
    return sampleGoals;
  }
}

export function saveGoals(goals: StretchGoal[]) {
  window.localStorage.setItem(GOALS_KEY, JSON.stringify(goals));
}

export function loadMetrics(): Metric[] {
  try {
    const raw = window.localStorage.getItem(METRICS_KEY);
    if (!raw) return sampleMetrics;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : sampleMetrics;
  } catch {
    return sampleMetrics;
  }
}

export function saveMetrics(metrics: Metric[]) {
  window.localStorage.setItem(METRICS_KEY, JSON.stringify(metrics));
}

export function resetAllToSample() {
  saveGoals(sampleGoals);
  saveMetrics(sampleMetrics);
}
