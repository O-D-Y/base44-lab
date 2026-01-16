import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface RevenueEstimateProps {
  monthly: number
  yearly: number
  total: number
  className?: string
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function RevenueEstimate({
  monthly,
  yearly,
  total,
  className,
}: RevenueEstimateProps) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Revenue Estimate</CardTitle>
        <CardDescription>Based on current active subscriptions</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Main ARR display */}
        <div className="rounded-lg bg-primary/5 p-4 text-center">
          <p className="text-sm font-medium text-muted-foreground">
            Annual Recurring Revenue (ARR)
          </p>
          <p className="mt-1 text-3xl font-bold text-primary">
            {formatCurrency(total)}
          </p>
        </div>

        {/* MRR breakdown */}
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-lg border p-3">
            <p className="text-xs font-medium text-muted-foreground">Monthly MRR</p>
            <p className="mt-1 text-lg font-semibold">{formatCurrency(monthly)}</p>
            <p className="text-xs text-muted-foreground">per month</p>
          </div>
          <div className="rounded-lg border p-3">
            <p className="text-xs font-medium text-muted-foreground">Yearly Revenue</p>
            <p className="mt-1 text-lg font-semibold">{formatCurrency(yearly)}</p>
            <p className="text-xs text-muted-foreground">annual subs</p>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          * Estimates based on active non-trial subscriptions. Actual revenue may vary.
        </p>
      </CardContent>
    </Card>
  )
}
