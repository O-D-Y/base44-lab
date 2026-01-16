import { Users, CreditCard, TrendingUp, UserCheck } from "lucide-react"
import type { SubscriptionAnalytics } from "../../types/types"
import { MetricCard } from "./MetricCard"
import { PlanDistributionChart } from "./PlanDistributionChart"
import { RevenueEstimate } from "./RevenueEstimate"
import { StatusBreakdown } from "./StatusBreakdown"
import { TrialMetrics } from "./TrialMetrics"

interface AnalyticsDashboardProps {
  analytics: SubscriptionAnalytics
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function AnalyticsDashboard({ analytics }: AnalyticsDashboardProps) {
  const { totalMembers, planBreakdown, statusBreakdown, revenueEstimate, trialMetrics } =
    analytics

  // Calculate some derived metrics
  const activeMembers = statusBreakdown.active
  const totalMonthlySubscribers = planBreakdown.reduce(
    (sum, p) => sum + p.monthlySubscribers,
    0
  )
  const totalYearlySubscribers = planBreakdown.reduce(
    (sum, p) => sum + p.yearlySubscribers,
    0
  )

  return (
    <div className="space-y-6">
      {/* Quick stats row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Total Members"
          value={totalMembers}
          icon={Users}
          description="All registered members"
        />
        <MetricCard
          label="Active Members"
          value={activeMembers}
          icon={UserCheck}
          description={`${((activeMembers / totalMembers) * 100 || 0).toFixed(0)}% of total`}
        />
        <MetricCard
          label="Monthly MRR"
          value={formatCurrency(revenueEstimate.monthly)}
          icon={CreditCard}
          description={`${totalMonthlySubscribers} monthly subscribers`}
        />
        <MetricCard
          label="Est. ARR"
          value={formatCurrency(revenueEstimate.total)}
          icon={TrendingUp}
          description="Annualized recurring revenue"
        />
      </div>

      {/* Charts row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <PlanDistributionChart plans={planBreakdown} />
        <StatusBreakdown breakdown={statusBreakdown} />
      </div>

      {/* Revenue and trials row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <RevenueEstimate
          monthly={revenueEstimate.monthly}
          yearly={revenueEstimate.yearly}
          total={revenueEstimate.total}
        />
        <TrialMetrics
          activeTrials={trialMetrics.activeTrials}
          trialsEndingSoon={trialMetrics.trialsEndingSoon}
        />
      </div>

      {/* Detailed plan breakdown table */}
      <div className="rounded-lg border">
        <div className="border-b px-4 py-3">
          <h3 className="font-semibold">Plan Breakdown</h3>
          <p className="text-sm text-muted-foreground">
            Detailed metrics for each pricing plan
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Plan</th>
                <th className="px-4 py-3 text-right font-medium">Members</th>
                <th className="px-4 py-3 text-right font-medium">Active</th>
                <th className="px-4 py-3 text-right font-medium">Past Due</th>
                <th className="px-4 py-3 text-right font-medium">Monthly</th>
                <th className="px-4 py-3 text-right font-medium">Yearly</th>
                <th className="px-4 py-3 text-right font-medium">MRR</th>
              </tr>
            </thead>
            <tbody>
              {planBreakdown.map((plan) => (
                <tr key={plan.planId} className="border-t">
                  <td className="px-4 py-3 font-medium">{plan.planName}</td>
                  <td className="px-4 py-3 text-right">{plan.memberCount}</td>
                  <td className="px-4 py-3 text-right text-emerald-600">
                    {plan.activeCount}
                  </td>
                  <td className="px-4 py-3 text-right text-amber-600">
                    {plan.pastDueCount}
                  </td>
                  <td className="px-4 py-3 text-right">{plan.monthlySubscribers}</td>
                  <td className="px-4 py-3 text-right">{plan.yearlySubscribers}</td>
                  <td className="px-4 py-3 text-right font-medium">
                    {formatCurrency(plan.monthlyRevenue + plan.yearlyRevenue / 12)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-muted/30">
              <tr className="border-t-2">
                <td className="px-4 py-3 font-semibold">Total</td>
                <td className="px-4 py-3 text-right font-semibold">{totalMembers}</td>
                <td className="px-4 py-3 text-right font-semibold text-emerald-600">
                  {activeMembers}
                </td>
                <td className="px-4 py-3 text-right font-semibold text-amber-600">
                  {statusBreakdown.past_due}
                </td>
                <td className="px-4 py-3 text-right font-semibold">
                  {totalMonthlySubscribers}
                </td>
                <td className="px-4 py-3 text-right font-semibold">
                  {totalYearlySubscribers}
                </td>
                <td className="px-4 py-3 text-right font-semibold">
                  {formatCurrency(revenueEstimate.monthly + revenueEstimate.yearly / 12)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  )
}
