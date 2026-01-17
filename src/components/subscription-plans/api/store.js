import { getStorageAdapter } from "./storage"

// Re-export storage adapter for direct access if needed
export { getStorageAdapter } from "./storage"

// ============================================================================
// Plan Operations
// ============================================================================

export async function listPlans(options) {
  const adapter = getStorageAdapter()
  return adapter.listPlans(options)
}

export async function getPlanById(id) {
  const adapter = getStorageAdapter()
  return adapter.getPlanById(id)
}

export async function upsertPlan(input) {
  const adapter = getStorageAdapter()
  return adapter.upsertPlan(input)
}

export async function setPlanStatus(planId, status) {
  const adapter = getStorageAdapter()
  return adapter.setPlanStatus(planId, status)
}

export async function reorderPlans(orderedIds) {
  const adapter = getStorageAdapter()
  return adapter.reorderPlans(orderedIds)
}

export async function getSubscriberCount(planId) {
  const adapter = getStorageAdapter()
  return adapter.getSubscriberCount(planId)
}

export async function deletePlan(planId) {
  const adapter = getStorageAdapter()
  return adapter.deletePlan(planId)
}

// ============================================================================
// Profile Operations
// ============================================================================

export async function getOrCreateProfile(userId) {
  const adapter = getStorageAdapter()
  return adapter.getOrCreateProfile(userId)
}

export async function assignUserToPlan(args) {
  const adapter = getStorageAdapter()
  return adapter.assignUserToPlan(args)
}

export async function updateOwnProfile(args) {
  const adapter = getStorageAdapter()
  return adapter.updateProfile({
    userId: args.userId,
    subscriptionStatus: args.subscriptionStatus,
    renewalDate: args.renewalDate,
  })
}

export async function choosePlanForUser(args) {
  const adapter = getStorageAdapter()
  return adapter.choosePlanForUser(args)
}

// ============================================================================
// User Operations
// ============================================================================

export async function setUserAdmin(userId, isAdmin) {
  const adapter = getStorageAdapter()
  await adapter.setUserAdmin(userId, isAdmin)
}

// ============================================================================
// Database Operations (for admin/debug)
// ============================================================================

export async function readSubscriptionDB() {
  const adapter = getStorageAdapter()
  return adapter.readAll()
}

export async function writeSubscriptionDB(db) {
  const adapter = getStorageAdapter()
  return adapter.writeAll(db)
}
