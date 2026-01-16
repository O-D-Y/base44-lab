import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { PlanAnalytics } from "../../types/types"
import { cn } from "@/lib/utils"

interface PlanDistributionChartProps {
  plans: PlanAnalytics[]
  className?: string
}

const planColors = [
  "bg-violet-500",
  "bg-amber-500",
  "bg-sky-500",
  "bg-emerald-500",
  "bg-rose-500",
  "bg-indigo-500",
]

export function PlanDistributionChart({ plans, className }: PlanDistributionChartProps) {
  const totalMembers = plans.reduce((sum, p) => sum + p.memberCount, 0)

  if (totalMembers === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Plan Distribution</CardTitle>
          <CardDescription>Members per pricing plan</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No members yet</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Plan Distribution</CardTitle>
        <CardDescription>Members per pricing plan</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Bar visualization */}
        <div className="flex h-4 w-full overflow-hidden rounded-full bg-muted">
          {plans.map((plan, idx) => {
            const percentage = (plan.memberCount / totalMembers) * 100
            if (percentage === 0) return null
            return (
              <div
                key={plan.planId}
                className={cn(planColors[idx % planColors.length], "transition-all")}
                style={{ width: `${percentage}%` }}
                title={`${plan.planName}: ${plan.memberCount} (${percentage.toFixed(1)}%)`}
              />
            )
          })}
        </div>

        {/* Legend */}
        <div className="space-y-2">
          {plans.map((plan, idx) => {
            const percentage = totalMembers > 0 ? (plan.memberCount / totalMembers) * 100 : 0
            return (
              <div key={plan.planId} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      "h-3 w-3 rounded-full",
                      planColors[idx % planColors.length]
                    )}
                  />
                  <span>{plan.planName}</span>
                </div>
                <div className="flex items-center gap-3 text-muted-foreground">
                  <span>{plan.memberCount} members</span>
                  <span className="w-12 text-right">{percentage.toFixed(1)}%</span>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
