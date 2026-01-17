import { sampleGoals, sampleMetrics } from "../data/sample";

// Default namespace for storage keys
const DEFAULT_NAMESPACE = "stretch_goals_v1";

/**
 * Get storage keys for a given namespace
 * @param {string} [namespace] - Optional namespace for storage isolation
 */
function getStorageKeys(namespace = DEFAULT_NAMESPACE) {
  return {
    goals: `${namespace}:goals`,
    metrics: `${namespace}:metrics`,
  };
}

/**
 * Load goals from localStorage
 * @param {string} [namespace] - Optional namespace for storage isolation
 * @returns {import("../types/types").StretchGoal[]}
 */
export function loadGoals(namespace) {
  try {
    const { goals } = getStorageKeys(namespace);
    const raw = window.localStorage.getItem(goals);
    if (!raw) return sampleGoals;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : sampleGoals;
  } catch {
    return sampleGoals;
  }
}

/**
 * Save goals to localStorage
 * @param {import("../types/types").StretchGoal[]} goals
 * @param {string} [namespace] - Optional namespace for storage isolation
 */
export function saveGoals(goals, namespace) {
  const { goals: key } = getStorageKeys(namespace);
  window.localStorage.setItem(key, JSON.stringify(goals));
}

/**
 * Load metrics from localStorage
 * @param {string} [namespace] - Optional namespace for storage isolation
 * @returns {import("../types/types").Metric[]}
 */
export function loadMetrics(namespace) {
  try {
    const { metrics } = getStorageKeys(namespace);
    const raw = window.localStorage.getItem(metrics);
    if (!raw) return sampleMetrics;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : sampleMetrics;
  } catch {
    return sampleMetrics;
  }
}

/**
 * Save metrics to localStorage
 * @param {import("../types/types").Metric[]} metrics
 * @param {string} [namespace] - Optional namespace for storage isolation
 */
export function saveMetrics(metrics, namespace) {
  const { metrics: key } = getStorageKeys(namespace);
  window.localStorage.setItem(key, JSON.stringify(metrics));
}

/**
 * Reset storage to sample data
 * @param {string} [namespace] - Optional namespace for storage isolation
 */
export function resetAllToSample(namespace) {
  saveGoals(sampleGoals, namespace);
  saveMetrics(sampleMetrics, namespace);
}
