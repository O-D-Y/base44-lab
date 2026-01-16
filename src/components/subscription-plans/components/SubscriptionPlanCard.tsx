"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"
import type { BillingCycle, SubscriptionPlan } from "../types/types"

function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount)
}

export function SubscriptionPlanCard({
  plan,
  billing,
  isCurrent,
  onChoose,
  disabled,
}: {
  plan: SubscriptionPlan
  billing: BillingCycle
  isCurrent?: boolean
  disabled?: boolean
  onChoose?: () => void
}) {
  const price = billing === "yearly" ? plan.priceYearly : plan.priceMonthly
  const suffix = billing === "yearly" ? "/year" : "/month"

  return (
    <Card
      className={cn(
        "relative overflow-hidden",
        plan.isPopular && "ring-2 ring-primary",
        plan.status === "archived" && "opacity-70"
      )}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="text-xl">{plan.name}</CardTitle>
            <CardDescription className="mt-1">{plan.description}</CardDescription>
          </div>
          {plan.isPopular && <Badge className="border-primary text-primary">Most popular</Badge>}
        </div>

        <div className="mt-4 flex items-baseline gap-2">
          <div className="text-3xl font-bold">{formatPrice(price)}</div>
          <div className="text-sm text-muted-foreground">{suffix}</div>
        </div>
      </CardHeader>

      <CardContent>
        <ul className="space-y-2">
          {plan.features.map((f, idx) => (
            <li key={idx} className="flex items-start gap-2 text-sm">
              <Check className="mt-0.5 h-4 w-4 text-primary" />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      </CardContent>

      <CardFooter className="flex flex-col gap-2">
        <Button
          className="w-full"
          variant={isCurrent ? "secondary" : "default"}
          disabled={disabled || isCurrent || plan.status !== "active"}
          onClick={onChoose}
        >
          {isCurrent ? "Current plan" : "Choose plan"}
        </Button>
        {plan.status !== "active" && <div className="text-xs text-muted-foreground">Archived</div>}
      </CardFooter>
    </Card>
  )
}
