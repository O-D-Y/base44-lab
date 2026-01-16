// =============================================================================
// Subscription Plans Module - Public API
// =============================================================================
// Import from "@/modules/subscription-plans" not from internal paths

// Types
export * from "./types/types"

// API / Services
export { getDemoSession } from "./api/session"
export {
  listPlans,
  getPlanById,
  upsertPlan,
  setPlanStatus,
  reorderPlans,
  getSubscriberCount,
  deletePlan,
  getOrCreateProfile,
  assignUserToPlan,
  updateOwnProfile,
  choosePlanForUser,
  readSubscriptionDB,
  writeSubscriptionDB,
  getStorageAdapter,
} from "./api/store"
export {
  setDemoSessionAction,
  choosePlanAction,
  updateMyProfileAction,
  adminUpsertPlanAction,
  adminSetPlanStatusAction,
  adminReorderPlansAction,
  adminAssignUserAction,
  adminSetUserAdminAction,
  adminGetSubscriberCountAction,
  adminDeletePlanAction,
} from "./api/actions"
export { getSubscriptionAnalytics, getPlanAnalytics } from "./api/analytics"

// Components
export { SubscriptionHeader } from "./components/SubscriptionHeader"
export { SubscriptionPlanCard } from "./components/SubscriptionPlanCard"
export { SubscriptionPlanCardContainer } from "./components/SubscriptionPlanCardContainer"
export { SubscriptionPricingClient } from "./components/SubscriptionPricingClient"
export { SubscriptionAccountClient } from "./components/SubscriptionAccountClient"
export { AdminSubscriptionClient } from "./components/AdminSubscriptionClient"
export { PlanBadge, getPlanBadgeLabel } from "./components/PlanBadge"
export { PlanCardEnhanced } from "./components/PlanCardEnhanced"
export { PricingToggle, calculateSavingsPercent, formatPrice } from "./components/PricingToggle"
export { SavingsBadge } from "./components/SavingsBadge"
export { PricingComparisonTable } from "./components/PricingComparisonTable"
export { PricingFAQ } from "./components/PricingFAQ"
export { ContactCTA } from "./components/ContactCTA"
export { UserSimulatorSidebar } from "./components/UserSimulatorSidebar"
export { AnalyticsDashboard } from "./components/analytics"
