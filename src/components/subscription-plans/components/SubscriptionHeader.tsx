"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { setDemoSessionAction } from "../api/actions"
import { UserSimulatorSidebar } from "./UserSimulatorSidebar"
import type { DemoUser, SubscriptionPlan } from "../types/types"

interface SubscriptionHeaderProps {
  userId: string
  isAdmin: boolean
  users?: DemoUser[]
  plans?: SubscriptionPlan[]
}

export function SubscriptionHeader({
  userId,
  isAdmin,
  users = [],
  plans = [],
}: SubscriptionHeaderProps) {
  const router = useRouter()
  const [adminMode, setAdminMode] = React.useState(isAdmin)
  const [isPending, startTransition] = React.useTransition()

  const handleAdminToggle = (checked: boolean) => {
    setAdminMode(checked)
    startTransition(async () => {
      await setDemoSessionAction(userId, checked)
      router.refresh()
    })
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Subscription Plans</h1>
        <p className="text-sm text-muted-foreground">
          Demo user: <span className="font-medium text-foreground">{userId}</span>{" "}
          {adminMode && <Badge className="ml-2">Admin</Badge>}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        {users.length > 0 && plans.length > 0 && (
          <UserSimulatorSidebar
            users={users}
            plans={plans}
            sessionUserId={userId}
            sessionIsAdmin={adminMode}
          />
        )}

        <div className="flex items-center gap-2">
          <Switch
            id="admin-mode"
            checked={adminMode}
            onCheckedChange={handleAdminToggle}
            disabled={isPending}
          />
          <Label htmlFor="admin-mode" className="text-sm cursor-pointer">
            Admin mode
          </Label>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link className="text-sm underline underline-offset-4" href="/subscription-plans/pricing">
            Pricing
          </Link>
          <Link className="text-sm underline underline-offset-4" href="/subscription-plans/account">
            Account
          </Link>
          {adminMode && (
            <Link className="text-sm underline underline-offset-4" href="/subscription-plans/admin/subscription">
              Admin
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
