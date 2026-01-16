"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type ScratchBrushMode = "scratch" | "claw" | "tear";
export type ScratchCoverKind = "foil" | "paper";

type Point = { x: number; y: number; t: number };

export type ScratchOffTicketProps = {
  imageSrc: string;
  className?: string;

  /** Visual cover on top that you “remove” */
  coverKind?: ScratchCoverKind;
  coverText?: string;

  /** Brush behavior */
  brushMode?: ScratchBrushMode;
  brushSize?: number; // CSS pixels (roughly)

  /** When progress >= threshold, we consider it “complete” and fade the cover out */
  completionThreshold?: number; // 0..1
  onComplete?: (progress: number) => void;
  onProgress?: (progress: number) => void;

  /** Use to programmatically reset from the parent (change value to reset) */
  resetKey?: string | number;

  /** If true, disables scratching */
  disabled?: boolean;
};

function clamp01(v: number) {
  return Math.min(1, Math.max(0, v));
}

function createNoisePattern(size = 96) {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (!ctx) return null;

  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = Math.floor(Math.random() * 255);
    img.data[i + 0] = n;
    img.data[i + 1] = n;
    img.data[i + 2] = n;
    img.data[i + 3] = 20; // subtle
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function drawCover(ctx: CanvasRenderingContext2D, w: number, h: number, kind: ScratchCoverKind, text?: string) {
  ctx.save();
  ctx.clearRect(0, 0, w, h);

  if (kind === "foil") {
    // metallic gradient
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0.0, "#f4f4f5");
    g.addColorStop(0.2, "#d4d4d8");
    g.addColorStop(0.5, "#f4f4f5");
    g.addColorStop(0.8, "#c7c7cc");
    g.addColorStop(1.0, "#f4f4f5");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // diagonal sheen lines
    ctx.globalAlpha = 0.12;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = Math.max(1, Math.round(Math.min(w, h) * 0.01));
    for (let i = -h; i < w; i += Math.max(16, Math.round(Math.min(w, h) * 0.08))) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h, h);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // noise overlay
    const noise = createNoisePattern(96);
    if (noise) {
      const p = ctx.createPattern(noise, "repeat");
      if (p) {
        ctx.globalAlpha = 0.25;
        ctx.fillStyle = p;
        ctx.fillRect(0, 0, w, h);
        ctx.globalAlpha = 1;
      }
    }
  } else {
    // paper-ish cover
    ctx.fillStyle = "#f5f5f4";
    ctx.fillRect(0, 0, w, h);

    // fibers
    ctx.globalAlpha = 0.14;
    ctx.strokeStyle = "#a8a29e";
    ctx.lineWidth = 1;
    for (let i = 0; i < 140; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const len = 10 + Math.random() * 40;
      const a = Math.random() * Math.PI;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // light vignette
    const vg = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.2, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(0,0,0,0.08)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
  }

  // label
  if (text?.trim()) {
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = kind === "foil" ? "rgba(17,24,39,0.75)" : "rgba(17,24,39,0.65)";
    const fontSize = Math.max(14, Math.round(Math.min(w, h) * 0.07));
    ctx.font = `700 ${fontSize}px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, w / 2, h / 2);
    ctx.restore();
  }

  ctx.restore();
}

function makeClawStamp(size: number) {
  const w = Math.round(size * 4);
  const h = Math.round(size * 4);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) return c;

  ctx.clearRect(0, 0, w, h);
  ctx.save();

  // soften edges slightly
  ctx.filter = `blur(${Math.max(0.6, size * 0.06)}px)`;
  ctx.strokeStyle = "rgba(0,0,0,1)";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const claws = 3;
  const lineW = Math.max(2, size * 0.33);
  ctx.lineWidth = lineW;

  for (let i = 0; i < claws; i++) {
    const x = w * 0.35 + i * (size * 0.45);
    const y0 = h * 0.82;
    const y1 = h * 0.18;

    // slightly curved slash
    const cx = x + (Math.random() - 0.5) * size * 0.7;

    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.quadraticCurveTo(cx, h * 0.5, x, y1);
    ctx.stroke();

    // little chips/notches along the slash
    ctx.filter = `blur(${Math.max(0.4, size * 0.03)}px)`;
    for (let k = 0; k < 4; k++) {
      const t = 0.25 + k * 0.18 + Math.random() * 0.04;
      const yy = y0 + (y1 - y0) * t;
      const xx = x + (Math.random() - 0.5) * (lineW * 0.5);
      ctx.beginPath();
      ctx.arc(xx, yy, Math.max(1.2, size * 0.08), 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0,0,0,1)";
      ctx.fill();
    }

    ctx.filter = `blur(${Math.max(0.6, size * 0.06)}px)`;
  }

  ctx.restore();
  return c;
}

function makeTearStamp(size: number) {
  const w = Math.round(size * 5);
  const h = Math.round(size * 4);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) return c;

  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.filter = `blur(${Math.max(0.7, size * 0.06)}px)`;
  ctx.fillStyle = "rgba(0,0,0,1)";

  const midY = h * 0.5;
  const topY = midY - size * 0.75;
  const botY = midY + size * 0.75;

  const steps = 10;
  const left = w * 0.12;
  const right = w * 0.88;

  const topPts: Array<{ x: number; y: number }> = [];
  const botPts: Array<{ x: number; y: number }> = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = left + (right - left) * t;
    const jag = (Math.random() - 0.5) * size * 0.35;
    topPts.push({ x, y: topY + jag });
  }
  for (let i = steps; i >= 0; i--) {
    const t = i / steps;
    const x = left + (right - left) * t;
    const jag = (Math.random() - 0.5) * size * 0.35;
    botPts.push({ x, y: botY + jag });
  }

  ctx.beginPath();
  ctx.moveTo(topPts[0].x, topPts[0].y);
  for (const p of topPts.slice(1)) ctx.lineTo(p.x, p.y);
  for (const p of botPts) ctx.lineTo(p.x, p.y);
  ctx.closePath();
  ctx.fill();

  // a couple little “holes”
  ctx.filter = `blur(${Math.max(0.5, size * 0.04)}px)`;
  for (let i = 0; i < 3; i++) {
    const x = left + Math.random() * (right - left);
    const y = midY + (Math.random() - 0.5) * size * 0.7;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1.5, size * 0.12), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  return c;
}

export function ScratchOffTicket(props: ScratchOffTicketProps) {
  const {
    imageSrc,
    className,
    coverKind = "foil",
    coverText = "SCRATCH",
    brushMode = "scratch",
    brushSize = 34,
    completionThreshold = 0.6,
    onComplete,
    onProgress,
    resetKey,
    disabled,
  } = props;

  const wrapRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  // low-res canvas for cheaper progress calculation
  const lowRef = React.useRef<HTMLCanvasElement | null>(null);

  const ctxRef = React.useRef<CanvasRenderingContext2D | null>(null);
  const lowCtxRef = React.useRef<CanvasRenderingContext2D | null>(null);

  const dprRef = React.useRef(1);
  const sizeRef = React.useRef({ w: 0, h: 0 });

  const downRef = React.useRef(false);
  const pointerIdRef = React.useRef<number | null>(null);
  const lastPtRef = React.useRef<Point | null>(null);

  const stampRef = React.useRef<HTMLCanvasElement | null>(null);
  const lastProgressComputeRef = React.useRef(0);
  const completedRef = React.useRef(false);

  const [progress, setProgress] = React.useState(0);

  const rebuildStamp = React.useCallback(() => {
    if (brushMode === "claw") stampRef.current = makeClawStamp(brushSize);
    else if (brushMode === "tear") stampRef.current = makeTearStamp(brushSize);
    else stampRef.current = null;
  }, [brushMode, brushSize]);

  const initCanvases = React.useCallback(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const rect = wrap.getBoundingClientRect();
    const wCss = Math.max(1, Math.round(rect.width));
    const hCss = Math.max(1, Math.round(rect.height));

    const dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
    dprRef.current = dpr;
    sizeRef.current = { w: wCss, h: hCss };

    canvas.width = Math.round(wCss * dpr);
    canvas.height = Math.round(hCss * dpr);
    canvas.style.width = `${wCss}px`;
    canvas.style.height = `${hCss}px`;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctxRef.current = ctx;

    // low-res
    const low = (lowRef.current ?? document.createElement("canvas")) as HTMLCanvasElement;
    lowRef.current = low;
    const lowSize = 180;
    low.width = lowSize;
    low.height = lowSize;
    const lowCtx = low.getContext("2d");
    if (!lowCtx) return;
    lowCtxRef.current = lowCtx;

    // draw cover
    drawCover(ctx, wCss, hCss, coverKind, coverText);
    lowCtx.clearRect(0, 0, lowSize, lowSize);
    lowCtx.fillStyle = "rgba(0,0,0,1)";
    lowCtx.fillRect(0, 0, lowSize, lowSize);

    completedRef.current = false;
    setProgress(0);
    lastProgressComputeRef.current = 0;
  }, [coverKind, coverText]);

  const computeProgress = React.useCallback(() => {
    const lowCtx = lowCtxRef.current;
    const low = lowRef.current;
    if (!lowCtx || !low) return;

    const now = performance.now();
    if (now - lastProgressComputeRef.current < 120) return;
    lastProgressComputeRef.current = now;

    const { width, height } = low;
    const img = lowCtx.getImageData(0, 0, width, height);
    const data = img.data;

    let cleared = 0;
    const total = width * height;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 12) cleared++;
    }
    const p = clamp01(cleared / total);

    setProgress(p);
    onProgress?.(p);

    if (!completedRef.current && p >= completionThreshold) {
      completedRef.current = true;
      onComplete?.(p);
    }
  }, [completionThreshold, onComplete, onProgress]);

  const stampAt = React.useCallback(
    (x: number, y: number, angle: number) => {
      const ctx = ctxRef.current;
      const lowCtx = lowCtxRef.current;
      const low = lowRef.current;
      const { w, h } = sizeRef.current;

      if (!ctx || !lowCtx || !low || w <= 0 || h <= 0) return;

      // map to low-res coords
      const lx = (x / w) * low.width;
      const ly = (y / h) * low.height;

      if (brushMode === "scratch") {
        // soft round eraser
        const r = brushSize * 0.6;
        ctx.save();
        ctx.globalCompositeOperation = "destination-out";

        const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
        grad.addColorStop(0, "rgba(0,0,0,1)");
        grad.addColorStop(0.7, "rgba(0,0,0,0.92)");
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;

        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // low-res: solid circle
        lowCtx.save();
        lowCtx.globalCompositeOperation = "destination-out";
        lowCtx.beginPath();
        lowCtx.arc(lx, ly, (r / w) * low.width, 0, Math.PI * 2);
        lowCtx.fill();
        lowCtx.restore();
      } else {
        const stamp = stampRef.current;
        if (!stamp) return;

        // little “depth” shading (shadow) on the cover *before* cutting out
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);

        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 0.16;
        ctx.drawImage(stamp, -stamp.width / 2 + 2, -stamp.height / 2 + 2);

        ctx.globalCompositeOperation = "destination-out";
        ctx.globalAlpha = 1;
        ctx.drawImage(stamp, -stamp.width / 2, -stamp.height / 2);
        ctx.restore();

        // low-res: just erase
        lowCtx.save();
        lowCtx.translate(lx, ly);
        lowCtx.rotate(angle);
        lowCtx.globalCompositeOperation = "destination-out";
        lowCtx.drawImage(stamp, -stamp.width / 2, -stamp.height / 2);
        lowCtx.restore();
      }
    },
    [brushMode, brushSize]
  );

  const drawSegment = React.useCallback(
    (a: Point, b: Point) => {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);

      const spacing =
        brushMode === "scratch"
          ? Math.max(3, brushSize * 0.32)
          : Math.max(5, brushSize * 0.55);

      const steps = Math.max(1, Math.ceil(dist / spacing));
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        stampAt(a.x + dx * t, a.y + dy * t, angle);
      }

      computeProgress();
    },
    [brushMode, brushSize, computeProgress, stampAt]
  );

  // setup + resize observer
  React.useEffect(() => {
    rebuildStamp();
  }, [rebuildStamp]);

  React.useEffect(() => {
    initCanvases();
    const wrap = wrapRef.current;
    if (!wrap) return;

    const ro = new ResizeObserver(() => {
      // simplest: reset when resized
      initCanvases();
      rebuildStamp();
    });
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [initCanvases, rebuildStamp]);

  // resetKey support
  React.useEffect(() => {
    if (resetKey === undefined) return;
    initCanvases();
    rebuildStamp();
  }, [resetKey, initCanvases, rebuildStamp]);

  const pointerToLocal = React.useCallback((e: React.PointerEvent) => {
    const wrap = wrapRef.current;
    if (!wrap) return null;
    const rect = wrap.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      t: performance.now(),
    } satisfies Point;
  }, []);

  const onPointerDown = React.useCallback(
    (e: React.PointerEvent) => {
      if (disabled) return;
      if (completedRef.current) return;

      const pt = pointerToLocal(e);
      if (!pt) return;

      downRef.current = true;
      pointerIdRef.current = e.pointerId;
      lastPtRef.current = pt;

      // capture so dragging keeps working even if you leave the element
      canvasRef.current?.setPointerCapture?.(e.pointerId);

      // initial stamp
      stampAt(pt.x, pt.y, 0);
      computeProgress();
    },
    [computeProgress, disabled, pointerToLocal, stampAt]
  );

  const onPointerMove = React.useCallback(
    (e: React.PointerEvent) => {
      if (!downRef.current) return;
      if (pointerIdRef.current !== e.pointerId) return;
      if (disabled) return;
      if (completedRef.current) return;

      const pt = pointerToLocal(e);
      const last = lastPtRef.current;
      if (!pt || !last) return;

      drawSegment(last, pt);
      lastPtRef.current = pt;
    },
    [disabled, drawSegment, pointerToLocal]
  );

  const endPointer = React.useCallback((e: React.PointerEvent) => {
    if (pointerIdRef.current !== e.pointerId) return;
    downRef.current = false;
    pointerIdRef.current = null;
    lastPtRef.current = null;
  }, []);

  const revealAll = React.useCallback(() => {
    const ctx = ctxRef.current;
    const { w, h } = sizeRef.current;
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);

    const lowCtx = lowCtxRef.current;
    const low = lowRef.current;
    if (lowCtx && low) lowCtx.clearRect(0, 0, low.width, low.height);

    completedRef.current = true;
    setProgress(1);
    onProgress?.(1);
    onComplete?.(1);
  }, [onComplete, onProgress]);

  const reset = React.useCallback(() => {
    initCanvases();
    rebuildStamp();
  }, [initCanvases, rebuildStamp]);

  const coverOpacity = completedRef.current ? 0 : 1;

  return (
    <div className={cn("relative w-full h-full select-none", className)} ref={wrapRef}>
      {/* revealed image */}
      <img
        src={imageSrc}
        alt=""
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover rounded-md"
      />

      {/* scratch cover */}
      <canvas
        ref={canvasRef}
        className={cn(
          "absolute inset-0 rounded-md",
          disabled ? "cursor-not-allowed" : "cursor-crosshair"
        )}
        style={{
          touchAction: "none",
          opacity: coverOpacity,
          transition: "opacity 350ms ease",
          pointerEvents: completedRef.current ? "none" : "auto",
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
        onPointerLeave={endPointer}
      />

      {/* tiny hidden controls (optional) */}
      <div className="absolute bottom-2 right-2 flex gap-2">
        <button
          type="button"
          onClick={reset}
          className="rounded bg-black/50 px-2 py-1 text-xs text-white backdrop-blur hover:bg-black/60"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={revealAll}
          className="rounded bg-black/50 px-2 py-1 text-xs text-white backdrop-blur hover:bg-black/60"
        >
          Reveal
        </button>
      </div>

      {/* progress badge */}
      <div className="absolute top-2 left-2 rounded bg-black/50 px-2 py-1 text-xs text-white backdrop-blur">
        {Math.round(progress * 100)}%
      </div>
    </div>
  );
}
