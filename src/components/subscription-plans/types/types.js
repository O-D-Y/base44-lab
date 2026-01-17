// ============================================================================
// Core Type Definitions (JSDoc format for JavaScript)
// ============================================================================

/**
 * @typedef {"monthly" | "yearly"} BillingCycle
 */

/**
 * @typedef {"active" | "archived" | "pending_deletion"} SubscriptionPlanStatus
 */

/**
 * @typedef {"active" | "past_due" | "canceled"} SubscriptionStatus
 */

/**
 * Badge types for plan highlighting - replaces simple isPopular boolean
 * @typedef {"popular" | "best_value" | "enterprise" | "new" | null} PlanBadgeType
 */

// ============================================================================
// Structured Features (with quotas and limits)
// ============================================================================

/**
 * @typedef {"boolean" | "limit" | "text"} FeatureType
 */

/**
 * @typedef {Object} PlanFeature
 * @property {string} id
 * @property {string} name
 * @property {string} [description]
 * @property {FeatureType} type
 * @property {boolean | number | string} value - For boolean: true/false, for limit: number (0 = none, -1 = unlimited), for text: string value
 * @property {string} [unit] - Unit for limit type features, e.g., "projects", "seats", "GB"
 * @property {string} [category] - Category for grouping features in comparison tables
 */

// ============================================================================
// Plan Branding
// ============================================================================

/**
 * @typedef {Object} PlanBranding
 * @property {string} accentColor - Accent color for the plan card (oklch, hex, or Tailwind color)
 * @property {string} iconName - Lucide icon name, e.g., "Zap", "Crown", "Building", "Rocket"
 * @property {string} [gradientFrom] - Optional gradient start color
 * @property {string} [gradientTo] - Optional gradient end color
 */

// ============================================================================
// Subscription Plan
// ============================================================================

/**
 * @typedef {Object} SubscriptionPlan
 * @property {string} id
 * @property {string} name
 * @property {string} description
 * @property {string} [tagline] - Short aspirational tagline, e.g., "Perfect for getting started"
 * @property {number} priceMonthly
 * @property {number} priceYearly
 * @property {string[]} features - Legacy features (simple string array) - kept for backward compatibility
 * @property {PlanFeature[]} [structuredFeatures] - Enhanced features with quotas (optional, additive)
 * @property {boolean} isPopular - @deprecated Use badgeType instead
 * @property {PlanBadgeType} [badgeType] - Badge type for plan highlighting
 * @property {PlanBranding} [branding] - Visual branding for the plan card
 * @property {number} [trialDays] - Number of trial days (0 or undefined = no trial)
 * @property {string} [includesPlanId] - ID of the plan this includes (for "Everything in Pro +" display)
 * @property {SubscriptionPlanStatus} status
 * @property {number} sortOrder
 * @property {string} [createdAt]
 * @property {string} [updatedAt]
 */

// ============================================================================
// Member Profile
// ============================================================================

/**
 * @typedef {Object} MemberProfile
 * @property {string} userId
 * @property {string} planId
 * @property {SubscriptionStatus} subscriptionStatus
 * @property {string} renewalDate - YYYY-MM-DD
 * @property {string} startedAt - YYYY-MM-DD
 * @property {BillingCycle} [billingCycle] - Current billing cycle for this subscription
 * @property {string} [trialEndsAt] - When trial ends (null/undefined = not in trial)
 * @property {string} [trialStartedAt] - When trial started
 * @property {Record<string, number>} [usageData] - Usage data keyed by feature ID, e.g., { "projects": 3, "storage_gb": 1.5 }
 * @property {string} [lastModifiedAt]
 * @property {string} [lastModifiedBy]
 */

// ============================================================================
// Demo User (for simulator)
// ============================================================================

/**
 * @typedef {Object} DemoUser
 * @property {string} id
 * @property {string} label
 * @property {boolean} [isAdmin] - Whether this user has admin privileges
 */

// ============================================================================
// Database Structure
// ============================================================================

/**
 * @typedef {Object} SubscriptionDB
 * @property {SubscriptionPlan[]} plans
 * @property {MemberProfile[]} profiles
 * @property {DemoUser[]} users
 */

// ============================================================================
// Analytics Types
// ============================================================================

/**
 * @typedef {Object} PlanAnalytics
 * @property {string} planId
 * @property {string} planName
 * @property {number} memberCount
 * @property {number} activeCount
 * @property {number} pastDueCount
 * @property {number} canceledCount
 * @property {number} trialCount
 * @property {number} monthlyRevenue
 * @property {number} yearlyRevenue
 * @property {number} monthlySubscribers
 * @property {number} yearlySubscribers
 */

/**
 * @typedef {Object} SubscriptionAnalytics
 * @property {number} totalMembers
 * @property {PlanAnalytics[]} planBreakdown
 * @property {Record<SubscriptionStatus, number>} statusBreakdown
 * @property {Object} revenueEstimate
 * @property {number} revenueEstimate.monthly
 * @property {number} revenueEstimate.yearly
 * @property {number} revenueEstimate.total
 * @property {Object} trialMetrics
 * @property {number} trialMetrics.activeTrials
 * @property {number} trialMetrics.trialsEndingSoon - ending in next 7 days
 */

// ============================================================================
// FAQ Item (for pricing page)
// ============================================================================

/**
 * @typedef {Object} FAQItem
 * @property {string} id
 * @property {string} question
 * @property {string} answer
 */
