import path from "path"
import { promises as fs } from "fs"
import { unstable_noStore as noStore } from "next/cache"

import type {
  SubscriptionPlan,
  MemberProfile,
  SubscriptionPlanStatus,
  DemoUser,
  SubscriptionDB,
} from "../../types/types"
import type {
  SubscriptionStorageAdapter,
  ListPlansOptions,
  AssignUserToPlanArgs,
  UpdateProfileArgs,
  ChoosePlanArgs,
  PlanInput,
} from "./types"

function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}

function addMonthsISO(dateISO: string, months: number): string {
  const d = new Date(dateISO + "T00:00:00")
  d.setMonth(d.getMonth() + months)
  return d.toISOString().slice(0, 10)
}

function addYearsISO(dateISO: string, years: number): string {
  const d = new Date(dateISO + "T00:00:00")
  d.setFullYear(d.getFullYear() + years)
  return d.toISOString().slice(0, 10)
}

function getDbPath(): string {
  return path.join(process.cwd(), "data", "subscription-db.json")
}

function createSeedDB(): SubscriptionDB {
  const plans: SubscriptionPlan[] = [
    {
      id: "plan_starter",
      name: "Starter",
      description: "For individuals getting started.",
      priceMonthly: 9,
      priceYearly: 90,
      features: ["1 project", "Basic analytics", "Email support"],
      isPopular: false,
      status: "active",
      sortOrder: 1,
    },
    {
      id: "plan_pro",
      name: "Pro",
      description: "For pros who want more power.",
      priceMonthly: 19,
      priceYearly: 190,
      features: ["Unlimited projects", "Advanced analytics", "Priority support", "Team invites (up to 3)"],
      isPopular: true,
      status: "active",
      sortOrder: 2,
    },
    {
      id: "plan_studio",
      name: "Studio",
      description: "For studios and agencies.",
      priceMonthly: 49,
      priceYearly: 490,
      features: ["Unlimited projects", "SLA support", "Audit log", "Team invites (unlimited)"],
      isPopular: false,
      status: "active",
      sortOrder: 3,
    },
  ]

  const profiles: MemberProfile[] = [
    {
      userId: "user_demo",
      planId: "plan_pro",
      subscriptionStatus: "active",
      startedAt: "2024-01-01",
      renewalDate: "2024-02-01",
    },
  ]

  const users: DemoUser[] = [
    { id: "admin_demo", label: "Admin Demo", isAdmin: true },
    { id: "user_demo", label: "User Demo", isAdmin: false },
    { id: "user_alex", label: "Alex (User)", isAdmin: false },
  ]

  return { plans, profiles, users }
}

export class JsonStorageAdapter implements SubscriptionStorageAdapter {
  private dbPath: string

  constructor(customPath?: string) {
    this.dbPath = customPath || getDbPath()
  }

  private async ensureDBExists(): Promise<void> {
    const dir = path.dirname(this.dbPath)
    await fs.mkdir(dir, { recursive: true })
    try {
      await fs.access(this.dbPath)
    } catch {
      const seeded = createSeedDB()
      await fs.writeFile(this.dbPath, JSON.stringify(seeded, null, 2), "utf8")
    }
  }

  async readAll(): Promise<SubscriptionDB> {
    noStore()
    await this.ensureDBExists()
    const raw = await fs.readFile(this.dbPath, "utf8")
    const parsed = JSON.parse(raw) as SubscriptionDB
    parsed.plans = (parsed.plans || []).slice().sort((a, b) => a.sortOrder - b.sortOrder)
    parsed.profiles = parsed.profiles || []
    parsed.users = parsed.users || []
    return parsed
  }

  async writeAll(db: SubscriptionDB): Promise<void> {
    noStore()
    await this.ensureDBExists()
    db.plans = (db.plans || []).slice().sort((a, b) => a.sortOrder - b.sortOrder)
    await fs.writeFile(this.dbPath, JSON.stringify(db, null, 2), "utf8")
  }

