"use client"

import { cn } from "@/lib/utils"
import type { BillingCycle } from "../types/types"

interface PricingToggleProps {
  billing: BillingCycle
  onBillingChange: (billing: BillingCycle) => void
  savingsPercent?: number
  className?: string
}

export function PricingToggle({
  billing,
  onBillingChange,
  savingsPercent = 17,
  className,
}: PricingToggleProps) {
  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      <div className="inline-flex items-center rounded-full border bg-muted p-1">
        <button
          type="button"
          onClick={() => onBillingChange("monthly")}
          className={cn(
            "rounded-full px-4 py-2 text-sm font-medium transition-all",
            billing === "monthly"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          Monthly
        </button>
        <button
          type="button"
          onClick={() => onBillingChange("yearly")}
          className={cn(
            "relative rounded-full px-4 py-2 text-sm font-medium transition-all",
            billing === "yearly"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          Yearly
          {savingsPercent > 0 && (
            <span className="absolute -right-2 -top-2 rounded-full bg-emerald-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
              -{savingsPercent}%
            </span>
          )}
        </button>
      </div>
      {billing === "yearly" && savingsPercent > 0 && (
        <p className="text-sm text-emerald-600 dark:text-emerald-400">
          Save {savingsPercent}% with annual billing
        </p>
      )}
    </div>
  )
}

/**
 * Calculate savings percentage between monthly and yearly pricing.
 */
export function calculateSavingsPercent(priceMonthly: number, priceYearly: number): number {
  if (priceMonthly <= 0 || priceYearly <= 0) return 0
  const monthlyTotal = priceMonthly * 12
  const savings = ((monthlyTotal - priceYearly) / monthlyTotal) * 100
  return Math.round(savings)
}

/**
 * Format price for display.
 */
export function formatPrice(price: number, options?: { showDecimals?: boolean }): string {
  const formatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: options?.showDecimals ? 2 : 0,
    maximumFractionDigits: options?.showDecimals ? 2 : 0,
  })
  return formatter.format(price)
}
