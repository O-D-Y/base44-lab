"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type EyePupilVariant = "human" | "cat";
export type BlinkTrigger = "self" | "global" | "none";

export type EyeFollowCursorProps = Omit<
  React.ComponentPropsWithoutRef<"button">,
  "color"
> & {
  /** Width in px. Height auto-scales to the eye aspect ratio. */
  size?: number;

  /** Cursor tracking on/off */
  followCursor?: boolean;

  /**
   * - "self": blink when this eye is clicked (poke-to-blink)
   * - "global": blink on any click anywhere (nice for “pair of eyes” gag)
   * - "none": never blink automatically
   */
  blinkTrigger?: BlinkTrigger;

  /** Blink animation duration */
  blinkDurationMs?: number;

  /** How quickly the pupil eases toward the target (0..1). */
  smoothing?: number;

  /** Max pupil offset as a fraction of iris radius (0..1). */
  maxOffsetRatio?: number;

  /** Reduce vertical travel (eye is wider than tall). */
  verticalDamping?: number;

  /** Human vs cat pupil */
  pupilVariant?: EyePupilVariant;

  /** Colors (defaults match a dark fantasy UI vibe) */
  outlineColor?: string;
  scleraColor?: string;
  irisColor?: string;
  pupilColor?: string;

  /** Optional glow behind the eye */
  glow?: boolean;
};

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n));
}

