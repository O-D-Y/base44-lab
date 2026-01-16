"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Check, Clock } from "lucide-react"
import * as LucideIcons from "lucide-react"
import { cn } from "@/lib/utils"
import type { BillingCycle, SubscriptionPlan } from "../types/types"
import { PlanBadge } from "./PlanBadge"
import { SavingsBadge } from "./SavingsBadge"
import { formatPrice, calculateSavingsPercent } from "./PricingToggle"

interface PlanCardEnhancedProps {
  plan: SubscriptionPlan
  billing: BillingCycle
  isCurrent?: boolean
  disabled?: boolean
  onChoose?: () => void
  /** Plan name for "Everything in X +" display */
  includesPlanName?: string
  /** Show as featured/highlighted */
  featured?: boolean
  /** Current plan's sort order (to determine upgrade/downgrade) */
  currentPlanSortOrder?: number
  /** Whether user has any active subscription */
  hasSubscription?: boolean
  className?: string
}

export function PlanCardEnhanced({
  plan,
  billing,
  isCurrent,
  disabled,
  onChoose,
  includesPlanName,
  featured,
  currentPlanSortOrder,
  hasSubscription = false,
  className,
}: PlanCardEnhancedProps) {
  const price = billing === "yearly" ? plan.priceYearly : plan.priceMonthly
  const monthlyEquivalent = billing === "yearly" ? Math.round(plan.priceYearly / 12) : plan.priceMonthly
  const suffix = billing === "yearly" ? "/year" : "/month"
  const isContactSales = price === 0

  // Calculate savings for yearly billing
  const savingsAmount = billing === "yearly" ? (plan.priceMonthly * 12) - plan.priceYearly : 0
  const savingsPercent = calculateSavingsPercent(plan.priceMonthly, plan.priceYearly)

  // Get icon from branding
  const IconComponent = plan.branding?.iconName
    ? (LucideIcons as unknown as Record<string, React.ElementType>)[plan.branding.iconName] || null
    : null

  // Determine badge type (prefer new badgeType, fallback to isPopular)
  const badgeType = plan.badgeType ?? (plan.isPopular ? "popular" : null)

  // Determine if this plan should be highlighted
  const isHighlighted = featured || badgeType === "popular"

  // Determine button text based on subscription status
  const getButtonText = () => {
    if (isCurrent) return "Current plan"
    if (isContactSales) return "Contact Sales"
    if (!hasSubscription) return `Subscribe to ${plan.name}`
    if (currentPlanSortOrder !== undefined) {
      if (plan.sortOrder > currentPlanSortOrder) return `Upgrade to ${plan.name}`
      if (plan.sortOrder < currentPlanSortOrder) return `Downgrade to ${plan.name}`
    }
    return `Switch to ${plan.name}`
  }

  return (
    <Card
      className={cn(
        "relative flex flex-col overflow-hidden transition-all",
        isHighlighted && "ring-2 ring-primary shadow-lg scale-[1.02]",
        plan.status === "archived" && "opacity-70",
        className
      )}
      style={
        plan.branding?.accentColor && isHighlighted
          ? { borderTopColor: plan.branding.accentColor, borderTopWidth: "3px" }
          : undefined
      }
    >
      {/* Badge */}
      {badgeType && (
        <div className="absolute right-4 top-4">
          <PlanBadge type={badgeType} />
        </div>
      )}

      <CardHeader className="pb-4">
        <div className="flex items-start gap-3">
          {IconComponent && (
            <div
              className="flex h-10 w-10 items-center justify-center rounded-lg"
              style={{ backgroundColor: plan.branding?.accentColor ? `${plan.branding.accentColor}20` : undefined }}
            >
              <IconComponent
                className="h-5 w-5"
                style={{ color: plan.branding?.accentColor }}
              />
            </div>
          )}
          <div className="flex-1">
            <CardTitle className="text-xl">{plan.name}</CardTitle>
            {plan.tagline && (
              <p className="mt-0.5 text-xs text-muted-foreground">{plan.tagline}</p>
            )}
          </div>
        </div>

        <CardDescription className="mt-3">{plan.description}</CardDescription>

        {/* Pricing */}
        <div className="mt-4">
          {isContactSales ? (
            <div className="text-2xl font-bold">Contact Sales</div>
          ) : (
            <>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold">{formatPrice(price)}</span>
                <span className="text-sm text-muted-foreground">{suffix}</span>
              </div>
              {billing === "yearly" && plan.priceMonthly > 0 && (
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    {formatPrice(monthlyEquivalent)}/month
                  </span>
                  {savingsAmount > 0 && <SavingsBadge amount={savingsAmount} />}
                </div>
              )}
            </>
          )}
        </div>

        {/* Trial indicator */}
        {plan.trialDays && plan.trialDays > 0 && (
          <div className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            <span>{plan.trialDays}-day free trial</span>
          </div>
        )}
      </CardHeader>

      <CardContent className="flex-1">
        {/* Cascading benefits indicator */}
        {includesPlanName && (
          <div className="mb-3 rounded-md bg-muted/50 px-3 py-2 text-sm">
            Everything in <span className="font-medium">{includesPlanName}</span>, plus:
          </div>
        )}

        {/* Feature list */}
        <ul className="space-y-2.5">
          {plan.features.map((f, idx) => (
            <li key={idx} className="flex items-start gap-2 text-sm">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      </CardContent>

      <CardFooter className="flex flex-col gap-2 pt-4">
        <Button
          className="w-full"
          variant={isCurrent ? "secondary" : isHighlighted ? "default" : "outline"}
          disabled={disabled || isCurrent || plan.status !== "active"}
          onClick={onChoose}
        >
          {getButtonText()}
        </Button>
        {plan.status !== "active" && (
          <div className="text-xs text-muted-foreground">Archived</div>
        )}
      </CardFooter>
    </Card>
  )
}