  async listPlans(options?: ListPlansOptions): Promise<SubscriptionPlan[]> {
    const db = await this.readAll()
    const includeArchived = options?.includeArchived ?? false
    return db.plans
      .filter((p) => {
        if (includeArchived) return true
        // Only show active plans to non-admin views
        return p.status === "active"
      })
      .slice()
      .sort((a, b) => a.sortOrder - b.sortOrder)
  }

  async getPlanById(id: string): Promise<SubscriptionPlan | undefined> {
    const db = await this.readAll()
    return db.plans.find((p) => p.id === id)
  }

  async upsertPlan(input: PlanInput): Promise<SubscriptionPlan> {
    const db = await this.readAll()

    const id = input.id || `plan_${Math.random().toString(36).slice(2, 10)}`
    const existing = db.plans.find((p) => p.id === id)

    const cleanedFeatures = (input.features || [])
      .map((s) => String(s || "").trim())
      .filter(Boolean)

    const now = todayISO()
    const next: SubscriptionPlan = {
      id,
      name: String(input.name || "").trim(),
      description: String(input.description || "").trim(),
      priceMonthly: Number(input.priceMonthly || 0),
      priceYearly: Number(input.priceYearly || 0),
      features: cleanedFeatures,
      isPopular: Boolean(input.isPopular),
      status: (input.status as SubscriptionPlanStatus) || "active",
      sortOrder: Number(input.sortOrder || (existing?.sortOrder ?? (db.plans.length + 1))),
      // Preserve or set new enhanced fields
      ...(input.badgeType !== undefined && { badgeType: input.badgeType }),
      ...(input.branding !== undefined && { branding: input.branding }),
      ...(input.trialDays !== undefined && { trialDays: input.trialDays }),
      ...(input.structuredFeatures !== undefined && { structuredFeatures: input.structuredFeatures }),
      ...(input.includesPlanId !== undefined && { includesPlanId: input.includesPlanId }),
      ...(input.tagline !== undefined && { tagline: input.tagline }),
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    } as SubscriptionPlan

    if (existing) {
      db.plans = db.plans.map((p) => (p.id === id ? next : p))
    } else {
      db.plans.push(next)
    }

    await this.writeAll(db)
    return next
  }

  async setPlanStatus(planId: string, status: SubscriptionPlanStatus): Promise<void> {
    const db = await this.readAll()
    db.plans = db.plans.map((p) => (p.id === planId ? { ...p, status, updatedAt: todayISO() } : p))
    await this.writeAll(db)
  }

  async reorderPlans(orderedIds: string[]): Promise<void> {
    const db = await this.readAll()
    const map = new Map(db.plans.map((p) => [p.id, p] as const))
    const next: SubscriptionPlan[] = []
    orderedIds.forEach((id, idx) => {
      const p = map.get(id)
      if (p) next.push({ ...p, sortOrder: idx + 1 })
    })

    db.plans.forEach((p) => {
      if (!orderedIds.includes(p.id)) {
        next.push({ ...p, sortOrder: next.length + 1 })
      }
    })

    db.plans = next
    await this.writeAll(db)
  }

  async getSubscriberCount(planId: string): Promise<number> {
    const db = await this.readAll()
    return db.profiles.filter(
      (p) => p.planId === planId && p.subscriptionStatus !== "canceled"
    ).length
  }

  async deletePlan(planId: string): Promise<{ success: boolean; error?: string }> {
    const db = await this.readAll()
    const plan = db.plans.find((p) => p.id === planId)

    if (!plan) {
      return { success: false, error: "Plan not found" }
    }

    // Check for active subscribers (non-canceled)
    const activeSubscribers = db.profiles.filter(
      (p) => p.planId === planId && p.subscriptionStatus !== "canceled"
    ).length

    if (activeSubscribers > 0) {
      return {
        success: false,
        error: `Cannot delete plan with ${activeSubscribers} active subscriber${activeSubscribers > 1 ? "s" : ""}`
      }
    }

    // Remove the plan
    db.plans = db.plans.filter((p) => p.id !== planId)
    await this.writeAll(db)
    return { success: true }
  }

