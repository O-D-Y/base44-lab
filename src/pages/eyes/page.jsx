import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EyesPair, EyeFollowCursor } from "@/components/eyes";

export default function EyesPage() {
  return (
    <div className="min-h-screen p-6 flex items-center justify-center bg-gradient-to-b from-zinc-950 via-zinc-950 to-zinc-900">
      <div className="w-full max-w-4xl space-y-6">
        <Card className="bg-zinc-950/60 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-zinc-100">Eyes Follow Cursor</CardTitle>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="flex items-center justify-center py-6">
              <EyesPair />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-center justify-center p-6 rounded-xl border border-zinc-800 bg-zinc-950/40">
                <EyeFollowCursor size={260} pupilVariant="human" blinkTrigger="self" />
              </div>

              <div className="flex items-center justify-center p-6 rounded-xl border border-zinc-800 bg-zinc-950/40">
                <EyeFollowCursor
                  size={260}
                  pupilVariant="cat"
                  irisColor="#d2b25e"
                  blinkTrigger="self"
                />
              </div>
            </div>

            <p className="text-sm text-zinc-400">
              Tip: set <code className="text-zinc-200">blinkTrigger="global"</code> on both eyes for “blink on any click”.
              Use <code className="text-zinc-200">blinkTrigger="self"</code> for the poke-to-blink behavior.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
