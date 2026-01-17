import * as React from "react"
import { LayoutGrid, Table2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { choosePlanAction } from "../api/actions"

import { PricingToggle, calculateSavingsPercent } from "./PricingToggle"
import { PlanCardEnhanced } from "./PlanCardEnhanced"
import { SubscriptionPlanCardContainer } from "./SubscriptionPlanCardContainer"
import { PricingComparisonTable } from "./PricingComparisonTable"
import { PricingFAQ } from "./PricingFAQ"
import { ContactCTA } from "./ContactCTA"

/**
 * Build a map of plan IDs to their parent plan names (for "Everything in X +" display).
 */
function buildIncludesPlanNameMap(plans) {
  const planMap = new Map(plans.map((p) => [p.id, p.name]))
  const result = new Map()

  for (const plan of plans) {
    if (plan.includesPlanId && planMap.has(plan.includesPlanId)) {
      result.set(plan.id, planMap.get(plan.includesPlanId))
    }
  }

  return result
}

export function SubscriptionPricingClient({
  plans,
  currentPlanId,
  showFAQ = true,
  showContactCTA = true,
}) {
  const [billing, setBilling] = React.useState("monthly")
  const [viewMode, setViewMode] = React.useState("cards")
  const [isPending, startTransition] = React.useTransition()

  // Calculate average savings across all plans for the toggle
  const avgSavings = React.useMemo(() => {
    const plansWithPricing = plans.filter((p) => p.priceMonthly > 0 && p.priceYearly > 0)
    if (plansWithPricing.length === 0) return 0

    const totalSavings = plansWithPricing.reduce(
      (acc, p) => acc + calculateSavingsPercent(p.priceMonthly, p.priceYearly),
      0
    )
    return Math.round(totalSavings / plansWithPricing.length)
  }, [plans])

  // Build includes plan name map
  const includesPlanNameMap = React.useMemo(() => buildIncludesPlanNameMap(plans), [plans])

  // Get current plan info for upgrade/downgrade display
  const currentPlan = plans.find((p) => p.id === currentPlanId)
  const hasSubscription = Boolean(currentPlan)
  const currentPlanSortOrder = currentPlan?.sortOrder

  const handleChoosePlan = (planId) => {
    startTransition(async () => {
      await choosePlanAction(planId, billing)
    })
  }

  const activePlans = plans.filter((p) => p.status === "active")

  return (
    <div className="mt-8 space-y-12">
      {/* Header section with toggle and view switcher */}
      <div className="flex flex-col items-center gap-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Simple, transparent pricing
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Choose the plan that's right for you
          </p>
        </div>

        <PricingToggle
          billing={billing}
          onBillingChange={setBilling}
          savingsPercent={avgSavings}
        />

        {/* View mode toggle */}
        <div className="flex items-center gap-1 rounded-lg border p-1">
          <Button
            variant={viewMode === "cards" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("cards")}
            className="gap-2"
          >
            <LayoutGrid className="h-4 w-4" />
            <span className="hidden sm:inline">Cards</span>
          </Button>
          <Button
            variant={viewMode === "table" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("table")}
            className="gap-2"
          >
            <Table2 className="h-4 w-4" />
            <span className="hidden sm:inline">Compare</span>
          </Button>
        </div>
      </div>

      {/* Pricing display */}
      {viewMode === "cards" ? (
        <SubscriptionPlanCardContainer
          itemCount={activePlans.length}
          className={cn(
            activePlans.length === 4 && "lg:grid-cols-4",
            activePlans.length > 4 && "lg:grid-cols-3 xl:grid-cols-4"
          )}
        >
          {activePlans.map((plan) => (
            <PlanCardEnhanced
              key={plan.id}
              plan={plan}
              billing={billing}
              isCurrent={plan.id === currentPlanId}
              disabled={isPending}
              includesPlanName={includesPlanNameMap.get(plan.id)}
              currentPlanSortOrder={currentPlanSortOrder}
              hasSubscription={hasSubscription}
              onChoose={() => handleChoosePlan(plan.id)}
            />
          ))}
        </SubscriptionPlanCardContainer>
      ) : (
        <PricingComparisonTable
          plans={activePlans}
          billing={billing}
          currentPlanId={currentPlanId}
          onChoosePlan={handleChoosePlan}
        />
      )}

      {/* Contact CTA */}
      {showContactCTA && <ContactCTA />}

      {/* FAQ Section */}
      {showFAQ && (
        <div className="mx-auto max-w-3xl">
          <PricingFAQ />
        </div>
      )}
    </div>
  )
}
