import { SubscriptionAccountClient } from "@/components/subscription-plans";
import { listPlans, getOrCreateProfile, getDemoSession } from "@/components/subscription-plans";
import { useState, useEffect } from "react";
import { getStorageAdapter } from "@/components/subscription-plans";

export default function SubscriptionPlansAccountPage() {
  const [plans, setPlans] = useState([]);
  const [profile, setProfile] = useState(null);
  const [session, setSession] = useState({ userId: "demo_user", isAdmin: false });

  useEffect(() => {
    const adapter = getStorageAdapter();
    const allPlans = adapter.listPlans();
    setPlans(allPlans);

    const demoSession = getDemoSession();
    setSession(demoSession);

    const userProfile = adapter.getOrCreateProfile(demoSession.userId);
    setProfile(userProfile);
  }, []);

  const handleCancelSubscription = async () => {
    const adapter = getStorageAdapter();
    adapter.updateOwnProfile(session.userId, {
      subscriptionStatus: "cancelled",
    });
    const updated = adapter.getOrCreateProfile(session.userId);
    setProfile(updated);
  };

  return (
    <div className="container mx-auto max-w-4xl p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">My Account</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your subscription and billing
        </p>
      </div>

      {profile && (
        <SubscriptionAccountClient
          profile={profile}
          plans={plans}
          onCancelSubscription={handleCancelSubscription}
        />
      )}
    </div>
  );
}
