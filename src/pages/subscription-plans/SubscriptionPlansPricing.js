import * as React from "react";
import { SubscriptionPricingClient } from "@/components/subscription-plans/SubscriptionPricingClient";

const samplePlans = [
  {
    id: "starter",
    name: "Starter",
    description: "For getting started.",
    tagline: "Great for personal use",
    priceMonthly: 12,
    priceYearly: 120,
    trialDays: 7,
    isPopular: false,
    badgeType: null,
    includesPlanId: null,
    status: "active",
    sortOrder: 1,
    features: ["Feature A", "Feature B"],
  },
  {
    id: "pro",
    name: "Pro",
    description: "For serious creators.",
    tagline: "Most popular",
    priceMonthly: 29,
    priceYearly: 290,
    trialDays: 14,
    isPopular: true,
    badgeType: "popular",
    includesPlanId: "starter",
    status: "active",
    sortOrder: 2,
    features: ["Everything in Starter", "Feature C", "Feature D"],
  },
  {
    id: "business",
    name: "Business",
    description: "For teams and businesses.",
    tagline: "Scale up",
    priceMonthly: 59,
    priceYearly: 590,
    trialDays: 14,
    isPopular: false,
    badgeType: "best_value",
    includesPlanId: "pro",
    status: "active",
    sortOrder: 3,
    features: ["Everything in Pro", "Team seats", "Priority support"],
  },
];

export default function SubscriptionPlansPricing() {
  const plans = samplePlans;

  const [currentPlanId, setCurrentPlanId] = React.useState(
    () => window.localStorage.getItem("demo_plan_id") || plans[0]?.id || ""
  );

  return (
    <SubscriptionPricingClient
      plans={plans}
      currentPlanId={currentPlanId}
      onChoosePlan={(planId, billing) => {
        setCurrentPlanId(planId);
        window.localStorage.setItem("demo_plan_id", planId);
        window.localStorage.setItem("demo_billing", billing);
      }}
    />
  );
}
