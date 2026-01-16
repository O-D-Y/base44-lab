import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { SubscriptionStatus } from "../../types/types"
import { cn } from "@/lib/utils"

interface StatusBreakdownProps {
  breakdown: Record<SubscriptionStatus, number>
  className?: string
}

const statusConfig: Record<
  SubscriptionStatus,
  { label: string; color: string; bgColor: string }
> = {
  active: {
    label: "Active",
    color: "text-emerald-600",
    bgColor: "bg-emerald-500",
  },
  past_due: {
    label: "Past Due",
    color: "text-amber-600",
    bgColor: "bg-amber-500",
  },
  canceled: {
    label: "Canceled",
    color: "text-red-600",
    bgColor: "bg-red-500",
  },
}

export function StatusBreakdown({ breakdown, className }: StatusBreakdownProps) {
  const total = Object.values(breakdown).reduce((sum, count) => sum + count, 0)
  const statuses: SubscriptionStatus[] = ["active", "past_due", "canceled"]

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Subscription Status</CardTitle>
        <CardDescription>Current member status breakdown</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Donut-style visualization using CSS */}
        <div className="flex items-center justify-center">
          <div className="relative h-32 w-32">
            {/* Background circle */}
            <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36">
              <circle
                cx="18"
                cy="18"
                r="15.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                className="text-muted"
              />
              {/* Segments */}
              {(() => {
                let offset = 0
                return statuses.map((status) => {
                  const count = breakdown[status]
                  const percentage = total > 0 ? (count / total) * 100 : 0
                  const circumference = 2 * Math.PI * 15.5
                  const strokeDasharray = `${(percentage / 100) * circumference} ${circumference}`
                  const strokeDashoffset = -offset * (circumference / 100)
                  offset += percentage

                  if (percentage === 0) return null

                  return (
                    <circle
                      key={status}
                      cx="18"
                      cy="18"
                      r="15.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeDasharray={strokeDasharray}
                      strokeDashoffset={strokeDashoffset}
                      className={cn(
                        status === "active" && "text-emerald-500",
                        status === "past_due" && "text-amber-500",
                        status === "canceled" && "text-red-500"
                      )}
                    />
                  )
                })
              })()}
            </svg>
            {/* Center text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold">{total}</span>
              <span className="text-xs text-muted-foreground">total</span>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="space-y-2">
          {statuses.map((status) => {
            const config = statusConfig[status]
            const count = breakdown[status]
            const percentage = total > 0 ? (count / total) * 100 : 0

            return (
              <div key={status} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className={cn("h-3 w-3 rounded-full", config.bgColor)} />
                  <span className={config.color}>{config.label}</span>
                </div>
                <div className="flex items-center gap-3 text-muted-foreground">
                  <span>{count}</span>
                  <span className="w-12 text-right">{percentage.toFixed(0)}%</span>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
