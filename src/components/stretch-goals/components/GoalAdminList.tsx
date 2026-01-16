"use client";

import * as React from "react";
import type { StretchGoal } from "../types/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { GoalEditorDialog } from "./GoalEditorDialog";
import { GripVertical } from "lucide-react";

type MetricOption = { id: string; label: string; unitLabel?: string };

export function GoalAdminList({
  linkedGoals,
  standaloneGoals,
  metrics = [],
  isAdmin,
  onUpsert,
  onDelete,
  onSetActive,
  onReorderStandalone,
  onResetSample,
  className,
}: {
  linkedGoals: StretchGoal[];
  standaloneGoals: StretchGoal[];
  metrics?: MetricOption[];
  isAdmin: boolean;
  onUpsert: (goal: StretchGoal) => void;
  onDelete: (id: string) => void;
  onSetActive: (id: string) => void;
  onReorderStandalone: (orderedIds: string[]) => void;
  onResetSample: () => void;
  className?: string;
}) {
  const [query, setQuery] = React.useState("");

  const allGoals = [...linkedGoals, ...standaloneGoals];
  const nextOrder = allGoals.length ? Math.max(...allGoals.map((g) => g.order)) + 1 : 1;

  // Filter both sections by search query
  const filteredLinked = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return linkedGoals;
    return linkedGoals.filter((g) => (g.title + " " + g.description).toLowerCase().includes(q));
  }, [linkedGoals, query]);

  const filteredStandalone = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return standaloneGoals;
    return standaloneGoals.filter((g) => (g.title + " " + g.description).toLowerCase().includes(q));
  }, [standaloneGoals, query]);

  // Move standalone goals up/down
  function moveStandalone(id: string, dir: -1 | 1) {
    const idx = standaloneGoals.findIndex((g) => g.id === id);
    if (idx === -1) return;
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= standaloneGoals.length) return;
    const ids = standaloneGoals.map((g) => g.id);
    const [removed] = ids.splice(idx, 1);
    ids.splice(nextIdx, 0, removed);
    onReorderStandalone(ids);
  }

  // ---- Drag & drop reorder (HTML5) for standalone only ----
  const dragEnabled = isAdmin && query.trim().length === 0;
  const dragIdRef = React.useRef<string | null>(null);
  const [overId, setOverId] = React.useState<string | null>(null);

  function onDragStart(id: string, e: React.DragEvent) {
    if (!dragEnabled) return;
    dragIdRef.current = id;
    e.dataTransfer.effectAllowed = "move";
    try {
      e.dataTransfer.setData("text/plain", id);
    } catch {
      // ignore
    }
  }

  function onDragOverItem(id: string, e: React.DragEvent) {
    if (!dragEnabled) return;
    e.preventDefault();
    if (dragIdRef.current && dragIdRef.current !== id) setOverId(id);
  }

  function onDropItem(id: string, e: React.DragEvent) {
    if (!dragEnabled) return;
    e.preventDefault();

    const dragged =
      dragIdRef.current ||
      (() => {
        try {
          return e.dataTransfer.getData("text/plain") || null;
        } catch {
          return null;
        }
      })();

    dragIdRef.current = null;
    setOverId(null);

    if (!dragged || dragged === id) return;

    const ids = standaloneGoals.map((g) => g.id);
    const from = ids.indexOf(dragged);
    const to = ids.indexOf(id);
    if (from === -1 || to === -1) return;

    ids.splice(from, 1);
    ids.splice(to, 0, dragged);
    onReorderStandalone(ids);
  }

  function onDragEnd() {
    dragIdRef.current = null;
    setOverId(null);
  }

  function metricLabel(id?: string) {
    if (!id) return null;
    return metrics.find((m) => m.id === id)?.label ?? id;
  }

  // Shared goal row renderer
  function renderGoalRow(g: StretchGoal, options: { showDragHandle: boolean; showReorderButtons: boolean }) {
    const isOver = overId === g.id && dragIdRef.current && dragIdRef.current !== g.id;
    const linked = !!g.linkedMetricId;
    const linkedName = linked ? metricLabel(g.linkedMetricId) : null;

    return (
      <li
        key={g.id}
        className={cn(
          "rounded-2xl border bg-background",
          "p-4",
          "md:grid md:grid-cols-[1fr_auto] md:items-center md:gap-4",
          isOver && "ring-2 ring-primary/30"
        )}
        onDragOver={options.showDragHandle ? (e) => onDragOverItem(g.id, e) : undefined}
        onDrop={options.showDragHandle ? (e) => onDropItem(g.id, e) : undefined}
      >
        {/* Left: content */}
        <div className="min-w-0">
          <div className="flex items-start gap-3">
            {/* Drag handle (standalone only) */}
            {options.showDragHandle && (
              <div className="pt-0.5">
                <button
                  type="button"
                  className={cn(
                    "h-9 w-9 rounded-xl border bg-background/80",
                    "grid place-items-center text-muted-foreground",
                    dragEnabled
                      ? "cursor-grab active:cursor-grabbing hover:text-foreground"
                      : "cursor-not-allowed opacity-50"
                  )}
                  draggable={dragEnabled}
                  onDragStart={(e) => onDragStart(g.id, e)}
                  onDragEnd={onDragEnd}
                  aria-label="Drag to reorder"
                  title={dragEnabled ? "Drag to reorder" : "Clear search to enable drag reorder"}
                >
                  <GripVertical className="h-4 w-4" />
                </button>
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold truncate">{g.title?.trim() || "Untitled goal"}</p>

                <span className="text-xs text-muted-foreground capitalize">{g.status}</span>
                <span className="text-xs text-muted-foreground">•</span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {g.currentValue}/{g.targetValue} {g.unitLabel}
                </span>

                {linked && (
                  <>
                    <span className="text-xs text-muted-foreground">•</span>
                    <span className="text-xs text-muted-foreground">
                      Linked: <span className="font-medium text-foreground/90">{linkedName}</span>
                    </span>
                  </>
                )}
              </div>

              <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                {g.description?.trim() || "—"}
              </p>
            </div>
          </div>
        </div>

        {/* Right: actions */}
        <div className="mt-3 md:mt-0 flex flex-wrap md:flex-nowrap items-center gap-2 justify-start md:justify-end">
          <Button
            size="sm"
            variant={g.status === "active" ? "default" : "outline"}
            onClick={() => onSetActive(g.id)}
            disabled={!isAdmin || g.status === "completed"}
            title={g.status === "completed" ? "Completed goals can't be set active" : undefined}
          >
            Set active
          </Button>

          <GoalEditorDialog
            goal={g}
            nextOrder={nextOrder}
            onSave={onUpsert}
            title="Edit goal"
            trigger={
              <Button size="sm" variant="outline" disabled={!isAdmin}>
                Edit
              </Button>
            }
            metrics={metrics}
          />

          {options.showReorderButtons && (
            <>
              <Button size="sm" variant="outline" onClick={() => moveStandalone(g.id, -1)} disabled={!isAdmin}>
                Up
              </Button>
              <Button size="sm" variant="outline" onClick={() => moveStandalone(g.id, 1)} disabled={!isAdmin}>
                Down
              </Button>
            </>
          )}

          <Button size="sm" variant="destructive" onClick={() => onDelete(g.id)} disabled={!isAdmin}>
            Delete
          </Button>
        </div>
      </li>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Header Card */}
      <Card className="rounded-2xl shadow-sm">
        <CardHeader className="gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle>Goals</CardTitle>

            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" onClick={onResetSample} disabled={!isAdmin}>
                Reset sample
              </Button>

              <GoalEditorDialog
                nextOrder={nextOrder}
                onSave={onUpsert}
                title="New goal"
                description="Create a new stretch goal."
                trigger={<Button disabled={!isAdmin}>New goal</Button>}
                metrics={metrics}
              />
            </div>
          </div>

          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search all goals..." />

          <p className="text-xs text-muted-foreground">
            Status is auto-managed: linked goals complete when their metric meets the target; one non-completed goal is active.
          </p>
        </CardHeader>
      </Card>

      {/* Linked Goals Card */}
      {linkedGoals.length > 0 && (
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Linked Goals</CardTitle>
                <p className="text-sm text-muted-foreground">Auto-sorted by target value (lowest first)</p>
              </div>
              <span className="rounded-full border px-2 py-1 text-xs text-muted-foreground">
                {linkedGoals.length} {linkedGoals.length === 1 ? "goal" : "goals"}
              </span>
            </div>
          </CardHeader>
          <CardContent>
            {filteredLinked.length === 0 ? (
              <p className="text-sm text-muted-foreground">No matching linked goals.</p>
            ) : (
              <ul className="space-y-3">
                {filteredLinked.map((g) => renderGoalRow(g, { showDragHandle: false, showReorderButtons: false }))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}

      {/* Standalone Goals Card */}
      {standaloneGoals.length > 0 && (
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Standalone Goals</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {isAdmin && dragEnabled
                    ? "Drag the handle to reorder"
                    : isAdmin && !dragEnabled
                      ? "Clear search to enable drag reorder"
                      : "Manually ordered"}
                </p>
              </div>
              <span className="rounded-full border px-2 py-1 text-xs text-muted-foreground">
                {standaloneGoals.length} {standaloneGoals.length === 1 ? "goal" : "goals"}
              </span>
            </div>
          </CardHeader>
          <CardContent>
            {filteredStandalone.length === 0 ? (
              <p className="text-sm text-muted-foreground">No matching standalone goals.</p>
            ) : (
              <ul className="space-y-3">
                {filteredStandalone.map((g) => renderGoalRow(g, { showDragHandle: true, showReorderButtons: true }))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}

      {/* Empty state */}
      {linkedGoals.length === 0 && standaloneGoals.length === 0 && (
        <Card className="rounded-2xl shadow-sm">
          <CardContent className="py-8">
            <p className="text-sm text-muted-foreground text-center">No goals yet. Create one to get started.</p>
          </CardContent>
        </Card>
      )}

      {!isAdmin && (
        <p className="text-xs text-muted-foreground">
          You are in read-only mode. Toggle admin at the top of this page to edit.
        </p>
      )}
    </div>
  );
}
