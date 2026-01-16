"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Users, Plus, UserCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import type { DemoUser, SubscriptionStatus, SubscriptionPlan } from "../types/types"
import { adminAssignUserAction, setDemoSessionAction } from "../api/actions"

interface UserSimulatorSidebarProps {
  users: DemoUser[]
  plans: SubscriptionPlan[]
  sessionUserId: string
  sessionIsAdmin: boolean
}

export function UserSimulatorSidebar({
  users,
  plans,
  sessionUserId,
  sessionIsAdmin,
}: UserSimulatorSidebarProps) {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [isPending, startTransition] = React.useTransition()

  // User selection/creation state
  const [selectedUserId, setSelectedUserId] = React.useState(sessionUserId)
  const [newUserId, setNewUserId] = React.useState("")
  const [useNewUser, setUseNewUser] = React.useState(false)

  // Subscription assignment state (for new users)
  const [simPlanId, setSimPlanId] = React.useState(plans[0]?.id || "plan_starter")
  const [simStatus, setSimStatus] = React.useState<SubscriptionStatus>("active")
  const [simRenewal, setSimRenewal] = React.useState(() => {
    const d = new Date()
    d.setMonth(d.getMonth() + 1)
    return d.toISOString().slice(0, 10)
  })

  const effectiveUserId = useNewUser ? newUserId.trim() : selectedUserId

  const handleSwitchUser = () => {
    if (!effectiveUserId) return

    startTransition(async () => {
      // If creating a new user, also assign them a subscription
      if (useNewUser && newUserId.trim()) {
        await adminAssignUserAction({
          userId: newUserId.trim(),
          planId: simPlanId,
          subscriptionStatus: simStatus,
          renewalDate: simRenewal,
        })
      }

      // Switch session to the selected/new user (non-admin by default)
      await setDemoSessionAction(effectiveUserId, false)
      setOpen(false)
      router.refresh()
    })
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Users className="h-4 w-4" />
          <span className="hidden sm:inline">Switch User</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader className="px-1">
          <SheetTitle>User Simulator</SheetTitle>
          <SheetDescription>
            Switch between demo users or create a new one for testing.
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-6 px-1">
          {/* Current session info */}
          <div className="rounded-xl border bg-muted/30 p-4">
            <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Current session</div>
            <div className="mt-2 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                <UserCheck className="h-4 w-4 text-primary" />
              </div>
              <div>
                <span className="font-medium">{sessionUserId}</span>
                {sessionIsAdmin && <Badge variant="secondary" className="ml-2">Admin</Badge>}
              </div>
            </div>
          </div>

          <Separator />

          {/* Select existing user */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Select existing user</Label>
            <Select
              value={useNewUser ? "" : selectedUserId}
              onValueChange={(v) => {
                setSelectedUserId(v)
                setUseNewUser(false)
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Choose a user" />
              </SelectTrigger>
              <SelectContent>
                {users.map((u) => (
                  <SelectItem key={u.id} value={u.id}>
                    <div className="flex items-center gap-2">
                      {u.label} ({u.id})
                      {u.isAdmin && <Badge variant="outline" className="ml-1 text-xs">Admin</Badge>}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or</span>
            </div>
          </div>

          {/* Create new user */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Create new user</Label>
            <div className="flex gap-2">
              <Input
                placeholder="user_new"
                value={newUserId}
                onChange={(e) => {
                  setNewUserId(e.target.value)
                  setUseNewUser(true)
                }}
              />
              <Button
                variant="outline"
                size="icon"
                onClick={() => setUseNewUser(true)}
                disabled={!newUserId.trim()}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {/* Show subscription options when creating new user */}
            {useNewUser && newUserId.trim() && (
              <div className="mt-4 space-y-3 rounded-xl border bg-muted/20 p-4">
                <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">New user subscription</div>

                <div className="grid gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Plan</Label>
                    <Select value={simPlanId} onValueChange={setSimPlanId}>
                      <SelectTrigger className="h-9">
                        <SelectValue placeholder="Pick plan" />
                      </SelectTrigger>
                      <SelectContent>
                        {plans.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.name} {p.status === "archived" ? "(archived)" : ""}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs">Status</Label>
                    <Select value={simStatus} onValueChange={(v) => setSimStatus(v as SubscriptionStatus)}>
                      <SelectTrigger className="h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="past_due">Past Due</SelectItem>
                        <SelectItem value="canceled">Canceled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs">Renewal date</Label>
                    <Input
                      type="date"
                      value={simRenewal}
                      onChange={(e) => setSimRenewal(e.target.value)}
                      className="h-9"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex flex-col gap-3 rounded-xl border bg-muted/10 p-4">
            <Button
              onClick={handleSwitchUser}
              disabled={isPending || !effectiveUserId}
              className="w-full"
              size="lg"
            >
              {isPending ? "Switching..." : `Switch to ${effectiveUserId || "..."}`}
            </Button>
            <p className="text-xs text-center text-muted-foreground">
              New users are created as non-admin. Admins can assign admin roles in the admin panel.
            </p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
