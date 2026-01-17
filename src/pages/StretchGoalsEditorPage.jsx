import { useStretchGoals } from "@/components/stretch-goals";
import { GoalAdminList } from "@/components/stretch-goals/tooling";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function StretchGoalsEditorPage() {
  const { linkedGoals, standaloneGoals, metrics, actions } = useStretchGoals();

  return (
    <div className="container mx-auto max-w-6xl p-8">
      <div className="mb-6">
        <Button asChild variant="ghost" size="sm" className="mb-4">
          <Link to="/stretch-goals">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Preview
          </Link>
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">Stretch Goals Editor</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Create, edit, and manage your stretch goals
        </p>
      </div>

      <GoalAdminList
        linkedGoals={linkedGoals}
        standaloneGoals={standaloneGoals}
        metrics={metrics}
        isAdmin={true}
        onUpsert={actions.upsertGoal}
        onDelete={actions.deleteGoal}
        onSetActive={actions.setActiveGoal}
        onReorderStandalone={actions.reorder}
        onResetSample={actions.resetToSample}
      />
    </div>
  );
}
