"use server"

import { cookies } from "next/headers"
import { revalidatePath } from "next/cache"
import { getDemoSession } from "./session"
import type { SubscriptionStatus, SubscriptionPlan } from "../types/types"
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

export async function setDemoSessionAction(userId: string, isAdmin: boolean) {
  // Await cookies() before calling .set()
  const cookieStore = await cookies()

  cookieStore.set("demo_user_id", userId, { path: "/" })
  cookieStore.set("demo_is_admin", isAdmin ? "1" : "0", { path: "/" })

  // Revalidate top-level paths to refresh the UI
  revalidatePath("/subscription-plans/pricing")
  revalidatePath("/subscription-plans/account")
  revalidatePath("/admin/subscription-plans/pricing")
}

export async function choosePlanAction(planId: string, billing: "monthly" | "yearly") {
  const session = await getDemoSession()
  await choosePlanForUser({ userId: session.userId, planId, billing })

  revalidatePath("/subscription-plans/pricing")
  revalidatePath("/subscription-plans/account")
}

export async function updateMyProfileAction(subscriptionStatus: SubscriptionStatus, renewalDate: string) {
  const session = await getDemoSession()
  await updateOwnProfile({ userId: session.userId, subscriptionStatus, renewalDate })

  revalidatePath("/subscription-plans/account")
}

async function requireAdmin() {
  const session = await getDemoSession()
  if (!session.isAdmin) throw new Error("Admin only")
  return session
}

export async function adminUpsertPlanAction(input: Partial<SubscriptionPlan> & Pick<SubscriptionPlan, "name">) {
  await requireAdmin()
  await upsertPlan(input)

  // Refresh all relevant views
  revalidatePath("/admin/subscription-plans/pricing")
  revalidatePath("/subscription-plans/pricing")
  revalidatePath("/subscription-plans/account")
}

export async function adminSetPlanStatusAction(planId: string, status: "active" | "archived" | "pending_deletion") {
  await requireAdmin()
  await setPlanStatus(planId, status)

  revalidatePath("/admin/subscription-plans/pricing")
  revalidatePath("/subscription-plans/pricing")
  revalidatePath("/subscription-plans/account")
  revalidatePath("/subscription-plans/admin/subscription")
}

export async function adminGetSubscriberCountAction(planId: string): Promise<number> {
  await requireAdmin()
  return getSubscriberCount(planId)
}

export async function adminDeletePlanAction(planId: string): Promise<{ success: boolean; error?: string }> {
  await requireAdmin()
  const result = await deletePlan(planId)

  if (result.success) {
    revalidatePath("/admin/subscription-plans/pricing")
    revalidatePath("/subscription-plans/pricing")
    revalidatePath("/subscription-plans/account")
    revalidatePath("/subscription-plans/admin/subscription")
  }

  return result
}

export async function adminReorderPlansAction(orderedIds: string[]) {
  await requireAdmin()
  await reorderPlans(orderedIds)

  revalidatePath("/admin/subscription-plans/pricing")
  revalidatePath("/subscription-plans/pricing")
}

export async function adminAssignUserAction(args: {
  userId: string
  planId: string
  subscriptionStatus: SubscriptionStatus
  renewalDate: string
}) {
  await requireAdmin()
  await assignUserToPlan(args)

  revalidatePath("/subscription-plans/admin/subscription")
  revalidatePath("/subscription-plans/account")
  revalidatePath("/subscription-plans/pricing")
}

export async function adminSetUserAdminAction(userId: string, isAdmin: boolean) {
  await requireAdmin()
  await setUserAdmin(userId, isAdmin)

  revalidatePath("/subscription-plans/admin/subscription")
}
