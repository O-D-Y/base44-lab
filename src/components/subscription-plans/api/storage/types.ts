import type {
  SubscriptionPlan,
  MemberProfile,
  SubscriptionStatus,
  SubscriptionPlanStatus,
  DemoUser,
  SubscriptionDB,
} from "../../types/types"

export type StorageType = "json" | "sqlite"

export interface ListPlansOptions {
  includeArchived?: boolean
}

export interface AssignUserToPlanArgs {
  userId: string
  planId: string
  subscriptionStatus: SubscriptionStatus
  renewalDate: string
}

export interface UpdateProfileArgs {
  userId: string
  subscriptionStatus?: SubscriptionStatus
  renewalDate?: string
  billingCycle?: "monthly" | "yearly"
  planId?: string
}

export interface ChoosePlanArgs {
  userId: string
  planId: string
  billing: "monthly" | "yearly"
}

export type PlanInput = Partial<SubscriptionPlan> & Pick<SubscriptionPlan, "name">

/**
 * Storage adapter interface for subscription data persistence.
 * Implementations can use JSON file, SQLite, or any other storage backend.
 */
export interface SubscriptionStorageAdapter {
  // Plan operations
  listPlans(options?: ListPlansOptions): Promise<SubscriptionPlan[]>
  getPlanById(id: string): Promise<SubscriptionPlan | undefined>
  upsertPlan(input: PlanInput): Promise<SubscriptionPlan>
  setPlanStatus(planId: string, status: SubscriptionPlanStatus): Promise<void>
  reorderPlans(orderedIds: string[]): Promise<void>
  getSubscriberCount(planId: string): Promise<number>
  deletePlan(planId: string): Promise<{ success: boolean; error?: string }>

  // Profile operations
  getOrCreateProfile(userId: string): Promise<MemberProfile>
  getProfileByUserId(userId: string): Promise<MemberProfile | undefined>
  listProfiles(): Promise<MemberProfile[]>
  updateProfile(args: UpdateProfileArgs): Promise<MemberProfile>
  assignUserToPlan(args: AssignUserToPlanArgs): Promise<MemberProfile>
  choosePlanForUser(args: ChoosePlanArgs): Promise<MemberProfile>

  // User operations (for demo/simulator)
  listUsers(): Promise<DemoUser[]>
  ensureUser(id: string, label?: string): Promise<DemoUser>
  setUserAdmin(userId: string, isAdmin: boolean): Promise<DemoUser>

  // Full database access (for migrations, seeding, debugging)
  readAll(): Promise<SubscriptionDB>
  writeAll(db: SubscriptionDB): Promise<void>
}
