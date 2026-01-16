"use client";

import * as React from "react";
import type { StretchGoal } from "../types/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

function uid() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `g_${Math.random().toString(16).slice(2)}_${Date.now()}`;
}

function toNumber(v: string) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

type MetricOption = { id: string; label: string; unitLabel?: string };

type Draft = Omit<StretchGoal, "id"> & { id?: string };

// Auto-managed status:
// - We still keep a status value on the record for preference/history,
//   but the UI/runtime layer should derive final status.
function validate(d: Draft, isLinked: boolean) {
  const errors: Record<string, string> = {};

  if (!d.title || d.title.trim().length === 0) errors.title = "Title is required.";
  if (!Number.isFinite(d.targetValue) || d.targetValue <= 0) errors.targetValue = "Target must be greater than 0.";

  // For standalone goals, currentValue is editable and should be validated.
  if (!isLinked) {
    if (!Number.isFinite(d.currentValue) || d.currentValue < 0) {
      errors.currentValue = "Current value can’t be negative.";
    }

    if (Number.isFinite(d.targetValue) && d.targetValue > 0) {
      if (Number.isFinite(d.currentValue) && d.currentValue > d.targetValue) {
        errors.currentValue = "Current value can’t exceed target value.";
      }
    }
  }

  return errors;
}

export function GoalEditorDialog({
  goal,
  nextOrder,
  onSave,
  trigger,
  title,
  description,
  className,
  metrics = [],
}: {
  goal?: StretchGoal | null;
  nextOrder: number;
  onSave: (goal: StretchGoal) => void;
  trigger: React.ReactNode;
  title: string;
  description?: string;
  className?: string;
  metrics?: MetricOption[];
}) {
  const [open, setOpen] = React.useState(false);

  const initial: Draft = React.useMemo(
    () =>
      goal ?? {
        title: "",
        description: "",
        targetValue: 100,
        currentValue: 0,
        unitLabel: "units",
        status: "upcoming",
        startAt: "",
        dueAt: "",
        order: nextOrder,
        linkedMetricId: "",
      },
    [goal, nextOrder]
  );

  const [draft, setDraft] = React.useState<Draft>(initial);

  React.useEffect(() => {
    if (open) setDraft(initial);
  }, [open, initial]);

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  const isLinked = !!draft.linkedMetricId;

  const errors = React.useMemo(() => validate(draft, isLinked), [draft, isLinked]);
  const canSave = Object.keys(errors).length === 0;

  const showErr = (key: string) =>
    errors[key] ? <p className="text-xs text-destructive mt-1">{errors[key]}</p> : null;

  const linkedMetric = React.useMemo(() => {
    if (!draft.linkedMetricId) return null;
    return metrics.find((m) => m.id === draft.linkedMetricId) ?? null;
  }, [draft.linkedMetricId, metrics]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild className={className}>
        {trigger}
      </DialogTrigger>

      <DialogContent className={cn("max-w-xl rounded-2xl")}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2 space-y-2">
            <Label htmlFor="sg-title">Title</Label>
            <Input
              id="sg-title"
              value={draft.title}
              onChange={(e) => update("title", e.target.value)}
              placeholder="e.g., Hit 1,000 newsletter subs"
            />
            {showErr("title")}
          </div>

          <div className="md:col-span-2 space-y-2">
            <Label htmlFor="sg-desc">Description</Label>
            <Textarea
              id="sg-desc"
              value={draft.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="Why it matters, how you'll get there, etc."
              rows={4}
            />
          </div>

          {/* Linked metric */}
          <div className="md:col-span-2 space-y-2">
            <Label>Linked metric (optional)</Label>
            <Select
              value={draft.linkedMetricId ? String(draft.linkedMetricId) : "__none__"}
              onValueChange={(v) => {
                const next = v === "__none__" ? "" : v;

                setDraft((d) => {
                  const nextDraft: Draft = { ...d, linkedMetricId: next };

                  // If linking and unitLabel is empty-ish, adopt the metric's unit label.
                  const m = metrics.find((mm) => mm.id === next);
                  if (next && m?.unitLabel && (!nextDraft.unitLabel || nextDraft.unitLabel.trim().length === 0)) {
                    nextDraft.unitLabel = m.unitLabel;
                  }

                  return nextDraft;
                });
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a metric" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">None (standalone)</SelectItem>
                {metrics.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {isLinked && (
              <p className="text-xs text-muted-foreground">
                This goal is linked to <span className="font-medium">{linkedMetric?.label ?? draft.linkedMetricId}</span>.
                Progress and completion are auto-managed from that metric.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="sg-target">Target value</Label>
            <Input
              id="sg-target"
              type="number"
              inputMode="decimal"
              value={draft.targetValue}
              onChange={(e) => {
                const nextTarget = toNumber(e.target.value);
                update("targetValue", nextTarget);

                // For standalone goals, keep current <= target as you type (nice UX).
                if (!isLinked) {
                  setDraft((d) => ({
                    ...d,
                    targetValue: nextTarget,
                    currentValue: Math.min(d.currentValue ?? 0, nextTarget || 0),
                  }));
                }
              }}
            />
            {showErr("targetValue")}
          </div>

          <div className="space-y-2">
            <Label htmlFor="sg-current">Current value</Label>
            <Input
              id="sg-current"
              type="number"
              inputMode="decimal"
              value={draft.currentValue}
              disabled={isLinked}
              onChange={(e) => update("currentValue", toNumber(e.target.value))}
            />
            {isLinked ? (
              <p className="text-xs text-muted-foreground">
                Current value is pulled from the linked metric and can’t be edited here.
              </p>
            ) : (
              showErr("currentValue")
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="sg-unit">Unit label</Label>
            <Input
              id="sg-unit"
              value={draft.unitLabel}
              onChange={(e) => update("unitLabel", e.target.value)}
              placeholder="subs, users, MRR, ship, etc"
            />
          </div>

          {/* Status removed: auto-managed */}

          <div className="space-y-2">
            <Label htmlFor="sg-start">Start date</Label>
            <Input
              id="sg-start"
              type="date"
              value={(draft.startAt as any) ?? ""}
              onChange={(e) => update("startAt", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="sg-due">Due date</Label>
            <Input
              id="sg-due"
              type="date"
              value={(draft.dueAt as any) ?? ""}
              onChange={(e) => update("dueAt", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="sg-order">Order</Label>
            <Input
              id="sg-order"
              type="number"
              value={draft.order}
              onChange={(e) => update("order", toNumber(e.target.value))}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>

          <Button
            disabled={!canSave}
            onClick={() => {
              const id = goal?.id ?? uid();

              onSave({
                id,
                title: draft.title.trim(),
                description: draft.description.trim(),
                targetValue: Number(draft.targetValue) || 0,

                // Standalone uses stored currentValue; linked goal's "effective" current comes from the metric.
                currentValue: Number(draft.currentValue) || 0,

                unitLabel: draft.unitLabel.trim(),

                // Stored status becomes advisory only; derive layer will normalize.
                status: goal?.status ?? "upcoming",

                startAt: draft.startAt || undefined,
                dueAt: draft.dueAt || undefined,
                order: Number(draft.order) || nextOrder,

                linkedMetricId: draft.linkedMetricId ? String(draft.linkedMetricId) : undefined,
              });

              setOpen(false);
            }}
          >
            Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
