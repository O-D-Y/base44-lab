"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { MemberProfile, SubscriptionStatus, SubscriptionPlan } from "../types/types"
import { updateMyProfileAction } from "../api/actions"

export function SubscriptionAccountClient({
  profile,
  plan,
}: {
  profile: MemberProfile
  plan: SubscriptionPlan
}) {
  const router = useRouter()
  const [subscriptionStatus, setSubscriptionStatus] = React.useState<SubscriptionStatus>(profile.subscriptionStatus)
  const [renewalDate, setRenewalDate] = React.useState(profile.renewalDate)
  const [isPending, startTransition] = React.useTransition()

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle>Your subscription</CardTitle>
              <CardDescription>View and update your subscription profile.</CardDescription>
            </div>
            <Badge>{profile.subscriptionStatus}</Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="rounded-lg border p-4">
            <div className="text-sm text-muted-foreground">Plan</div>
            <div className="text-lg font-semibold">{plan.name}</div>
            <div className="mt-2">
              <Link className="text-sm underline underline-offset-4" href="/subscription-plans/pricing">
                Change plan
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <div className="text-sm font-medium">Status</div>
              <Select value={subscriptionStatus} onValueChange={(v) => setSubscriptionStatus(v as SubscriptionStatus)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">active</SelectItem>
                  <SelectItem value="past_due">past_due</SelectItem>
                  <SelectItem value="canceled">canceled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium">Renewal date</div>
              <input
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                type="date"
                value={renewalDate}
                onChange={(e) => setRenewalDate(e.target.value)}
              />
            </div>
          </div>

          <Button
            disabled={isPending}
            onClick={() => {
              startTransition(async () => {
                await updateMyProfileAction(subscriptionStatus, renewalDate)
                router.refresh()
              })
            }}
          >
            Save changes
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Included features</CardTitle>
          <CardDescription>From your current plan.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            {plan.features.map((f, i) => (
              <li key={i} className="flex gap-2">
                <span className="mt-0.5 h-2 w-2 rounded-full bg-primary" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
