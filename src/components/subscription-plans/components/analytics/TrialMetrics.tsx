import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Clock, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface TrialMetricsProps {
  activeTrials: number
  trialsEndingSoon: number
  className?: string
}

export function TrialMetrics({
  activeTrials,
  trialsEndingSoon,
  className,
}: TrialMetricsProps) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Trial Status</CardTitle>
        <CardDescription>Active trials and upcoming expirations</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-lg border p-4">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span className="text-xs font-medium">Active Trials</span>
            </div>
            <p className="mt-2 text-2xl font-bold">{activeTrials}</p>
          </div>

          <div
            className={cn(
              "rounded-lg border p-4",
              trialsEndingSoon > 0 && "border-amber-500/50 bg-amber-500/5"
            )}
          >
            <div className="flex items-center gap-2 text-muted-foreground">
              <AlertCircle
                className={cn(
                  "h-4 w-4",
                  trialsEndingSoon > 0 && "text-amber-500"
                )}
              />
              <span className="text-xs font-medium">Ending Soon</span>
            </div>
            <p
              className={cn(
                "mt-2 text-2xl font-bold",
                trialsEndingSoon > 0 && "text-amber-600"
              )}
            >
              {trialsEndingSoon}
            </p>
            <p className="text-xs text-muted-foreground">next 7 days</p>
          </div>
        </div>

        {trialsEndingSoon > 0 && (
          <p className="text-sm text-amber-600">
            {trialsEndingSoon} trial{trialsEndingSoon !== 1 ? "s" : ""} ending in the next 7 days.
            Consider sending a reminder email.
          </p>
        )}
      </CardContent>
    </Card>
  )
}
