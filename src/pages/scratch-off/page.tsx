"use client";

import { ScratchOffTicket, type ScratchBrushMode, type ScratchCoverKind } from "@/modules/scratch-off";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

function makeDefaultPrizeImage() {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#0ea5e9"/>
        <stop offset="0.5" stop-color="#a78bfa"/>
        <stop offset="1" stop-color="#fb7185"/>
      </linearGradient>
      <radialGradient id="rg" cx="50%" cy="35%" r="65%">
        <stop offset="0" stop-color="rgba(255,255,255,0.35)"/>
        <stop offset="1" stop-color="rgba(255,255,255,0)"/>
      </radialGradient>
    </defs>
    <rect width="1200" height="800" fill="url(#g)"/>
    <rect width="1200" height="800" fill="url(#rg)"/>
    <g fill="rgba(255,255,255,0.9)" font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial" text-anchor="middle">
      <text x="600" y="320" font-size="92" font-weight="800">🎉 YOU WON 🎉</text>
      <text x="600" y="420" font-size="54" font-weight="700">$50</text>
      <text x="600" y="510" font-size="26" font-weight="600" opacity="0.9">Scratch to reveal the prize</text>
    </g>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export default function ScratchOffPage() {
  return (
    <ScratchOffLab />
  );
}

function ScratchOffLab() {
  // NOTE: this page is a Server Component by default in Next.js,
  // but we’re only using client components inside (ScratchOffTicket + shadcn).
  // If you prefer, you can make this page `"use client"` and keep everything client-side.

  return (
    <div className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-semibold tracking-tight">Scratch-Off Ticket Lab</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Drag to reveal. Switch the brush to <b>Claw</b> or <b>Tear</b> for gnarly marks.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <TicketPlayground />
        </div>
        <div className="lg:col-span-2">
          <HowItWorks />
        </div>
      </div>
    </div>
  );
}

//"use client";

import * as React from "react";

function TicketPlayground() {
  const [imageSrc, setImageSrc] = React.useState<string>(() => makeDefaultPrizeImage());
  const [brushMode, setBrushMode] = React.useState<ScratchBrushMode>("scratch");
  const [brushSize, setBrushSize] = React.useState<number>(34);
  const [coverKind, setCoverKind] = React.useState<ScratchCoverKind>("foil");
  const [coverText, setCoverText] = React.useState<string>("SCRATCH");
  const [threshold, setThreshold] = React.useState<number>(0.6);
  const [progress, setProgress] = React.useState<number>(0);
  const [resetKey, setResetKey] = React.useState<number>(0);

  const onUpload = (file: File | null) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImageSrc(url);
    setResetKey((v) => v + 1);

    // cleanup old object URLs later if you do repeated uploads
    // (keeping it simple for playground usage)
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Playground</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="aspect-[3/2] w-full overflow-hidden rounded-md border bg-muted">
          <ScratchOffTicket
            imageSrc={imageSrc}
            coverKind={coverKind}
            coverText={coverText}
            brushMode={brushMode}
            brushSize={brushSize}
            completionThreshold={threshold}
            resetKey={resetKey}
            onProgress={setProgress}
            onComplete={(p) => {
              // optional: do something fun here
              // console.log("completed at", p);
            }}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm text-muted-foreground">Progress</div>
            <div className="text-sm font-medium">{Math.round(progress * 100)}%</div>
          </div>
          <Progress value={Math.round(progress * 100)} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Brush</Label>
            <Select value={brushMode} onValueChange={(v) => setBrushMode(v as ScratchBrushMode)}>
              <SelectTrigger>
                <SelectValue placeholder="Brush mode" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="scratch">Scratch (round)</SelectItem>
                <SelectItem value="claw">Claw marks</SelectItem>
                <SelectItem value="tear">Tear / rip</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Brush size (px)</Label>
            <Input
              type="number"
              min={10}
              max={120}
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value || 34))}
            />
          </div>

          <div className="space-y-2">
            <Label>Completion threshold (0..1)</Label>
            <Input
              type="number"
              step={0.05}
              min={0.05}
              max={1}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value || 0.6))}
            />
          </div>

          <div className="space-y-2">
            <Label>Cover text</Label>
            <Input value={coverText} onChange={(e) => setCoverText(e.target.value)} />
          </div>

          <div className="flex items-center justify-between rounded-md border p-3">
            <div className="space-y-1">
              <div className="text-sm font-medium">Paper cover</div>
              <div className="text-xs text-muted-foreground">Off-white “tearable” look</div>
            </div>
            <Switch
              checked={coverKind === "paper"}
              onCheckedChange={(v) => setCoverKind(v ? "paper" : "foil")}
            />
          </div>

          <div className="space-y-2">
            <Label>Upload prize image</Label>
            <Input
              type="file"
              accept="image/*"
              onChange={(e) => onUpload(e.target.files?.[0] ?? null)}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setResetKey((v) => v + 1)}>
            Reset cover
          </Button>
          <Button variant="outline" onClick={() => setImageSrc(makeDefaultPrizeImage())}>
            Use default prize
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function HowItWorks() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Notes</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm text-muted-foreground">
        <p>
          This uses a <b>canvas cover layer</b> on top of an image.
          While dragging, we “erase” the cover by drawing with{" "}
          <code className="rounded bg-muted px-1">globalCompositeOperation = "destination-out"</code>.
        </p>
        <p>
          <b>Claw</b> and <b>Tear</b> are just different stamp shapes (offscreen canvases)
          that get rotated along your drag direction.
        </p>
        <p>
          Progress is estimated via a <b>low-res hidden canvas</b> (fast to sample), so you can
          trigger completion effects without expensive full-res scanning.
        </p>
      </CardContent>
    </Card>
  );
}
