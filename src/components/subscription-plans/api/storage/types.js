/**
 * @typedef {"json" | "sqlite"} StorageType
 */

/**
 * @typedef {Object} ListPlansOptions
 * @property {boolean} [includeArchived]
 */

/**
 * @typedef {Object} AssignUserToPlanArgs
 * @property {string} userId
 * @property {string} planId
 * @property {import("../../types/types").SubscriptionStatus} subscriptionStatus
 * @property {string} renewalDate
 */

/**
 * @typedef {Object} UpdateProfileArgs
 * @property {string} userId
 * @property {import("../../types/types").SubscriptionStatus} [subscriptionStatus]
 * @property {string} [renewalDate]
 * @property {"monthly" | "yearly"} [billingCycle]
 * @property {string} [planId]
 */

/**
 * @typedef {Object} ChoosePlanArgs
 * @property {string} userId
 * @property {string} planId
 * @property {"monthly" | "yearly"} billing
 */

/**
 * Storage adapter interface for subscription data persistence.
 * Implementations can use JSON file, SQLite, or any other storage backend.
 *
 * @typedef {Object} SubscriptionStorageAdapter
 * @property {function(ListPlansOptions=): Promise<import("../../types/types").SubscriptionPlan[]>} listPlans
 * @property {function(string): Promise<import("../../types/types").SubscriptionPlan | undefined>} getPlanById
 * @property {function(Object): Promise<import("../../types/types").SubscriptionPlan>} upsertPlan
 * @property {function(string, import("../../types/types").SubscriptionPlanStatus): Promise<void>} setPlanStatus
 * @property {function(string[]): Promise<void>} reorderPlans
 * @property {function(string): Promise<number>} getSubscriberCount
 * @property {function(string): Promise<{success: boolean, error?: string}>} deletePlan
 * @property {function(string): Promise<import("../../types/types").MemberProfile>} getOrCreateProfile
 * @property {function(string): Promise<import("../../types/types").MemberProfile | undefined>} getProfileByUserId
 * @property {function(): Promise<import("../../types/types").MemberProfile[]>} listProfiles
 * @property {function(UpdateProfileArgs): Promise<import("../../types/types").MemberProfile>} updateProfile
 * @property {function(AssignUserToPlanArgs): Promise<import("../../types/types").MemberProfile>} assignUserToPlan
 * @property {function(ChoosePlanArgs): Promise<import("../../types/types").MemberProfile>} choosePlanForUser
 * @property {function(): Promise<import("../../types/types").DemoUser[]>} listUsers
 * @property {function(string, string=): Promise<import("../../types/types").DemoUser>} ensureUser
 * @property {function(string, boolean): Promise<import("../../types/types").DemoUser>} setUserAdmin
 * @property {function(): Promise<import("../../types/types").SubscriptionDB>} readAll
 * @property {function(import("../../types/types").SubscriptionDB): Promise<void>} writeAll
 */
