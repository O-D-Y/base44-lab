import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/lib/utils";
import { useStretchGoals } from "@/components/stretch-goals/useStretchGoals";
import { GoalAdminList } from "@/components/stretch-goals/GoalAdminList";
import { Button } from "@/components/ui/button";
import { useStretchGoalsRole } from "@/lib/stretchGoalsRole";

export default function StretchGoalsLabPage() {
  const { linkedGoals, standaloneGoals, metrics, actions } = useStretchGoals();
  const { isAdmin } = useStretchGoalsRole();

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <header className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Stretch Goals Editor</h1>
            <p className="text-sm text-muted-foreground">
              Admin-only tools: create, edit, delete, reorder, and set exactly one active goal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button asChild variant="outline">
              <Link to={createPageUrl("StretchGoals")}>Back to Stretch Goals</Link>
            </Button>
          </div>
        </header>

        {!isAdmin && (
          <div className="mb-4 rounded-xl border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
            Admin mode is currently off. Enable it on the Stretch Goals page to unlock editing.
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-12">
            <GoalAdminList
              linkedGoals={linkedGoals}
              standaloneGoals={standaloneGoals}
              metrics={metrics}
              isAdmin={isAdmin}
              onUpsert={isAdmin ? actions.upsertGoal : () => {}}
              onDelete={isAdmin ? actions.deleteGoal : () => {}}
              onSetActive={isAdmin ? actions.setActiveGoal : () => {}}
              onReorderStandalone={isAdmin ? actions.reorder : () => {}}
              onResetSample={isAdmin ? actions.resetToSample : () => {}}
            />
          </div>
        </div>
      </div>
    </div>
  );
}