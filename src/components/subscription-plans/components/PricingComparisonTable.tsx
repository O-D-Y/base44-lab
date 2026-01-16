"use client"

import * as React from "react"
import { Check, X, Minus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { BillingCycle, SubscriptionPlan, PlanFeature } from "../types/types"
import { PlanBadge } from "./PlanBadge"
import { formatPrice } from "./PricingToggle"

interface PricingComparisonTableProps {
  plans: SubscriptionPlan[]
  billing: BillingCycle
  currentPlanId?: string
  onChoosePlan?: (planId: string) => void
  className?: string
}

/**
 * Get all unique feature IDs across all plans, maintaining category order.
 */
function getAllFeatures(plans: SubscriptionPlan[]): { id: string; name: string; category?: string }[] {
  const featureMap = new Map<string, { name: string; category?: string }>()
  const categoryOrder: string[] = []

  for (const plan of plans) {
    if (!plan.structuredFeatures) continue
    for (const f of plan.structuredFeatures) {
      if (!featureMap.has(f.id)) {
        featureMap.set(f.id, { name: f.name, category: f.category })
        if (f.category && !categoryOrder.includes(f.category)) {
          categoryOrder.push(f.category)
        }
      }
    }
  }

  // Sort by category order, then by name
  const features = Array.from(featureMap.entries()).map(([id, data]) => ({
    id,
    ...data,
  }))

  features.sort((a, b) => {
    const aIdx = a.category ? categoryOrder.indexOf(a.category) : 999
    const bIdx = b.category ? categoryOrder.indexOf(b.category) : 999
    if (aIdx !== bIdx) return aIdx - bIdx
    return a.name.localeCompare(b.name)
  })

  return features
}

/**
 * Get feature value for a plan.
 */
function getFeatureValue(plan: SubscriptionPlan, featureId: string): PlanFeature | undefined {
  return plan.structuredFeatures?.find((f) => f.id === featureId)
}

/**
 * Render feature value cell.
 */
function FeatureValueCell({ feature }: { feature: PlanFeature | undefined }) {
  if (!feature) {
    return (
      <span className="text-muted-foreground">
        <Minus className="h-4 w-4" />
      </span>
    )
  }

  switch (feature.type) {
    case "boolean":
      return feature.value ? (
        <Check className="h-5 w-5 text-emerald-500" />
      ) : (
        <X className="h-5 w-5 text-muted-foreground/50" />
      )

    case "limit":
      const numValue = feature.value as number
      if (numValue === -1) {
        return <span className="font-medium">Unlimited</span>
      }
      if (numValue === 0) {
        return <X className="h-5 w-5 text-muted-foreground/50" />
      }
      return (
        <span className="font-medium">
          {numValue} {feature.unit}
        </span>
      )

    case "text":
      return <span className="font-medium">{feature.value as string}</span>

    default:
      return <span className="text-muted-foreground">-</span>
  }
}

export function PricingComparisonTable({
  plans,
  billing,
  currentPlanId,
  onChoosePlan,
  className,
}: PricingComparisonTableProps) {
  const activePlans = plans.filter((p) => p.status === "active")
  const allFeatures = getAllFeatures(activePlans)

  // Group features by category
  const categories = new Map<string, typeof allFeatures>()
  for (const f of allFeatures) {
    const cat = f.category || "Other"
    if (!categories.has(cat)) {
      categories.set(cat, [])
    }
    categories.get(cat)!.push(f)
  }

  return (
    <div className={cn("w-full overflow-x-auto", className)}>
      <table className="w-full min-w-[640px] border-collapse">
        {/* Header row with plan names and pricing */}
        <thead>
          <tr className="border-b">
            <th className="sticky left-0 bg-background p-4 text-left">
              <span className="text-sm font-medium text-muted-foreground">Compare plans</span>
            </th>
            {activePlans.map((plan) => {
              const price = billing === "yearly" ? plan.priceYearly : plan.priceMonthly
              const badgeType = plan.badgeType ?? (plan.isPopular ? "popular" : null)
              const isContactSales = price === 0

              return (
                <th
                  key={plan.id}
                  className={cn(
                    "p-4 text-center",
                    badgeType === "popular" && "bg-primary/5"
                  )}
                >
                  <div className="flex flex-col items-center gap-2">
                    {badgeType && <PlanBadge type={badgeType} />}
                    <div className="text-lg font-semibold">{plan.name}</div>
                    <div className="text-2xl font-bold">
                      {isContactSales ? "Custom" : formatPrice(price)}
                    </div>
                    {!isContactSales && (
                      <div className="text-xs text-muted-foreground">
                        {billing === "yearly" ? "/year" : "/month"}
                      </div>
                    )}
                  </div>
                </th>
              )
            })}
          </tr>
        </thead>

        <tbody>
          {/* Feature rows grouped by category */}
          {Array.from(categories.entries()).map(([category, features]) => (
            <React.Fragment key={category}>
              {/* Category header */}
              <tr className="border-b bg-muted/30">
                <td
                  colSpan={activePlans.length + 1}
                  className="px-4 py-2 text-sm font-semibold"
                >
                  {category}
                </td>
              </tr>

              {/* Feature rows */}
              {features.map((feature) => (
                <tr key={feature.id} className="border-b">
                  <td className="sticky left-0 bg-background p-4 text-sm">
                    {feature.name}
                  </td>
                  {activePlans.map((plan) => {
                    const planFeature = getFeatureValue(plan, feature.id)
                    const badgeType = plan.badgeType ?? (plan.isPopular ? "popular" : null)

                    return (
                      <td
                        key={plan.id}
                        className={cn(
                          "p-4 text-center text-sm",
                          badgeType === "popular" && "bg-primary/5"
                        )}
                      >
                        <div className="flex items-center justify-center">
                          <FeatureValueCell feature={planFeature} />
                        </div>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </React.Fragment>
          ))}

          {/* CTA row */}
          <tr className="border-t-2">
            <td className="sticky left-0 bg-background p-4" />
            {activePlans.map((plan) => {
              const isCurrent = plan.id === currentPlanId
              const badgeType = plan.badgeType ?? (plan.isPopular ? "popular" : null)
              const isContactSales = plan.priceMonthly === 0 && plan.priceYearly === 0

              return (
                <td
                  key={plan.id}
                  className={cn(
                    "p-4 text-center",
                    badgeType === "popular" && "bg-primary/5"
                  )}
                >
                  <Button
                    variant={isCurrent ? "secondary" : badgeType === "popular" ? "default" : "outline"}
                    disabled={isCurrent}
                    onClick={() => onChoosePlan?.(plan.id)}
                    className="w-full"
                  >
                    {isCurrent
                      ? "Current plan"
                      : isContactSales
                      ? "Contact Sales"
                      : "Get Started"}
                  </Button>
                </td>
              )
            })}
          </tr>
        </tbody>
      </table>
    </div>
  )
}
