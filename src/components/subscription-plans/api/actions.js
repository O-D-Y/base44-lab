// Browser-compatible actions (removed Next.js server actions)

import { getDemoSession, setDemoSession } from "./session"
import {
  assignUserToPlan,
  choosePlanForUser,
  deletePlan,
  getSubscriberCount,
  reorderPlans,
  setPlanStatus,
  setUserAdmin,
  updateOwnProfile,
  upsertPlan,
} from "./store"

export async function setDemoSessionAction(userId, isAdmin) {
  setDemoSession(userId, isAdmin)
  // In a client-side SPA, state updates will trigger re-renders automatically
}

export async function choosePlanAction(planId, billing) {
  const session = getDemoSession()
  await choosePlanForUser({ userId: session.userId, planId, billing })
}

export async function updateMyProfileAction(subscriptionStatus, renewalDate) {
  const session = getDemoSession()
  await updateOwnProfile({ userId: session.userId, subscriptionStatus, renewalDate })
}

async function requireAdmin() {
  const session = getDemoSession()
  if (!session.isAdmin) throw new Error("Admin only")
  return session
}

export async function adminUpsertPlanAction(input) {
  await requireAdmin()
  await upsertPlan(input)
}

export async function adminSetPlanStatusAction(planId, status) {
  await requireAdmin()
  await setPlanStatus(planId, status)
}

export async function adminGetSubscriberCountAction(planId) {
  await requireAdmin()
  return getSubscriberCount(planId)
}

export async function adminDeletePlanAction(planId) {
  await requireAdmin()
  const result = await deletePlan(planId)
  return result
}

export async function adminReorderPlansAction(orderedIds) {
  await requireAdmin()
  await reorderPlans(orderedIds)
}

export async function adminAssignUserAction(args) {
  await requireAdmin()
  await assignUserToPlan(args)
}

export async function adminSetUserAdminAction(userId, isAdmin) {
  await requireAdmin()
  await setUserAdmin(userId, isAdmin)

  revalidatePath("/subscription-plans/admin/subscription")
}
