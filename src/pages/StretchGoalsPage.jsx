import { useStretchGoals } from "@/components/stretch-goals";
import { ActiveGoalHero } from "@/components/stretch-goals";
import { GoalRail } from "@/components/stretch-goals";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Settings } from "lucide-react";

export default function StretchGoalsPage() {
  const { activeGoal, linkedGoals, standaloneGoals, actions } = useStretchGoals();

  return (
    <div className="container mx-auto max-w-6xl p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Stretch Goals</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track progress toward your goals with beautiful cards
          </p>
        </div>
        <Button asChild variant="outline">
          <Link to="/stretch-goals/editor">
            <Settings className="mr-2 h-4 w-4" />
            Manage Goals
          </Link>
        </Button>
      </div>

      <div className="space-y-8">
        {/* Active Goal Hero */}
        <ActiveGoalHero goal={activeGoal} />

        {/* Linked Goals Rail */}
        {linkedGoals.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Linked Goals</CardTitle>
            </CardHeader>
            <CardContent>
              <GoalRail
                goals={linkedGoals}
                selectedId={activeGoal?.id}
                onSelect={(id) => actions.setActiveGoal(id)}
              />
            </CardContent>
          </Card>
        )}

        {/* Standalone Goals Rail */}
        {standaloneGoals.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Standalone Goals</CardTitle>
            </CardHeader>
            <CardContent>
              <GoalRail
                goals={standaloneGoals}
                selectedId={activeGoal?.id}
                onSelect={(id) => actions.setActiveGoal(id)}
              />
            </CardContent>
          </Card>
        )}

        {linkedGoals.length === 0 && standaloneGoals.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">
                No goals yet. Head to the{" "}
                <Link to="/stretch-goals/editor" className="font-medium text-primary underline">
                  editor
                </Link>{" "}
                to create your first goal.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
