"use client";

import * as React from "react";
import type { StretchGoal } from "../types/types";
import { cn } from "@/lib/utils";

import { ActiveGoalHero } from "./ActiveGoalHero";
import { GoalRail } from "./GoalRail";
import { GoalCard } from "./GoalCard";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function StretchGoalsContainer({
  linkedGoals,
  standaloneGoals,
  activeGoal,
  className,
  initialSelectedId,
  onSelectedChange,
  previewMode = "modal",
}: {
  linkedGoals: StretchGoal[];
  standaloneGoals: StretchGoal[];
  activeGoal: StretchGoal | null;
  className?: string;
  initialSelectedId?: string | null;
  onSelectedChange?: (id: string | null) => void;
  previewMode?: "inline" | "modal";
}) {
  const allGoals = [...linkedGoals, ...standaloneGoals];

  const [selectedId, setSelectedId] = React.useState<string | null>(
    initialSelectedId ?? activeGoal?.id ?? null
  );
  const [isPreviewOpen, setIsPreviewOpen] = React.useState(false);

  React.useEffect(() => {
    // default selection to active if nothing selected yet
    setSelectedId((cur) => cur ?? activeGoal?.id ?? null);
  }, [activeGoal?.id]);

  React.useEffect(() => {
    onSelectedChange?.(selectedId);
  }, [selectedId, onSelectedChange]);

  const selected = React.useMemo(
    () => allGoals.find((g) => g.id === selectedId) ?? null,
    [allGoals, selectedId]
  );

  const completed = allGoals.filter((g) => g.status === "completed").length;
  const upcoming = allGoals.filter((g) => g.status === "upcoming").length;

  const handleSelect = (id: string) => {
    setSelectedId(id);
    if (previewMode === "modal") setIsPreviewOpen(true);
  };

  return (
    <div className={cn("grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch", className)}>
      <div className={cn(previewMode === "inline" ? "md:col-span-7" : "md:col-span-12")}>
        <ActiveGoalHero goal={activeGoal} />
      </div>

      {/* INLINE PREVIEW (optional) */}
      {previewMode === "inline" && (
        <div className="md:col-span-5">
          <Card className="rounded-2xl shadow-sm h-full">
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Preview</CardTitle>
              <p className="text-sm text-muted-foreground">
                Click a goal in the rail to preview it here.
              </p>
            </CardHeader>
            <CardContent>
              {selected ? (
                <GoalCard goal={selected} />
              ) : (
                <p className="text-sm text-muted-foreground">No goal selected.</p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Stats summary */}
      <div className="md:col-span-12 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span className="rounded-full border px-2 py-1">{allGoals.length} total</span>
        <span className="rounded-full border px-2 py-1">{completed} completed</span>
        <span className="rounded-full border px-2 py-1">{upcoming} upcoming</span>
      </div>

      {/* LINKED GOALS RAIL */}
      {linkedGoals.length > 0 && (
        <div className="md:col-span-12">
          <Card className="rounded-2xl shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base">Linked Goals</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Auto-sorted by target value (lowest first).{" "}
                    {previewMode === "modal"
                      ? "Click a goal to preview."
                      : "Click a goal to preview it."}
                  </p>
                </div>
                <span className="rounded-full border px-2 py-1 text-xs text-muted-foreground">
                  {linkedGoals.length} {linkedGoals.length === 1 ? "goal" : "goals"}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <GoalRail goals={linkedGoals} selectedId={selectedId} onSelect={handleSelect} />
            </CardContent>
          </Card>
        </div>
      )}

      {/* STANDALONE GOALS RAIL */}
      {standaloneGoals.length > 0 && (
        <div className="md:col-span-12">
          <Card className="rounded-2xl shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base">Standalone Goals</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Manually ordered.{" "}
                    {previewMode === "modal"
                      ? "Click a goal to preview."
                      : "Click a goal to preview it."}
                  </p>
                </div>
                <span className="rounded-full border px-2 py-1 text-xs text-muted-foreground">
                  {standaloneGoals.length} {standaloneGoals.length === 1 ? "goal" : "goals"}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <GoalRail goals={standaloneGoals} selectedId={selectedId} onSelect={handleSelect} />
            </CardContent>
          </Card>
        </div>
      )}

      {/* Empty state */}
      {linkedGoals.length === 0 && standaloneGoals.length === 0 && (
        <div className="md:col-span-12">
          <Card className="rounded-2xl shadow-sm">
            <CardContent className="py-8">
              <p className="text-sm text-muted-foreground text-center">No goals yet.</p>
            </CardContent>
          </Card>
        </div>
      )}

      {previewMode === "modal" && (
        <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Goal preview</DialogTitle>
              <DialogDescription>
                Full details below. If content is long, the body will scroll.
              </DialogDescription>
            </DialogHeader>

            {selected ? (
              <div className="rounded-2xl border bg-background shadow-sm">
                <div className="p-5 border-b">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-lg font-semibold leading-6 break-words">
                        {selected.title?.trim() || "Untitled goal"}
                      </div>
                      <div className="mt-1 text-sm text-muted-foreground">
                        Unit: {selected.unitLabel?.trim() || "—"}
                      </div>
                    </div>

                    <span className="text-xs px-2 py-1 rounded-full border whitespace-nowrap capitalize">
                      {selected.status}
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <div className="max-h-[50vh] overflow-y-auto pr-2 text-sm text-muted-foreground leading-6">
                    {selected.description?.trim() || "No description yet."}
                  </div>

                  <div className="mt-5 flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      {selected.currentValue}/{selected.targetValue}{" "}
                      {selected.unitLabel?.trim() || ""}
                    </span>
                    <span className="tabular-nums text-muted-foreground">
                      {selected.targetValue > 0
                        ? `${Math.min(
                            100,
                            Math.round((selected.currentValue / selected.targetValue) * 100)
                          )}%`
                        : "0%"}
                    </span>
                  </div>

                  <div className="mt-2 h-2 w-full rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full bg-primary"
                      style={{
                        width:
                          selected.targetValue > 0
                            ? `${Math.min(
                                100,
                                (selected.currentValue / selected.targetValue) * 100
                              )}%`
                            : "0%",
                      }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No goal selected.</p>
            )}
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
