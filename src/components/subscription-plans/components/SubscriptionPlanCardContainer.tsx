import * as React from "react"
import { cn } from "@/lib/utils"

export function SubscriptionPlanCardContainer({
  className,
  children,
  itemCount,
}: {
  className?: string
  children: React.ReactNode
  itemCount?: number
}) {
  return (
    <div
      className={cn(
        "grid gap-6",
        // Default responsive columns
        itemCount === 1 && "grid-cols-1 max-w-md mx-auto",
        itemCount === 2 && "grid-cols-1 sm:grid-cols-2 max-w-3xl mx-auto",
        (itemCount === undefined || itemCount >= 3) && "sm:grid-cols-2 lg:grid-cols-3",
        className
      )}
    >
      {children}
    </div>
  )
}
