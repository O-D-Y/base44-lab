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

// Components
export { ActiveGoalHero } from "./components/ActiveGoalHero"
export { GoalCard } from "./components/GoalCard"
export { GoalRail } from "./components/GoalRail"
export { StretchGoalCard } from "./components/StretchGoalCard"
export { GoalEditorDialog } from "./components/GoalEditorDialog"
export { GoalAdminList } from "./components/GoalAdminList"
export { StretchGoalsContainer } from "./components/StretchGoalsContainer"