export function EyeFollowCursor({
  size = 220,
  followCursor = true,
  blinkTrigger = "self",
  blinkDurationMs = 220,
  smoothing = 0.18,
  maxOffsetRatio = 0.38,
  verticalDamping = 0.65,
  pupilVariant = "human",
  outlineColor = "#d7c6a6",
  scleraColor = "#12110f",
  irisColor = "#87a67a",
  pupilColor = "#0a0a0a",
  glow = true,
  className,
  onClick,
  disabled,
  ...props
}: EyeFollowCursorProps) {
  const btnRef = React.useRef<HTMLButtonElement | null>(null);
  const irisGroupRef = React.useRef<SVGGElement | null>(null);
  const blinkGroupRef = React.useRef<SVGGElement | null>(null);

  // ViewBox constants (stable math regardless of rendered px size)
  const VB_W = 200;
  const VB_H = 120;
  const CX = 100;
  const CY = 60;
  const IRIS_R = 22;

  const maxOffset = IRIS_R * clamp01(maxOffsetRatio);

  const pointerRef = React.useRef({ x: 0, y: 0, has: false });
  const currentRef = React.useRef({ x: 0, y: 0 });
  const targetRef = React.useRef({ x: 0, y: 0 });
  const rafRef = React.useRef<number | null>(null);

  const runBlink = React.useCallback(() => {
    const el = blinkGroupRef.current;
    if (!el) return;

    // Cancel any current blink so repeated pokes feel responsive
    el.getAnimations?.().forEach((a) => a.cancel());

    // Web Animations API (works great for SVG transforms)
    el.animate(
      [
        { transform: "scaleY(1)" },
        { transform: "scaleY(0.08)", offset: 0.45 },
        { transform: "scaleY(0.08)", offset: 0.55 },
        { transform: "scaleY(1)" },
      ],
      { duration: blinkDurationMs, easing: "ease-in-out" }
    );
  }, [blinkDurationMs]);

  // Track pointer position globally (so the eye can “look” even if cursor isn't directly over it)
  React.useEffect(() => {
    if (!followCursor || disabled) return;

    const onMove = (e: PointerEvent) => {
      pointerRef.current.x = e.clientX;
      pointerRef.current.y = e.clientY;
      pointerRef.current.has = true;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [followCursor, disabled]);

  // Optional: blink on any click (global gag)
  React.useEffect(() => {
    if (disabled) return;
    if (blinkTrigger !== "global") return;

    const onDown = () => runBlink();
    window.addEventListener("pointerdown", onDown, { passive: true });
    return () => window.removeEventListener("pointerdown", onDown);
  }, [blinkTrigger, disabled, runBlink]);

  // Animation loop: compute target offset based on cursor -> eye center, then ease current toward target.
  React.useEffect(() => {
    if (!followCursor || disabled) return;

    const tick = () => {
      rafRef.current = requestAnimationFrame(tick);

      const btn = btnRef.current;
      const irisG = irisGroupRef.current;
      if (!btn || !irisG) return;

      const p = pointerRef.current;
      if (!p.has) return;

      const rect = btn.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const dxPx = p.x - centerX;
      const dyPx = p.y - centerY;

      const dist = Math.hypot(dxPx, dyPx);
      const followRadiusPx = Math.max(80, rect.width * 0.9); // feel free to tweak
      const t = dist > 0 ? clamp01(dist / followRadiusPx) : 0;

      const nx = dist > 0 ? dxPx / dist : 0;
      const ny = dist > 0 ? dyPx / dist : 0;

      targetRef.current.x = nx * t * maxOffset;
      targetRef.current.y = ny * t * maxOffset * clamp01(verticalDamping);

      // Ease toward target
      const c = currentRef.current;
      c.x = c.x + (targetRef.current.x - c.x) * clamp01(smoothing);
      c.y = c.y + (targetRef.current.y - c.y) * clamp01(smoothing);

      // Apply SVG translate in viewBox units
      irisG.setAttribute("transform", `translate(${c.x.toFixed(2)} ${c.y.toFixed(2)})`);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [followCursor, disabled, maxOffset, smoothing, verticalDamping]);

  const heightPx = Math.round(size * (VB_H / VB_W)); // preserve eye aspect

  return (
    <button
      ref={btnRef}
      type="button"
      disabled={disabled}
      aria-label="Interactive eye"
      className={cn(
        "relative inline-flex items-center justify-center select-none",
        "rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer",
        className
      )}
      style={{ width: size, height: heightPx }}
      onClick={(e) => {
        onClick?.(e);
        if (disabled) return;
        if (blinkTrigger === "self") runBlink();
      }}
      {...props}
    >
      {glow && (
        <div
          aria-hidden
          className="absolute inset-0 rounded-full blur-2xl opacity-40"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(215,198,166,0.35), rgba(0,0,0,0) 65%)",
          }}
        />
      )}

      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        className="relative block"
        width={size}
        height={heightPx}
      >
        <defs>
          <clipPath id="eye-clip">
            <path d="M10 60 Q50 12 100 12 Q150 12 190 60 Q150 108 100 108 Q50 108 10 60 Z" />
          </clipPath>

          <radialGradient id="sclera-grad" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.06)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.35)" />
          </radialGradient>

          <radialGradient id="iris-grad" cx="35%" cy="35%" r="70%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.25)" />
          </radialGradient>
        </defs>

        <g
          ref={blinkGroupRef}
          style={{
            transformOrigin: "center",
            transformBox: "fill-box",
          }}
        >
          {/* Eye outline */}
          <path
            d="M10 60 Q50 12 100 12 Q150 12 190 60 Q150 108 100 108 Q50 108 10 60 Z"
            fill="none"
            stroke={outlineColor}
            strokeWidth="5"
            strokeLinejoin="round"
          />

          {/* Interior (clipped) */}
          <g clipPath="url(#eye-clip)">
            <rect x="0" y="0" width={VB_W} height={VB_H} fill={scleraColor} />
            <rect x="0" y="0" width={VB_W} height={VB_H} fill="url(#sclera-grad)" />

            {/* Iris + pupil group (moves) */}
            <g ref={irisGroupRef}>
              <circle cx={CX} cy={CY} r={IRIS_R} fill={irisColor} opacity="0.95" />
              <circle cx={CX} cy={CY} r={IRIS_R} fill="url(#iris-grad)" />

              {/* Pupil */}
              {pupilVariant === "cat" ? (
                <rect
                  x={CX - 4.2}
                  y={CY - 12}
                  width={8.4}
                  height={24}
                  rx={4.2}
                  fill={pupilColor}
                />
              ) : (
                <circle cx={CX} cy={CY} r={8.8} fill={pupilColor} />
              )}

              {/* Tiny highlight */}
              <circle cx={CX - 8} cy={CY - 9} r={4.2} fill="rgba(255,255,255,0.35)" />
              <circle cx={CX - 6.5} cy={CY - 7.8} r={2.2} fill="rgba(255,255,255,0.45)" />
            </g>

            {/* Subtle inner rim */}
            <path
              d="M18 60 Q54 22 100 22 Q146 22 182 60 Q146 98 100 98 Q54 98 18 60 Z"
              fill="none"
              stroke="rgba(215,198,166,0.25)"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </g>
        </g>
      </svg>
    </button>
  );
}
