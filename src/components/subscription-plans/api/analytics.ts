import "server-only"

import { getStorageAdapter } from "./storage"
import type {
  SubscriptionAnalytics,
  PlanAnalytics,
  SubscriptionStatus,
  MemberProfile,
  SubscriptionPlan,
} from "../types/types"

/**
 * Calculate analytics for a single plan.
 */
function calculatePlanAnalytics(
  plan: SubscriptionPlan,
  profiles: MemberProfile[]
): PlanAnalytics {
  const planProfiles = profiles.filter((p) => p.planId === plan.id)

  const activeCount = planProfiles.filter((p) => p.subscriptionStatus === "active").length
  const pastDueCount = planProfiles.filter((p) => p.subscriptionStatus === "past_due").length
  const canceledCount = planProfiles.filter((p) => p.subscriptionStatus === "canceled").length

  // Count profiles currently in trial
  const now = new Date().toISOString().slice(0, 10)
  const trialCount = planProfiles.filter(
    (p) => p.trialEndsAt && p.trialEndsAt >= now
  ).length

  // Count monthly vs yearly subscribers (among active)
  const activeProfiles = planProfiles.filter((p) => p.subscriptionStatus === "active")
  const monthlySubscribers = activeProfiles.filter((p) => p.billingCycle !== "yearly").length
  const yearlySubscribers = activeProfiles.filter((p) => p.billingCycle === "yearly").length

  // Calculate estimated revenue (only for active subscribers, excluding trials)
  const paidActiveProfiles = activeProfiles.filter(
    (p) => !p.trialEndsAt || p.trialEndsAt < now
  )
  const monthlyRevenue = paidActiveProfiles
    .filter((p) => p.billingCycle !== "yearly")
    .reduce((sum) => sum + plan.priceMonthly, 0)
  const yearlyRevenue = paidActiveProfiles
    .filter((p) => p.billingCycle === "yearly")
    .reduce((sum) => sum + plan.priceYearly, 0)

  return {
    planId: plan.id,
    planName: plan.name,
    memberCount: planProfiles.length,
    activeCount,
    pastDueCount,
    canceledCount,
    trialCount,
    monthlyRevenue,
    yearlyRevenue,
    monthlySubscribers,
    yearlySubscribers,
  }
}

/**
 * Get comprehensive subscription analytics.
 */
export async function getSubscriptionAnalytics(): Promise<SubscriptionAnalytics> {
  const adapter = getStorageAdapter()
  const db = await adapter.readAll()
  const { plans, profiles } = db

  // Calculate per-plan analytics
  const planBreakdown = plans
    .filter((p) => p.status === "active")
    .map((plan) => calculatePlanAnalytics(plan, profiles))

  // Calculate status breakdown
  const statusBreakdown: Record<SubscriptionStatus, number> = {
    active: 0,
    past_due: 0,
    canceled: 0,
  }
  for (const profile of profiles) {
    statusBreakdown[profile.subscriptionStatus]++
  }

  // Calculate total revenue estimates
  const monthlyRevenue = planBreakdown.reduce((sum, p) => sum + p.monthlyRevenue, 0)
  const yearlyRevenue = planBreakdown.reduce((sum, p) => sum + p.yearlyRevenue, 0)
  // Annualized total: monthly * 12 + yearly
  const totalAnnualized = monthlyRevenue * 12 + yearlyRevenue

  // Trial metrics
  const now = new Date().toISOString().slice(0, 10)
  const sevenDaysFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10)

  const activeTrials = profiles.filter(
    (p) => p.trialEndsAt && p.trialEndsAt >= now
  ).length

  const trialsEndingSoon = profiles.filter(
    (p) => p.trialEndsAt && p.trialEndsAt >= now && p.trialEndsAt <= sevenDaysFromNow
  ).length

  return {
    totalMembers: profiles.length,
    planBreakdown,
    statusBreakdown,
    revenueEstimate: {
      monthly: monthlyRevenue,
      yearly: yearlyRevenue,
      total: totalAnnualized,
    },
    trialMetrics: {
      activeTrials,
      trialsEndingSoon,
    },
  }
}

/**
 * Get analytics for a specific plan.
 */
export async function getPlanAnalytics(planId: string): Promise<PlanAnalytics | null> {
  const adapter = getStorageAdapter()
  const db = await adapter.readAll()

  const plan = db.plans.find((p) => p.id === planId)
  if (!plan) return null

  return calculatePlanAnalytics(plan, db.profiles)
}
