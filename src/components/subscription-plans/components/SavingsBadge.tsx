import { cn } from "@/lib/utils"

interface SavingsBadgeProps {
  amount: number
  className?: string
}

export function SavingsBadge({ amount, className }: SavingsBadgeProps) {
  if (amount <= 0) return null

  const formatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400",
        className
      )}
    >
      Save {formatter.format(amount)}/year
    </span>
  )
}
