import "server-only"

import { getStorageAdapter } from "./storage"
import type { MemberProfile, SubscriptionDB, SubscriptionPlan, SubscriptionStatus } from "../types/types"

// Re-export storage adapter for direct access if needed
export { getStorageAdapter } from "./storage"

// ============================================================================
// Plan Operations
// ============================================================================

export async function listPlans(options?: { includeArchived?: boolean }): Promise<SubscriptionPlan[]> {
  const adapter = getStorageAdapter()
  return adapter.listPlans(options)
}

export async function getPlanById(id: string): Promise<SubscriptionPlan | undefined> {
  const adapter = getStorageAdapter()
  return adapter.getPlanById(id)
}

export async function upsertPlan(input: Partial<SubscriptionPlan> & Pick<SubscriptionPlan, "name">): Promise<SubscriptionPlan> {
  const adapter = getStorageAdapter()
  return adapter.upsertPlan(input)
}

export async function setPlanStatus(planId: string, status: "active" | "archived" | "pending_deletion"): Promise<void> {
  const adapter = getStorageAdapter()
  return adapter.setPlanStatus(planId, status)
}

export async function reorderPlans(orderedIds: string[]): Promise<void> {
  const adapter = getStorageAdapter()
  return adapter.reorderPlans(orderedIds)
}

export async function getSubscriberCount(planId: string): Promise<number> {
  const adapter = getStorageAdapter()
  return adapter.getSubscriberCount(planId)
}

export async function deletePlan(planId: string): Promise<{ success: boolean; error?: string }> {
  const adapter = getStorageAdapter()
  return adapter.deletePlan(planId)
}

// ============================================================================
// Profile Operations
// ============================================================================

export async function getOrCreateProfile(userId: string): Promise<MemberProfile> {
  const adapter = getStorageAdapter()
  return adapter.getOrCreateProfile(userId)
}

export async function assignUserToPlan(args: {
  userId: string
  planId: string
  subscriptionStatus: SubscriptionStatus
  renewalDate: string
}): Promise<MemberProfile> {
  const adapter = getStorageAdapter()
  return adapter.assignUserToPlan(args)
}

export async function updateOwnProfile(args: {
  userId: string
  subscriptionStatus: SubscriptionStatus
  renewalDate: string
}): Promise<MemberProfile> {
  const adapter = getStorageAdapter()
  return adapter.updateProfile({
    userId: args.userId,
    subscriptionStatus: args.subscriptionStatus,
    renewalDate: args.renewalDate,
  })
}

export async function choosePlanForUser(args: {
  userId: string
  planId: string
  billing: "monthly" | "yearly"
}): Promise<MemberProfile> {
  const adapter = getStorageAdapter()
  return adapter.choosePlanForUser(args)
}

// ============================================================================
// User Operations
// ============================================================================

export async function setUserAdmin(userId: string, isAdmin: boolean): Promise<void> {
  const adapter = getStorageAdapter()
  await adapter.setUserAdmin(userId, isAdmin)
}

// ============================================================================
// Database Operations (for admin/debug)
// ============================================================================

export async function readSubscriptionDB(): Promise<SubscriptionDB> {
  const adapter = getStorageAdapter()
  return adapter.readAll()
}

export async function writeSubscriptionDB(db: SubscriptionDB): Promise<void> {
  const adapter = getStorageAdapter()
  return adapter.writeAll(db)
}
