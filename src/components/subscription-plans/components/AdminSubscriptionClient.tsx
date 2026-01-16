"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { GripVertical, Pencil, Archive, ArchiveRestore, Plus, Trash2, AlertTriangle } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

import type { DemoUser, MemberProfile, SubscriptionAnalytics, SubscriptionStatus, SubscriptionPlan, PlanBadgeType } from "../types/types"
import { AnalyticsDashboard } from "./analytics"
import {
  adminAssignUserAction,
  adminDeletePlanAction,
  adminGetSubscriberCountAction,
  adminReorderPlansAction,
  adminSetPlanStatusAction,
  adminSetUserAdminAction,
  adminUpsertPlanAction,
} from "../api/actions"

function clonePlan(p: SubscriptionPlan): SubscriptionPlan {
  return JSON.parse(JSON.stringify(p))
}

export function AdminSubscriptionClient({
  plans,
  profiles,
  users,
  sessionUserId,
  sessionIsAdmin,
  analytics,
}: {
  plans: SubscriptionPlan[]
  profiles: MemberProfile[]
  users: DemoUser[]
  sessionUserId: string
  sessionIsAdmin: boolean
  analytics?: SubscriptionAnalytics
}) {
  const router = useRouter()

  const [tab, setTab] = React.useState("analytics")
  const [draftPlans, setDraftPlans] = React.useState(() => plans.map(clonePlan))
  const [dragId, setDragId] = React.useState<string | null>(null)

  React.useEffect(() => {
    setDraftPlans(plans.map(clonePlan))
  }, [plans])

  const [isPlanDialogOpen, setIsPlanDialogOpen] = React.useState(false)
  const [editingPlan, setEditingPlan] = React.useState<SubscriptionPlan | null>(null)

  // Delete confirmation state
  const [deleteConfirmPlan, setDeleteConfirmPlan] = React.useState<SubscriptionPlan | null>(null)
  const [subscriberCounts, setSubscriberCounts] = React.useState<Record<string, number>>({})
  const [deleteError, setDeleteError] = React.useState<string | null>(null)

  // Fetch subscriber counts for all plans on mount
  React.useEffect(() => {
    async function fetchCounts() {
      const counts: Record<string, number> = {}
      for (const plan of plans) {
        counts[plan.id] = await adminGetSubscriberCountAction(plan.id)
      }
      setSubscriberCounts(counts)
    }
    fetchCounts()
  }, [plans])

  // User assignment state
  const [assignUserId, setAssignUserId] = React.useState("")
  const [assignPlanId, setAssignPlanId] = React.useState(plans[0]?.id || "plan_starter")
  const [assignStatus, setAssignStatus] = React.useState<SubscriptionStatus>("active")
  const [assignRenewal, setAssignRenewal] = React.useState(() => {
    const d = new Date()
    d.setMonth(d.getMonth() + 1)
    return d.toISOString().slice(0, 10)
  })

  const [isPending, startTransition] = React.useTransition()

  function movePlan(drag: string, over: string) {
    setDraftPlans((prev) => {
      const from = prev.findIndex((p) => p.id === drag)
      const to = prev.findIndex((p) => p.id === over)
      if (from < 0 || to < 0 || from === to) return prev
      const next = prev.slice()
      const [item] = next.splice(from, 1)
      next.splice(to, 0, item)
      return next
    })
  }

  function commitOrder(next: SubscriptionPlan[]) {
    startTransition(async () => {
      await adminReorderPlansAction(next.map((p) => p.id))
      router.refresh()
    })
  }

  return (
    <div className="mt-8">
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="plans">Plans</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
        </TabsList>

        <TabsContent value="analytics">
          {analytics ? (
            <AnalyticsDashboard analytics={analytics} />
          ) : (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                Analytics data not available
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="plans">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">Manage plans</h2>
              <p className="text-sm text-muted-foreground">Drag to reorder. Archive plans to hide them, or delete plans with no subscribers.</p>
            </div>

            <Dialog open={isPlanDialogOpen} onOpenChange={setIsPlanDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => setEditingPlan(null)}>
                  <Plus className="h-4 w-4" />
                  New plan
                </Button>
              </DialogTrigger>
              <PlanEditorDialog
                open={isPlanDialogOpen}
                onClose={() => setIsPlanDialogOpen(false)}
                plan={editingPlan}
                allPlans={plans}
                nextSortOrder={Math.max(0, ...plans.map((p) => p.sortOrder)) + 1}
                onSave={(planInput) => {
                  startTransition(async () => {
                    await adminUpsertPlanAction(planInput)
                    setIsPlanDialogOpen(false)
                    router.refresh()
                  })
                }}
              />
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={!!deleteConfirmPlan} onOpenChange={(open) => !open && setDeleteConfirmPlan(null)}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-destructive" />
                    Delete Plan
                  </DialogTitle>
                  <DialogDescription>
                    Are you sure you want to permanently delete the <strong>{deleteConfirmPlan?.name}</strong> plan?
                    This action cannot be undone.
                  </DialogDescription>
                </DialogHeader>
                {deleteError && (
                  <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                    {deleteError}
                  </div>
                )}
                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={() => setDeleteConfirmPlan(null)}>
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    disabled={isPending}
                    onClick={() => {
                      if (!deleteConfirmPlan) return
                      startTransition(async () => {
                        const result = await adminDeletePlanAction(deleteConfirmPlan.id)
                        if (result.success) {
                          setDeleteConfirmPlan(null)
                          router.refresh()
                        } else {
                          setDeleteError(result.error || "Failed to delete plan")
                        }
                      })
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete Permanently
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="mt-4 space-y-3">
            {draftPlans.map((p) => (
              <div
                key={p.id}
                draggable
                onDragStart={() => setDragId(p.id)}
                onDragEnd={() => setDragId(null)}
                onDragOver={(e) => {
                  e.preventDefault()
                  if (!dragId || dragId === p.id) return
                  movePlan(dragId, p.id)
                }}
                onDrop={() => {
                  if (!dragId) return
                  commitOrder(draftPlans)
                }}
                className="rounded-lg border bg-card p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="cursor-grab text-muted-foreground">
                      <GripVertical className="h-5 w-5" />
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="font-semibold">{p.name}</div>
                        {p.isPopular && <Badge variant="secondary">Most popular</Badge>}
                        {p.status === "archived" && <Badge className="opacity-80">Archived</Badge>}
                        {p.status === "pending_deletion" && (
                          <Badge variant="destructive" className="flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            Pending Deletion
                          </Badge>
                        )}
                        {(subscriberCounts[p.id] ?? 0) > 0 && (
                          <Badge variant="outline" className="text-xs">
                            {subscriberCounts[p.id]} subscriber{subscriberCounts[p.id] > 1 ? "s" : ""}
                          </Badge>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground">{p.description}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge className="opacity-80">
                      ${p.priceMonthly}/mo • ${p.priceYearly}/yr
                    </Badge>

                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isPending}
                      onClick={() => {
                        setEditingPlan(p)
                        setIsPlanDialogOpen(true)
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                      Edit
                    </Button>

                    {p.status === "active" && (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={isPending}
                        onClick={() => {
                          startTransition(async () => {
                            await adminSetPlanStatusAction(p.id, "archived")
                            router.refresh()
                          })
                        }}
                      >
                        <Archive className="h-4 w-4" />
                        Archive
                      </Button>
                    )}

                    {p.status === "archived" && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={isPending}
                          onClick={() => {
                            startTransition(async () => {
                              await adminSetPlanStatusAction(p.id, "active")
                              router.refresh()
                            })
                          }}
                        >
                          <ArchiveRestore className="h-4 w-4" />
                          Unarchive
                        </Button>
                        {(subscriberCounts[p.id] ?? 0) > 0 ? (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isPending}
                            onClick={() => {
                              startTransition(async () => {
                                await adminSetPlanStatusAction(p.id, "pending_deletion")
                                router.refresh()
                              })
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                            Mark for Deletion
                          </Button>
                        ) : (
                          <Button
                            variant="destructive"
                            size="sm"
                            disabled={isPending}
                            onClick={() => {
                              setDeleteError(null)
                              setDeleteConfirmPlan(p)
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                            Delete
                          </Button>
                        )}
                      </>
                    )}

                    {p.status === "pending_deletion" && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={isPending}
                          onClick={() => {
                            startTransition(async () => {
                              await adminSetPlanStatusAction(p.id, "archived")
                              router.refresh()
                            })
                          }}
                        >
                          <ArchiveRestore className="h-4 w-4" />
                          Cancel Deletion
                        </Button>
                        {(subscriberCounts[p.id] ?? 0) === 0 && (
                          <Button
                            variant="destructive"
                            size="sm"
                            disabled={isPending}
                            onClick={() => {
                              setDeleteError(null)
                              setDeleteConfirmPlan(p)
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                            Delete Now
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="users">
          <div className="grid gap-6 lg:grid-cols-3">
            {/* User Roles Management */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>User Management</CardTitle>
                <CardDescription>Manage user roles and view subscription status.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-auto rounded-lg border">
                  <table className="w-full text-sm">
                    <thead className="bg-muted">
                      <tr>
                        <th className="p-3 text-left font-medium">User</th>
                        <th className="p-3 text-left font-medium">Role</th>
                        <th className="p-3 text-left font-medium">Plan</th>
                        <th className="p-3 text-left font-medium">Status</th>
                        <th className="p-3 text-left font-medium">Renewal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => {
                        const profile = profiles.find((pr) => pr.userId === u.id)
                        return (
                          <tr key={u.id} className="border-t">
                            <td className="p-3">
                              <div className="font-medium">{u.label}</div>
                              <div className="text-xs text-muted-foreground">{u.id}</div>
                            </td>
                            <td className="p-3">
                              <div className="flex items-center gap-2">
                                <Switch
                                  checked={u.isAdmin ?? false}
                                  disabled={isPending}
                                  onCheckedChange={(checked) => {
                                    startTransition(async () => {
                                      await adminSetUserAdminAction(u.id, checked)
                                      router.refresh()
                                    })
                                  }}
                                />
                                <span className="text-sm">
                                  {u.isAdmin ? (
                                    <Badge>Admin</Badge>
                                  ) : (
                                    <span className="text-muted-foreground">User</span>
                                  )}
                                </span>
                              </div>
                            </td>
                            <td className="p-3">
                              {profile ? (
                                plans.find((pl) => pl.id === profile.planId)?.name || profile.planId
                              ) : (
                                <span className="text-muted-foreground">None</span>
                              )}
                            </td>
                            <td className="p-3">
                              {profile ? (
                                <Badge variant={profile.subscriptionStatus === "active" ? "default" : "secondary"}>
                                  {profile.subscriptionStatus}
                                </Badge>
                              ) : (
                                <span className="text-muted-foreground">-</span>
                              )}
                            </td>
                            <td className="p-3">
                              {profile?.renewalDate || <span className="text-muted-foreground">-</span>}
                            </td>
                          </tr>
                        )
                      })}
                      {users.length === 0 && (
                        <tr>
                          <td className="p-6 text-muted-foreground" colSpan={5}>
                            No users yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Assign Subscription */}
            <Card>
              <CardHeader>
                <CardTitle>Assign Subscription</CardTitle>
                <CardDescription>Assign a subscription plan to a user.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>User ID</Label>
                  <Select value={assignUserId} onValueChange={setAssignUserId}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select user" />
                    </SelectTrigger>
                    <SelectContent>
                      {users.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.label} ({u.id})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    value={assignUserId}
                    onChange={(e) => setAssignUserId(e.target.value)}
                    placeholder="Or enter new user ID"
                    className="mt-2"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Plan</Label>
                  <Select value={assignPlanId} onValueChange={setAssignPlanId}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Pick plan" />
                    </SelectTrigger>
                    <SelectContent>
                      {plans.map((pl) => (
                        <SelectItem key={pl.id} value={pl.id}>
                          {pl.name} {pl.status === "archived" ? "(archived)" : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={assignStatus} onValueChange={(v) => setAssignStatus(v as SubscriptionStatus)}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="past_due">Past Due</SelectItem>
                      <SelectItem value="canceled">Canceled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Renewal date</Label>
                  <Input
                    type="date"
                    value={assignRenewal}
                    onChange={(e) => setAssignRenewal(e.target.value)}
                  />
                </div>

                <Button
                  className="w-full"
                  disabled={isPending || !assignUserId.trim()}
                  onClick={() => {
                    startTransition(async () => {
                      await adminAssignUserAction({
                        userId: assignUserId.trim(),
                        planId: assignPlanId,
                        subscriptionStatus: assignStatus,
                        renewalDate: assignRenewal,
                      })
                      setAssignUserId("")
                      router.refresh()
                    })
                  }}
                >
                  Assign Subscription
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

const ICON_OPTIONS = [
  "Zap",
  "Crown",
  "Building",
  "Building2",
  "Rocket",
  "Star",
  "Sparkles",
  "Trophy",
  "Award",
  "Diamond",
  "Gem",
  "Shield",
  "Users",
  "Briefcase",
]

function PlanEditorDialog({
  open,
  onClose,
  plan,
  allPlans,
  nextSortOrder,
  onSave,
}: {
  open: boolean
  onClose: () => void
  plan: SubscriptionPlan | null
  allPlans: SubscriptionPlan[]
  nextSortOrder: number
  onSave: (input: Partial<SubscriptionPlan> & Pick<SubscriptionPlan, "name">) => void
}) {
  const [name, setName] = React.useState(plan?.name || "")
  const [description, setDescription] = React.useState(plan?.description || "")
  const [tagline, setTagline] = React.useState(plan?.tagline || "")
  const [priceMonthly, setPriceMonthly] = React.useState(String(plan?.priceMonthly ?? 0))
  const [priceYearly, setPriceYearly] = React.useState(String(plan?.priceYearly ?? 0))
  const [badgeType, setBadgeType] = React.useState<PlanBadgeType>(plan?.badgeType ?? (plan?.isPopular ? "popular" : null))
  const [trialDays, setTrialDays] = React.useState(String(plan?.trialDays ?? 0))
  const [accentColor, setAccentColor] = React.useState(plan?.branding?.accentColor || "#8b5cf6")
  const [iconName, setIconName] = React.useState(plan?.branding?.iconName || "Zap")
  const [includesPlanId, setIncludesPlanId] = React.useState(plan?.includesPlanId || "")
  const [status, setStatus] = React.useState<"active" | "archived" | "pending_deletion">(plan?.status || "active")
  const [sortOrder, setSortOrder] = React.useState(String(plan?.sortOrder ?? nextSortOrder))
  const [features, setFeatures] = React.useState<string[]>(plan?.features?.length ? plan.features : [""])

  React.useEffect(() => {
    setName(plan?.name || "")
    setDescription(plan?.description || "")
    setTagline(plan?.tagline || "")
    setPriceMonthly(String(plan?.priceMonthly ?? 0))
    setPriceYearly(String(plan?.priceYearly ?? 0))
    setBadgeType(plan?.badgeType ?? (plan?.isPopular ? "popular" : null))
    setTrialDays(String(plan?.trialDays ?? 0))
    setAccentColor(plan?.branding?.accentColor || "#8b5cf6")
    setIconName(plan?.branding?.iconName || "Zap")
    setIncludesPlanId(plan?.includesPlanId || "")
    setStatus(plan?.status || "active")
    setSortOrder(String(plan?.sortOrder ?? nextSortOrder))
    setFeatures(plan?.features?.length ? plan.features : [""])
  }, [plan, nextSortOrder, open])

  // Filter out current plan from includes options
  const includesOptions = allPlans.filter((p) => p.id !== plan?.id && p.status === "active")

  return (
    <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
      <DialogHeader>
        <DialogTitle>{plan ? "Edit plan" : "Create plan"}</DialogTitle>
        <DialogDescription>Configure plan details, pricing, and features.</DialogDescription>
      </DialogHeader>

      <div className="grid gap-4">
        {/* Basic Info */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label>Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Pro" />
          </div>
          <div className="grid gap-2">
            <Label>Tagline</Label>
            <Input value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="Most popular for teams" />
          </div>
        </div>

        <div className="grid gap-2">
          <Label>Description</Label>
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="For professionals who want more power." />
        </div>

        {/* Pricing */}
        <Separator />
        <div className="text-sm font-medium">Pricing</div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="grid gap-2">
            <Label>Price monthly ($)</Label>
            <Input type="number" value={priceMonthly} onChange={(e) => setPriceMonthly(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label>Price yearly ($)</Label>
            <Input type="number" value={priceYearly} onChange={(e) => setPriceYearly(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label>Trial days</Label>
            <Input type="number" value={trialDays} onChange={(e) => setTrialDays(e.target.value)} placeholder="0" />
          </div>
        </div>

        {/* Badge & Display */}
        <Separator />
        <div className="text-sm font-medium">Badge & Display</div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label>Badge type</Label>
            <Select value={badgeType || "none"} onValueChange={(v) => setBadgeType(v === "none" ? null : v as PlanBadgeType)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                <SelectItem value="popular">Most Popular</SelectItem>
                <SelectItem value="best_value">Best Value</SelectItem>
                <SelectItem value="enterprise">Enterprise</SelectItem>
                <SelectItem value="new">New</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label>Includes plan (cascade)</Label>
            <Select value={includesPlanId || "none"} onValueChange={(v) => setIncludesPlanId(v === "none" ? "" : v)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                {includesOptions.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    Everything in {p.name} +
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Branding */}
        <Separator />
        <div className="text-sm font-medium">Branding</div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label>Accent color</Label>
            <div className="flex gap-2">
              <input
                type="color"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="h-10 w-14 cursor-pointer rounded border"
              />
              <Input value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="flex-1" />
            </div>
          </div>
          <div className="grid gap-2">
            <Label>Icon</Label>
            <Select value={iconName} onValueChange={setIconName}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ICON_OPTIONS.map((icon) => (
                  <SelectItem key={icon} value={icon}>
                    {icon}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Status & Order */}
        <Separator />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label>Status</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as "active" | "archived" | "pending_deletion")}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
                <SelectItem value="pending_deletion">Pending Deletion</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label>Sort order</Label>
            <Input type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
          </div>
        </div>

        {/* Features */}
        <Separator />
        <div className="grid gap-2">
          <Label>Features</Label>
          <div className="space-y-2">
            {features.map((f, idx) => (
              <div key={idx} className="flex gap-2">
                <Input
                  value={f}
                  onChange={(e) => {
                    const v = e.target.value
                    setFeatures((prev) => prev.map((x, i) => (i === idx ? v : x)))
                  }}
                  placeholder="Feature description"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setFeatures((prev) => prev.filter((_, i) => i !== idx))}
                  disabled={features.length === 1}
                >
                  &times;
                </Button>
              </div>
            ))}
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => setFeatures((prev) => [...prev, ""])}>
            Add feature
          </Button>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              onSave({
                id: plan?.id,
                name,
                description,
                tagline: tagline || undefined,
                priceMonthly: Number(priceMonthly || 0),
                priceYearly: Number(priceYearly || 0),
                isPopular: badgeType === "popular",
                badgeType,
                trialDays: Number(trialDays || 0) || undefined,
                branding: { accentColor, iconName },
                includesPlanId: includesPlanId || undefined,
                status,
                sortOrder: Number(sortOrder || nextSortOrder),
                features: features.map((s) => s.trim()).filter(Boolean),
              })
            }}
            disabled={!name.trim()}
          >
            Save
          </Button>
        </div>
      </div>
    </DialogContent>
  )
}
