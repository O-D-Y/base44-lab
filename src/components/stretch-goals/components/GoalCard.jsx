import * as React from "react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

function statusPill(status) {
  switch (status) {
    case "active":
      return "bg-primary/10 text-primary border-primary/20";
    case "completed":
      return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20";
    default:
      return "bg-muted text-foreground/80 border-border";
  }
}

/**
 * Multi-line clamp that reliably shows an ellipsis.
 */
function clampStyle(lines) {
  return {
    display: "-webkit-box",
    WebkitBoxOrient: "vertical",
    WebkitLineClamp: lines,
    overflow: "hidden",
    textOverflow: "ellipsis",
  };
}

/**
 * GoalCard - Display component for a stretch goal card
 * @param {Object} props
 * @param {import("../types/types").StretchGoal} props.goal - The goal to display
 * @param {boolean} [props.selected] - Whether this card is selected
 * @param {() => void} [props.onClick] - Click handler
 * @param {string} [props.className] - Additional CSS classes
 */
export function GoalCard({ goal, selected, onClick, className, ...props }) {
  const pct =
    goal.targetValue > 0
      ? Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100))
      : 0;

  const title = goal.title?.trim() || "Untitled goal";
  const desc = goal.description?.trim() || "No description yet.";
  const unit = goal.unitLabel?.trim();

  return (
    <button
      type="button"
      onClick={onClick}
      {...props}
      className={cn("text-left", className)}
    >
      <Card
        className={cn(
          "h-[168px] w-[320px] shrink-0",
          "rounded-2xl border bg-background/80 shadow-sm hover:shadow-md transition-shadow",
          selected && "ring-2 ring-inset ring-primary/60",
          "p-4 flex flex-col"
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="font-semibold leading-5" style={clampStyle(1)}>
              {title}
            </div>

            <div className="mt-1 text-xs text-muted-foreground truncate">
              {unit ? `Unit: ${unit}` : "Unit: —"}
            </div>
          </div>

          <span
            className={cn(
              "text-xs px-2 py-1 rounded-full border whitespace-nowrap",
              statusPill(goal.status)
            )}
          >
            {goal.status}
          </span>
        </div>

        <div className="mt-3 text-sm text-muted-foreground leading-6">
          <div
            style={{
              ...clampStyle(2),
              minHeight: "3rem",
            }}
          >
            {desc}
          </div>
        </div>

        <div className="mt-auto pt-3 flex items-center justify-between text-xs text-muted-foreground">
          <span className="truncate">
            {goal.currentValue}/{goal.targetValue} {unit || ""}
          </span>
          <span className="tabular-nums">{pct}%</span>
        </div>
      </Card>
    </button>
  );
}
