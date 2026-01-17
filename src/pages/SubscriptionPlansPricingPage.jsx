import { SubscriptionPricingClient } from "@/components/subscription-plans";
import { listPlans, choosePlanForUser, getDemoSession } from "@/components/subscription-plans";
import { useState, useEffect } from "react";
import { getStorageAdapter } from "@/components/subscription-plans";

export default function SubscriptionPlansPricingPage() {
  const [plans, setPlans] = useState([]);
  const [session, setSession] = useState({ userId: "demo_user", isAdmin: false });

  useEffect(() => {
    const adapter = getStorageAdapter();
    const allPlans = adapter.listPlans();
    setPlans(allPlans);

    const demoSession = getDemoSession();
    setSession(demoSession);
  }, []);

  const handleChoosePlan = async (planId, billing) => {
    const adapter = getStorageAdapter();
    adapter.choosePlanForUser(session.userId, planId, billing);
    // Refresh would happen here in a real app
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <SubscriptionPricingClient
        plans={plans}
        currentPlanId={null}
        onChoosePlan={handleChoosePlan}
      />
    </div>
  );
}
