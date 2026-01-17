// =============================================================================
// Stretch Goals Module - Public API
// =============================================================================
// Import from "@/modules/stretch-goals" not from internal paths

// Types
export * from "./types/types"

// API / Store
export {
  loadGoals,
  saveGoals,
  loadMetrics,
  saveMetrics,
  resetAllToSample,
} from "./api/store"

// Hooks
export { useStretchGoals, getGoalProgress } from "./hooks/useStretchGoals"

// Sample Data
export { sampleGoals, sampleMetrics } from "./data/sample"

// Core Components (embeddable UI)
export { ActiveGoalHero } from "./components/ActiveGoalHero"
export { GoalCard } from "./components/GoalCard"
export { GoalRail } from "./components/GoalRail"
export { StretchGoalCard } from "./components/StretchGoalCard"
export { StretchGoalsContainer } from "./components/StretchGoalsContainer"
