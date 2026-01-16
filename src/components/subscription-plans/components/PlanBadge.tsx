import { cn } from "@/lib/utils"
import type { PlanBadgeType } from "../types/types"
import { Crown, Star, Building2, Sparkles } from "lucide-react"

interface PlanBadgeProps {
  type: PlanBadgeType
  className?: string
}

const badgeConfig: Record<
  Exclude<PlanBadgeType, null>,
  { label: string; icon: React.ElementType; className: string }
> = {
  popular: {
    label: "Most Popular",
    icon: Crown,
    className: "bg-violet-500/10 text-violet-600 border-violet-500/20 dark:bg-violet-500/20 dark:text-violet-400",
  },
  best_value: {
    label: "Best Value",
    icon: Star,
    className: "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:bg-amber-500/20 dark:text-amber-400",
  },
  enterprise: {
    label: "Enterprise",
    icon: Building2,
    className: "bg-sky-500/10 text-sky-600 border-sky-500/20 dark:bg-sky-500/20 dark:text-sky-400",
  },
  new: {
    label: "New",
    icon: Sparkles,
    className: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-400",
  },
}

export function PlanBadge({ type, className }: PlanBadgeProps) {
  if (!type) return null

  const config = badgeConfig[type]
  if (!config) return null

  const Icon = config.icon

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        config.className,
        className
      )}
    >
      <Icon className="h-3 w-3" />
      {config.label}
    </span>
  )
}

export function getPlanBadgeLabel(type: PlanBadgeType): string | null {
  if (!type) return null
  return badgeConfig[type]?.label ?? null
}
