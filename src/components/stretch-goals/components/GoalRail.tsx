"use client";

import * as React from "react";
import type { StretchGoal } from "../types/types";
import { cn } from "@/lib/utils";
import { GoalCard } from "./GoalCard";

export function GoalRail({
  goals,
  selectedId,
  onSelect,
  className,
}: {
  goals: StretchGoal[];
  selectedId?: string | null;
  onSelect: (id: string) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex gap-4 overflow-x-auto overflow-y-visible",
        "pt-2 pb-4 pr-2",
        "snap-x snap-mandatory",
        "items-stretch",
        "[scrollbar-width:thin]",
        className
      )}
    >
      {goals.map((g) => (
        <GoalCard
          key={g.id}
          goal={g}
          selected={g.id === selectedId}
          onClick={() => onSelect(g.id)}
          className="snap-start focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded-2xl transition-transform active:scale-[0.99]"
        />
      ))}
    </div>
  );
}
