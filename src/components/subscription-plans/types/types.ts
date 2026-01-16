// ============================================================================
// Core Enums and Primitives
// ============================================================================

export type BillingCycle = "monthly" | "yearly"

export type SubscriptionPlanStatus = "active" | "archived" | "pending_deletion"
export type SubscriptionStatus = "active" | "past_due" | "canceled"

/** Badge types for plan highlighting - replaces simple isPopular boolean */
export type PlanBadgeType = "popular" | "best_value" | "enterprise" | "new" | null

// ============================================================================
// Structured Features (with quotas and limits)
// ============================================================================

export type FeatureType = "boolean" | "limit" | "text"

export interface PlanFeature {
  id: string
  name: string
  description?: string
  type: FeatureType
  /** For boolean: true/false, for limit: number (0 = none, -1 = unlimited), for text: string value */
  value: boolean | number | string
  /** Unit for limit type features, e.g., "projects", "seats", "GB" */
  unit?: string
  /** Category for grouping features in comparison tables */
  category?: string
}

// ============================================================================
// Plan Branding
// ============================================================================

export interface PlanBranding {
  /** Accent color for the plan card (oklch, hex, or Tailwind color) */
  accentColor: string
  /** Lucide icon name, e.g., "Zap", "Crown", "Building", "Rocket" */
  iconName: string
  /** Optional gradient start color */
  gradientFrom?: string
  /** Optional gradient end color */
  gradientTo?: string
}

// ============================================================================
// Subscription Plan
// ============================================================================

export type SubscriptionPlan = {
  id: string
  name: string
  description: string
  /** Short aspirational tagline, e.g., "Perfect for getting started" */
  tagline?: string
  priceMonthly: number
  priceYearly: number

  // Legacy features (simple string array) - kept for backward compatibility
  features: string[]

  // Enhanced features with quotas (optional, additive)
  structuredFeatures?: PlanFeature[]

  /** @deprecated Use badgeType instead */
  isPopular: boolean
  /** Badge type for plan highlighting */
  badgeType?: PlanBadgeType

  /** Visual branding for the plan card */
  branding?: PlanBranding

  /** Number of trial days (0 or undefined = no trial) */
  trialDays?: number

  /** ID of the plan this includes (for "Everything in Pro +" display) */
  includesPlanId?: string

  status: SubscriptionPlanStatus
  sortOrder: number

  // Timestamps
  createdAt?: string
  updatedAt?: string
}

// ============================================================================
// Member Profile
// ============================================================================

export type MemberProfile = {
  userId: string
  planId: string
  subscriptionStatus: SubscriptionStatus
  renewalDate: string // YYYY-MM-DD
  startedAt: string // YYYY-MM-DD

  /** Current billing cycle for this subscription */
  billingCycle?: BillingCycle

  // Trial tracking
  /** When trial ends (null/undefined = not in trial) */
  trialEndsAt?: string
  /** When trial started */
  trialStartedAt?: string

  // Usage tracking for feature limits
  /** Usage data keyed by feature ID, e.g., { "projects": 3, "storage_gb": 1.5 } */
  usageData?: Record<string, number>

  // Audit trail
  lastModifiedAt?: string
  lastModifiedBy?: string
}

// ============================================================================
// Demo User (for simulator)
// ============================================================================

export type DemoUser = {
  id: string
  label: string
  /** Whether this user has admin privileges */
  isAdmin?: boolean
}

// ============================================================================
// Database Structure
// ============================================================================

export type SubscriptionDB = {
  plans: SubscriptionPlan[]
  profiles: MemberProfile[]
  users: DemoUser[]
}

// ============================================================================
// Analytics Types
// ============================================================================

export interface PlanAnalytics {
  planId: string
  planName: string
  memberCount: number
  activeCount: number
  pastDueCount: number
  canceledCount: number
  trialCount: number
  monthlyRevenue: number
  yearlyRevenue: number
  monthlySubscribers: number
  yearlySubscribers: number
}

export interface SubscriptionAnalytics {
  totalMembers: number
  planBreakdown: PlanAnalytics[]
  statusBreakdown: Record<SubscriptionStatus, number>
  revenueEstimate: {
    monthly: number
    yearly: number
    total: number
  }
  trialMetrics: {
    activeTrials: number
    trialsEndingSoon: number // ending in next 7 days
  }
}

// ============================================================================
// FAQ Item (for pricing page)
// ============================================================================

export interface FAQItem {
  id: string
  question: string
  answer: string
}
