import subscriptionDbSeed from "../../data/subscription-db.json"

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

function addMonthsISO(dateISO, months) {
  const d = new Date(dateISO + "T00:00:00")
  d.setMonth(d.getMonth() + months)
  return d.toISOString().slice(0, 10)
}

function addYearsISO(dateISO, years) {
  const d = new Date(dateISO + "T00:00:00")
  d.setFullYear(d.getFullYear() + years)
  return d.toISOString().slice(0, 10)
}

/**
 * LocalStorage-based storage adapter for subscription plans
 * Compatible with browser environments (Vite, Base44)
 */
export class LocalStorageAdapter {
  constructor(namespace = "subscription_plans_v1") {
    this.storageKey = namespace
  }

  readAll() {
    try {
      const raw = window.localStorage.getItem(this.storageKey)
      if (!raw) {
        // Initialize with seed data on first load
        const seeded = this.createSeedDB()
        this.writeAll(seeded)
        return seeded
      }
      const parsed = JSON.parse(raw)
      parsed.plans = (parsed.plans || []).slice().sort((a, b) => a.sortOrder - b.sortOrder)
      parsed.profiles = parsed.profiles || []
      parsed.users = parsed.users || []
      return parsed
    } catch (error) {
      console.error("Error reading subscription data:", error)
      return this.createSeedDB()
    }
  }

  writeAll(db) {
    db.plans = (db.plans || []).slice().sort((a, b) => a.sortOrder - b.sortOrder)
    window.localStorage.setItem(this.storageKey, JSON.stringify(db))
  }

  createSeedDB() {
    // Use imported JSON seed data
    const plans = subscriptionDbSeed.plans || []
    const profiles = subscriptionDbSeed.profiles || []
    const users = subscriptionDbSeed.users || []
    return { plans, profiles, users }
  }

  listPlans(options) {
    const db = this.readAll()
    const includeArchived = options?.includeArchived ?? false
    return db.plans
      .filter((p) => {
        if (includeArchived) return true
        return p.status === "active"
      })
      .slice()
      .sort((a, b) => a.sortOrder - b.sortOrder)
  }

  getPlanById(id) {
    const db = this.readAll()
    return db.plans.find((p) => p.id === id)
  }

  upsertPlan(input) {
    const db = this.readAll()

    const id = input.id || `plan_${Math.random().toString(36).slice(2, 10)}`
    const existing = db.plans.find((p) => p.id === id)

    const cleanedFeatures = (input.features || [])
      .map((s) => String(s || "").trim())
      .filter(Boolean)

    const now = todayISO()
    const next = {
      id,
      name: String(input.name || "").trim(),
      description: String(input.description || "").trim(),
      priceMonthly: Number(input.priceMonthly || 0),
      priceYearly: Number(input.priceYearly || 0),
      features: cleanedFeatures,
      isPopular: Boolean(input.isPopular),
      status: String(input.status || "active"),
      sortOrder: Number(input.sortOrder ?? (existing?.sortOrder ?? db.plans.length + 1)),
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    }

    if (existing) {
      db.plans = db.plans.map((p) => (p.id === id ? next : p))
    } else {
      db.plans.push(next)
    }

    this.writeAll(db)
    return next
  }

  setPlanStatus(id, status) {
    const db = this.readAll()
    const plan = db.plans.find((p) => p.id === id)
    if (!plan) return null

    plan.status = status
    plan.updatedAt = todayISO()
    this.writeAll(db)
    return plan
  }

  reorderPlans(orderedIds) {
    const db = this.readAll()
    const map = new Map(db.plans.map((p) => [p.id, p]))

    db.plans = orderedIds
      .map((id, idx) => {
        const p = map.get(id)
        if (!p) return null
        return { ...p, sortOrder: idx + 1 }
      })
      .filter(Boolean)

    this.writeAll(db)
    return db.plans
  }

  getSubscriberCount(planId) {
    const db = this.readAll()
    return db.profiles.filter((prof) => prof.planId === planId).length
  }

  deletePlan(id) {
    const db = this.readAll()
    const subscriberCount = this.getSubscriberCount(id)
    if (subscriberCount > 0) {
      throw new Error(`Cannot delete plan with ${subscriberCount} active subscribers`)
    }

    db.plans = db.plans.filter((p) => p.id !== id)
    this.writeAll(db)
    return true
  }

  getOrCreateProfile(userId) {
    const db = this.readAll()
    let profile = db.profiles.find((p) => p.userId === userId)

    if (!profile) {
      profile = {
        userId,
        planId: null,
        subscriptionStatus: "none",
        renewalDate: null,
      }
      db.profiles.push(profile)
      this.writeAll(db)
    }

    return profile
  }

  assignUserToPlan(userId, planId, subscriptionStatus, durationMonths) {
    const db = this.readAll()
    let profile = db.profiles.find((p) => p.userId === userId)

    const renewalDate =
      durationMonths === 12
        ? addYearsISO(todayISO(), 1)
        : addMonthsISO(todayISO(), durationMonths || 1)

    if (!profile) {
      profile = {
        userId,
        planId,
        subscriptionStatus,
        renewalDate,
      }
      db.profiles.push(profile)
    } else {
      profile = { ...profile, planId, subscriptionStatus, renewalDate }
      db.profiles = db.profiles.map((p) => (p.userId === userId ? profile : p))
    }

    if (!db.users.find((u) => u.id === userId)) {
      db.users.push({ id: userId, isAdmin: false })
    }

    this.writeAll(db)
    return profile
  }

  updateOwnProfile(userId, updates) {
    const db = this.readAll()
    let profile = db.profiles.find((p) => p.userId === userId)

    if (!profile) {
      profile = {
        userId,
        planId: updates.planId ?? null,
        subscriptionStatus: updates.subscriptionStatus ?? "none",
        renewalDate: updates.renewalDate ?? null,
      }
      db.profiles.push(profile)
    } else {
      profile = { ...profile, ...updates }
      db.profiles = db.profiles.map((p) => (p.userId === userId ? profile : p))
    }

    this.writeAll(db)
    return profile
  }

  choosePlanForUser(userId, planId, billing) {
    const durationMonths = billing === "yearly" ? 12 : 1
    return this.assignUserToPlan(userId, planId, "active", durationMonths)
  }
}
