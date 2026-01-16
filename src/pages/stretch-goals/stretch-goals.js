import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/lib/utils";
import { useStretchGoals } from "@/components/stretch-goals/useStretchGoals";
import { StretchGoalsContainer } from "@/components/stretch-goals/StretchGoalsContainer";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useStretchGoalsRole } from "@/lib/stretchGoalsRole";

export default function StretchGoalsPage() {
  const { linkedGoals, standaloneGoals, activeGoal } = useStretchGoals();
  const { isAdmin, setIsAdmin } = useStretchGoalsRole();

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <header className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
              Stretch Goals
            </h1>
            <p className="text-sm text-muted-foreground">
              For creators building in public — track one active goal, and keep the rail of wins + what's next.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-2xl border px-3 py-2">
              <Switch id="sg-admin" checked={isAdmin} onCheckedChange={setIsAdmin} />
              <Label htmlFor="sg-admin" className="text-sm">
                Admin mode
              </Label>
            </div>

            {isAdmin && (
              <Button asChild variant="outline">
                <Link to={createPageUrl("StretchGoalsLab")}>Stretch Goals Editor</Link>
              </Button>
            )}
          </div>
        </header>

        <StretchGoalsContainer linkedGoals={linkedGoals} standaloneGoals={standaloneGoals} activeGoal={activeGoal} />
      </div>
    </div>
  );
}