  async getOrCreateProfile(userId: string): Promise<MemberProfile> {
    const db = await this.readAll()
    let profile = db.profiles.find((p) => p.userId === userId)
    if (profile) return profile

    const starter = db.plans.slice().sort((a, b) => a.sortOrder - b.sortOrder).find((p) => p.status === "active") ?? db.plans[0]
    const startedAt = todayISO()
    profile = {
      userId,
      planId: starter?.id || "plan_starter",
      subscriptionStatus: "active",
      startedAt,
      renewalDate: addMonthsISO(startedAt, 1),
    }
    db.profiles.push(profile)
    await this.writeAll(db)
    return profile
  }

  async getProfileByUserId(userId: string): Promise<MemberProfile | undefined> {
    const db = await this.readAll()
    return db.profiles.find((p) => p.userId === userId)
  }

  async listProfiles(): Promise<MemberProfile[]> {
    const db = await this.readAll()
    return db.profiles
  }

  async updateProfile(args: UpdateProfileArgs): Promise<MemberProfile> {
    const db = await this.readAll()
    const profile = await this.getOrCreateProfile(args.userId)

    const next: MemberProfile = {
      ...profile,
      ...(args.subscriptionStatus !== undefined && { subscriptionStatus: args.subscriptionStatus }),
      ...(args.renewalDate !== undefined && { renewalDate: args.renewalDate }),
      ...(args.billingCycle !== undefined && { billingCycle: args.billingCycle }),
      ...(args.planId !== undefined && { planId: args.planId }),
    }

    db.profiles = db.profiles.map((p) => (p.userId === args.userId ? next : p))
    await this.writeAll(db)
    return next
  }

  async assignUserToPlan(args: AssignUserToPlanArgs): Promise<MemberProfile> {
    const db = await this.readAll()
    const userId = String(args.userId || "").trim()
    const planId = String(args.planId || "").trim()
    const subscriptionStatus = args.subscriptionStatus
    const renewalDate = args.renewalDate

    let profile = db.profiles.find((p) => p.userId === userId)
    if (!profile) {
      profile = {
        userId,
        planId,
        subscriptionStatus,
        startedAt: todayISO(),
        renewalDate,
      }
      db.profiles.push(profile)
    } else {
      profile = { ...profile, planId, subscriptionStatus, renewalDate }
      db.profiles = db.profiles.map((p) => (p.userId === userId ? profile! : p))
    }

    // Ensure user exists in users list
    if (!db.users.find((u) => u.id === userId)) {
      db.users.push({ id: userId, label: userId })
    }

    await this.writeAll(db)
    return profile
  }

  async choosePlanForUser(args: ChoosePlanArgs): Promise<MemberProfile> {
    const db = await this.readAll()
    const profile = await this.getOrCreateProfile(args.userId)
    const now = todayISO()

    const renewalDate = args.billing === "yearly" ? addYearsISO(now, 1) : addMonthsISO(now, 1)

    const next: MemberProfile = {
      ...profile,
      planId: args.planId,
      subscriptionStatus: "active",
      renewalDate,
      startedAt: profile.startedAt || now,
      billingCycle: args.billing,
    } as MemberProfile

    db.profiles = db.profiles.map((p) => (p.userId === args.userId ? next : p))
    await this.writeAll(db)
    return next
  }

  async listUsers(): Promise<DemoUser[]> {
    const db = await this.readAll()
    return db.users
  }

  async ensureUser(id: string, label?: string): Promise<DemoUser> {
    const db = await this.readAll()
    let user = db.users.find((u) => u.id === id)
    if (!user) {
      user = { id, label: label || id }
      db.users.push(user)
      await this.writeAll(db)
    }
    return user
  }

  async setUserAdmin(userId: string, isAdmin: boolean): Promise<DemoUser> {
    const db = await this.readAll()
    let user = db.users.find((u) => u.id === userId)
    if (!user) {
      user = { id: userId, label: userId, isAdmin }
      db.users.push(user)
    } else {
      user = { ...user, isAdmin }
      db.users = db.users.map((u) => (u.id === userId ? user! : u))
    }
    await this.writeAll(db)
    return user
  }
}
