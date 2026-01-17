import { AdminSubscriptionClient } from "@/components/subscription-plans/tooling";
import { listPlans, getDemoSession } from "@/components/subscription-plans";
import { useState, useEffect } from "react";
import { getStorageAdapter } from "@/components/subscription-plans";

export default function SubscriptionPlansAdminPage() {
  const [plans, setPlans] = useState([]);
  const [session, setSession] = useState({ userId: "demo_user", isAdmin: true });

  useEffect(() => {
    const adapter = getStorageAdapter();
    const allPlans = adapter.listPlans({ includeArchived: true });
    setPlans(allPlans);

    const demoSession = getDemoSession();
    setSession({ ...demoSession, isAdmin: true });
  }, []);

  const refreshPlans = () => {
    const adapter = getStorageAdapter();
    const allPlans = adapter.listPlans({ includeArchived: true });
    setPlans(allPlans);
  };

  return (
    <div className="container mx-auto max-w-7xl p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Subscription Admin</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage plans, users, and analytics
        </p>
      </div>

      <AdminSubscriptionClient
        sessionUserId={session.userId}
        sessionIsAdmin={session.isAdmin}
        initialPlans={plans}
        onRefresh={refreshPlans}
      />
    </div>
  );
}
