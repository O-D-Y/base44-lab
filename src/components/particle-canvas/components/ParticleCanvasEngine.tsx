"use client";

import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import * as THREE from "three";

// ============ TYPES ============
export interface Particle {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  target: THREE.Vector3;
  originalTarget: THREE.Vector3;
  isSettled: boolean;
  initialDelay: number;
  colorIndex: number;
  /** Sampled RGB from image (normalized 0-1), undefined for default text */
  sampledColor?: { r: number; g: number; b: number };
}

export type RenderMode = "adaptive" | "pixel-perfect";

export type ParticleShapeType = "sharp-circle" | "fuzzy-circle" | "square";
export type ColorPreset =
  | "ocean"
  | "sunset"
  | "forest"
  | "purple"
  | "fire"
  | "rainbow"
  | "monochrome"
  | "custom";
export type GradientDirection = "horizontal" | "vertical" | "radial" | "random";
export type ColorMode = "preset" | "image-sampled";

export interface GradientStop {
  color: string;
  position: number;
}

export type ParticleCanvasSettings = {
  // motion / interaction
  renderMode: RenderMode;
  interactionRadius: number;
  snappiness: number;
  flyInSpeed: number;

  // particles
  particleShape: ParticleShapeType;
  particleSize: number;
  particleDensity: number;
  /** Pixel resolution for pixel-perfect mode (0.1 - 1.0). Lower = fewer particles. */
  pixelResolution: number;

  // color
  colorMode: ColorMode;
  colorPreset: ColorPreset;
  customColor1: string;
  customColor2: string;
  colorVariation: number;
  gradientDirection: GradientDirection;

  // scene
  backgroundColor: string;
};

// ============ REF INTERFACE ============
export interface ParticleCanvasEngineRef {
  setImage: (image: HTMLImageElement) => void;
  setImageFromUrl: (url: string) => Promise<void>;
  reset: () => void;
  triggerFlyIn: () => void;
  rebuildFromCurrentSource: () => void;
}

// ============ PROPS ============
export type ParticleCanvasEngineProps = {
  className?: string;
  defaultText: string;
  settings: ParticleCanvasSettings;
  onImageChange?: (hasCustomImage: boolean) => void;
  onTransitioningChange?: (isTransitioning: boolean) => void;
};

// ============ CONSTANTS ============
const COLOR_PRESETS: Record<ColorPreset, GradientStop[]> = {
  ocean: [
    { color: "#0077be", position: 0 },
    { color: "#00a8e8", position: 0.5 },
    { color: "#00d4ff", position: 1 },
  ],
  sunset: [
    { color: "#ff6b35", position: 0 },
    { color: "#f7c59f", position: 0.5 },
    { color: "#efa00b", position: 1 },
  ],
  forest: [
    { color: "#2d5a27", position: 0 },
    { color: "#5cb85c", position: 0.5 },
    { color: "#90ee90", position: 1 },
  ],
  purple: [
    { color: "#4a0080", position: 0 },
    { color: "#8000ff", position: 0.5 },
    { color: "#bf80ff", position: 1 },
  ],
  fire: [
    { color: "#ff0000", position: 0 },
    { color: "#ff6600", position: 0.5 },
    { color: "#ffcc00", position: 1 },
  ],
  rainbow: [
    { color: "#ff0000", position: 0 },
    { color: "#ff8800", position: 0.2 },
    { color: "#ffff00", position: 0.4 },
    { color: "#00ff00", position: 0.6 },
    { color: "#0088ff", position: 0.8 },
    { color: "#8800ff", position: 1 },
  ],
  monochrome: [
    { color: "#ffffff", position: 0 },
    { color: "#aaaaaa", position: 0.5 },
    { color: "#ffffff", position: 1 },
  ],
  custom: [
    { color: "#00aaff", position: 0 },
    { color: "#00ffaa", position: 1 },
  ],
};

// =====================
// Sampling / Fidelity helpers
// =====================
type PixelPoint = {
  x: number;
  y: number;
  /** Optional RGB values sampled from image (0-255 range) */
  r?: number;
  g?: number;
  b?: number;
};

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function hashStringFNV1a(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleInPlace<T>(arr: T[], rand: () => number) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

function boundsOf(points: PixelPoint[]) {
  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  if (!isFinite(minX)) return { minX: 0, maxX: 0, minY: 0, maxY: 0, w: 1, h: 1 };
  const w = Math.max(1, maxX - minX + 1);
  const h = Math.max(1, maxY - minY + 1);
  return { minX, maxX, minY, maxY, w, h };
}

/**
 * Even-ish coverage without heavy Poisson-disk:
 * - bucket points into a grid based on desiredCount
 * - pick ~1 per bucket (random)
 */
function jitteredGridSample(points: PixelPoint[], desiredCount: number, rand: () => number): PixelPoint[] {
  if (desiredCount <= 0) return [];
  if (points.length <= desiredCount) return points.slice();

  const b = boundsOf(points);
  const area = b.w * b.h;

  const cellSize = Math.max(1, Math.sqrt(area / desiredCount));
  const gridW = Math.max(1, Math.ceil(b.w / cellSize));
  const gridH = Math.max(1, Math.ceil(b.h / cellSize));
  const bucketCount = gridW * gridH;

  const buckets: number[][] = Array.from({ length: bucketCount }, () => []);

  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const cx = clamp(Math.floor((p.x - b.minX) / cellSize), 0, gridW - 1);
    const cy = clamp(Math.floor((p.y - b.minY) / cellSize), 0, gridH - 1);
    buckets[cy * gridW + cx].push(i);
  }

  const cellIndices = Array.from({ length: bucketCount }, (_, i) => i);
  shuffleInPlace(cellIndices, rand);

  const out: PixelPoint[] = [];
  for (const cell of cellIndices) {
    const bucket = buckets[cell];
    if (!bucket || bucket.length === 0) continue;
    const pickIndex = bucket[Math.floor(rand() * bucket.length)];
    out.push(points[pickIndex]);
    if (out.length >= desiredCount) break;
  }

  return out;
}

function rgbaAt(data: Uint8ClampedArray, idx: number) {
  return { r: data[idx], g: data[idx + 1], b: data[idx + 2], a: data[idx + 3] };
}

function colorDiffManhattan(a: { r: number; g: number; b: number }, b: { r: number; g: number; b: number }) {
  return Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b);
}

function buildMaskAndCandidates(
  imageData: ImageData,
  predicate: (r: number, g: number, b: number, a: number, bg: { r: number; g: number; b: number }) => boolean
) {
  const { data, width, height } = imageData;
  const mask = new Uint8Array(width * height);

  // estimate background from corners
  const c1 = rgbaAt(data, 0);
  const c2 = rgbaAt(data, (width - 1) * 4);
  const c3 = rgbaAt(data, (width * (height - 1)) * 4);
  const c4 = rgbaAt(data, (width * (height - 1) + (width - 1)) * 4);
  const bg = {
    r: Math.round((c1.r + c2.r + c3.r + c4.r) / 4),
    g: Math.round((c1.g + c2.g + c3.g + c4.g) / 4),
    b: Math.round((c1.b + c2.b + c3.b + c4.b) / 4),
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const di = (y * width + x) * 4;
      const r = data[di];
      const g = data[di + 1];
      const b = data[di + 2];
      const a = data[di + 3];
      if (predicate(r, g, b, a, bg)) mask[y * width + x] = 1;
    }
  }

  const edges: PixelPoint[] = [];
  const fill: PixelPoint[] = [];

  // 4-neighbor edge detection, capturing RGB for each foreground pixel
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const mi = y * width + x;
      if (!mask[mi]) continue;

      // Capture RGB from image data
      const di = mi * 4;
      const r = data[di];
      const g = data[di + 1];
      const b = data[di + 2];

      const left = x > 0 ? mask[mi - 1] : 0;
      const right = x < width - 1 ? mask[mi + 1] : 0;
      const up = y > 0 ? mask[mi - width] : 0;
      const down = y < height - 1 ? mask[mi + width] : 0;

      const isEdge = x === 0 || y === 0 || x === width - 1 || y === height - 1 || !left || !right || !up || !down;
      if (isEdge) edges.push({ x, y, r, g, b });
      else fill.push({ x, y, r, g, b });
    }
  }

  return { edges, fill, width, height };
}

function pixelPointsToWorld(points: PixelPoint[], w: number, h: number) {
  const maxDim = Math.max(1, Math.max(w, h));
  const worldScale = 50 / maxDim; // fit in view consistently
  const out: THREE.Vector3[] = [];
  for (const p of points) {
    const posX = (p.x - w / 2) * worldScale;
    const posY = (h / 2 - p.y) * worldScale;
    out.push(new THREE.Vector3(posX, posY, 0));
  }
  return out;
}

type WorldPointWithColor = {
  position: THREE.Vector3;
  /** Sampled RGB normalized to 0-1, undefined if no image source */
  sampledColor?: { r: number; g: number; b: number };
};

function pixelPointsToWorldWithColor(points: PixelPoint[], w: number, h: number): WorldPointWithColor[] {
  const maxDim = Math.max(1, Math.max(w, h));
  const worldScale = 50 / maxDim;
  const out: WorldPointWithColor[] = [];
  for (const p of points) {
    const posX = (p.x - w / 2) * worldScale;
    const posY = (h / 2 - p.y) * worldScale;
    out.push({
      position: new THREE.Vector3(posX, posY, 0),
      sampledColor: p.r !== undefined ? { r: p.r / 255, g: p.g! / 255, b: p.b! / 255 } : undefined,
    });
  }
  return out;
}

function createSpatialHash(minDistPx: number) {
  const cellSize = Math.max(1, minDistPx);
  const grid = new Map<string, PixelPoint[]>();
  const minDist2 = minDistPx * minDistPx;

  const keyOf = (x: number, y: number) => `${Math.floor(x / cellSize)}:${Math.floor(y / cellSize)}`;

  const canPlace = (p: PixelPoint) => {
    const gx = Math.floor(p.x / cellSize);
    const gy = Math.floor(p.y / cellSize);

    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        const key = `${gx + ox}:${gy + oy}`;
        const bucket = grid.get(key);
        if (!bucket) continue;

        for (const q of bucket) {
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          if (dx * dx + dy * dy < minDist2) return false;
        }
      }
    }
    return true;
  };

  const add = (p: PixelPoint) => {
    const key = keyOf(p.x, p.y);
    const bucket = grid.get(key);
    if (bucket) bucket.push(p);
    else grid.set(key, [p]);
  };

  return { canPlace, add };
}

function computeTargetCount(candidateCount: number, density: number, normalizationFactor: number) {
  const BASE_SAMPLING_RATE = 2; // semantic match to your old control feel
  const d = clamp(density, 0.3, 2.0);

  // old-ish behavior: count scales ~ density^2
  const raw = (candidateCount * normalizationFactor * (d * d)) / (BASE_SAMPLING_RATE * BASE_SAMPLING_RATE);

  const minCount = 40;
  const maxCount = 9000;
  return clamp(Math.round(raw), minCount, maxCount);
}

/**
 * Build a non-overlapping point set with:
 * - edge quota (outline reads)
 * - fill quota (inside reads)
 * - hard minimum distance
 */
function selectNonOverlappingPoints(opts: {
  edges: PixelPoint[];
  fill: PixelPoint[];
  width: number;
  height: number;
  density: number;
  particleSizeWorld: number;
  seed: number;
  normalization: number;
}) {
  const { edges, fill, width, height, density, particleSizeWorld, seed, normalization } = opts;

  const candidatesCount = edges.length + fill.length;
  if (candidatesCount === 0) return [];

  const d = clamp(density, 0.3, 2.0);

  // worldScale must match pixelPointsToWorld() scale
  const maxDim = Math.max(1, Math.max(width, height));
  const worldScale = 50 / maxDim;

  // Slightly less strict so you can keep recognizable contour detail.
  // Still no overlap: minDist >= ~size.
  const NON_OVERLAP_FACTOR = 1.02;
  const minDistWorld = Math.max(0.2, particleSizeWorld * NON_OVERLAP_FACTOR);
  const minDistPx = minDistWorld / worldScale;

  // target count from density, but bounded by packing
  let targetCount = computeTargetCount(candidatesCount, d, normalization);

  const allForBounds = edges.length ? edges : fill;
  const b = boundsOf(allForBounds);
  const bboxArea = b.w * b.h;

  // Conservative packing cap (but not overly harsh)
  const maxByPacking = Math.max(10, Math.floor((bboxArea / (minDistPx * minDistPx)) * 0.95));
  targetCount = Math.min(targetCount, maxByPacking);

  const rand = mulberry32(seed);

  // ---------- centroid ----------
  const centroid = (() => {
    const pts = edges.length ? edges : fill;
    let sx = 0,
      sy = 0;
    for (const p of pts) {
      sx += p.x;
      sy += p.y;
    }
    return { x: sx / pts.length, y: sy / pts.length };
  })();

  // ---------- silhouette buckets (outer + inner per angle) ----------
  // More buckets when density is low (so silhouette stays readable)
  const silhouetteStrength = clamp(1.25 - (d - 0.3) / 1.7, 0.55, 1.25); // low d => stronger
  const bucketCount = clamp(Math.round(targetCount * silhouetteStrength), 24, 360);

  type Best = { p: PixelPoint; r2: number };
  const outer: Array<Best | null> = Array.from({ length: bucketCount }, () => null);
  const inner: Array<Best | null> = Array.from({ length: bucketCount }, () => null);

  for (const p of edges) {
    const dx = p.x - centroid.x;
    const dy = p.y - centroid.y;
    const r2 = dx * dx + dy * dy;

    let ang = Math.atan2(dy, dx); // -pi..pi
    if (ang < 0) ang += Math.PI * 2; // 0..2pi
    const bi = Math.min(bucketCount - 1, Math.floor((ang / (Math.PI * 2)) * bucketCount));

    const o = outer[bi];
    if (!o || r2 > o.r2) outer[bi] = { p, r2 };

    const inn = inner[bi];
    if (!inn || r2 < inn.r2) inner[bi] = { p, r2 };
  }

  // Build ordered silhouette list: outer then inner for each bucket
  const silhouette: PixelPoint[] = [];
  for (let i = 0; i < bucketCount; i++) {
    const o = outer[i]?.p;
    if (o) silhouette.push(o);
    const inn = inner[i]?.p;
    if (inn && (!o || inn.x !== o.x || inn.y !== o.y)) silhouette.push(inn);
  }

  // If edges are sparse (small logos), fallback to plain edges
  if (silhouette.length === 0 && edges.length) {
    silhouette.push(...edges);
  }

  // ---------- quotas ----------
  // Prefer silhouette heavily at low density AND at big sizes
  const sizeT = clamp((particleSizeWorld - 0.5) / (3.0 - 0.5), 0, 1);
  const edgeWeight = clamp(0.72 - ((d - 0.3) / 1.7) * 0.35 + sizeT * 0.12, 0.45, 0.85);

  let edgeTarget = Math.round(targetCount * edgeWeight);
  edgeTarget = Math.min(edgeTarget, targetCount);
  const fillTarget = Math.max(0, targetCount - edgeTarget);

  // ---------- non-overlap placement ----------
  const hash = createSpatialHash(minDistPx);
  const out: PixelPoint[] = [];

  const tryAdd = (p: PixelPoint) => {
    if (!hash.canPlace(p)) return false;
    hash.add(p);
    out.push(p);
    return true;
  };

  // 1) Place silhouette scaffold (outer+inner)
  // Downsample silhouette list to ~edgeTarget, but keep order around the shape
  if (silhouette.length > 0) {
    const step = Math.max(1, Math.floor(silhouette.length / Math.max(1, edgeTarget)));
    for (let i = 0; i < silhouette.length && out.length < edgeTarget; i += step) {
      tryAdd(silhouette[i]);
    }
  }

  // 2) Add extra edge points (even-ish)
  if (out.length < edgeTarget && edges.length) {
    const edgeCandidates = jitteredGridSample(edges, Math.min(edges.length, Math.max(edgeTarget * 4, edgeTarget)), rand);
    shuffleInPlace(edgeCandidates, rand);
    for (const p of edgeCandidates) {
      if (out.length >= edgeTarget) break;
      tryAdd(p);
    }
  }

  // 3) Fill interior with remaining budget (even-ish)
  if (fillTarget > 0 && fill.length) {
    const fillCandidates = jitteredGridSample(fill, Math.min(fill.length, Math.max(fillTarget * 4, fillTarget)), rand);
    shuffleInPlace(fillCandidates, rand);
    for (const p of fillCandidates) {
      if (out.length >= targetCount) break;
      tryAdd(p);
    }
  }

  // 4) Last resort: random fallback to reach targetCount (still respects spacing)
  if (out.length < targetCount) {
    const fallback = edges.concat(fill);
    shuffleInPlace(fallback, rand);
    for (const p of fallback) {
      if (out.length >= targetCount) break;
      tryAdd(p);
    }
  }

  return out;
}


// ============ ENGINE ============
const ParticleCanvasEngine = forwardRef<ParticleCanvasEngineRef, ParticleCanvasEngineProps>(
  ({ className = "", defaultText, settings, onImageChange, onTransitioningChange }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const sceneRef = useRef<THREE.Scene | null>(null);
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
    const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
    const particlesRef = useRef<Particle[]>([]);
    const pointsRef = useRef<THREE.Points | null>(null);
    const mouseRef = useRef<THREE.Vector3>(new THREE.Vector3(-1000, -1000, 0));
    const animationFrameRef = useRef<number>(0);
    const animationStartTimeRef = useRef<number>(0);
    const currentImageRef = useRef<HTMLImageElement | null>(null);
    const defaultTextRef = useRef(defaultText);

    const [currentLogo, setCurrentLogo] = useState<string>("default");
    const [isTransitioning, setIsTransitioning] = useState(false);

    // Real-time refs used in animation loop
    const pixelPerfectLockedSizeRef = useRef<number | null>(null);
    const lastSampleDimsRef = useRef<{ w: number; h: number } | null>(null);
    const interactionRadiusRef = useRef(settings.interactionRadius);
    const snappinessRef = useRef(settings.snappiness);
    const flyInSpeedRef = useRef(settings.flyInSpeed);
    const particleSizeRef = useRef(settings.particleSize);
    const particleDensityRef = useRef(settings.particleDensity);
    const pixelResolutionRef = useRef(settings.pixelResolution);

    // IMPORTANT: we keep the actually-applied material size separate.
    // If the user increases size, we DON'T apply it until after we rebuild,
    // so there is never a frame where dots overlap.
    const appliedMaterialSizeRef = useRef(settings.particleSize);
    const pendingSizeRebuildTimerRef = useRef<number | null>(null);
    const renderModeDidMountRef = useRef(false);

    const applyMaterialSize = (size: number) => {
      if (!pointsRef.current) return;
      const material = pointsRef.current.material as THREE.PointsMaterial;
      material.size = size;
      material.needsUpdate = true;
      appliedMaterialSizeRef.current = size;
    };

    const getLockedPixelPerfectSize = () => {
      if (pixelPerfectLockedSizeRef.current != null) return pixelPerfectLockedSizeRef.current;
      const dims = lastSampleDimsRef.current;
      if (dims) return computePixelPerfectLockedSize(dims.w, dims.h);
      return appliedMaterialSizeRef.current;
    };

    const syncMaterialSizeToMode = () => {
      if (!pointsRef.current) return;
      const size = settings.renderMode === "pixel-perfect" ? getLockedPixelPerfectSize() : particleSizeRef.current;
      applyMaterialSize(size);
    };

    // keep defaultText updated
    useEffect(() => {
      defaultTextRef.current = defaultText;
    }, [defaultText]);

    useEffect(() => {
      interactionRadiusRef.current = settings.interactionRadius;
    }, [settings.interactionRadius]);
    useEffect(() => {
      snappinessRef.current = settings.snappiness;
    }, [settings.snappiness]);
    useEffect(() => {
      flyInSpeedRef.current = settings.flyInSpeed;
    }, [settings.flyInSpeed]);
    useEffect(() => {
      particleDensityRef.current = settings.particleDensity;
    }, [settings.particleDensity]);
    useEffect(() => {
      pixelResolutionRef.current = settings.pixelResolution;
    }, [settings.pixelResolution]);

    useEffect(() => {
      if (sceneRef.current) {
        sceneRef.current.background = new THREE.Color(settings.backgroundColor);
      }
    }, [settings.backgroundColor]);

    useEffect(() => {
      onTransitioningChange?.(isTransitioning);
    }, [isTransitioning, onTransitioningChange]);

    // ============ COLOR HELPERS ============
    const hexToRgb = (hex: string): { r: number; g: number; b: number } => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result
        ? {
            r: parseInt(result[1], 16) / 255,
            g: parseInt(result[2], 16) / 255,
            b: parseInt(result[3], 16) / 255,
          }
        : { r: 1, g: 1, b: 1 };
    };

    const interpolateColor = (stops: GradientStop[], t: number): THREE.Color => {
      t = Math.max(0, Math.min(1, t));

      let startStop = stops[0];
      let endStop = stops[stops.length - 1];

      for (let i = 0; i < stops.length - 1; i++) {
        if (t >= stops[i].position && t <= stops[i + 1].position) {
          startStop = stops[i];
          endStop = stops[i + 1];
          break;
        }
      }

      const range = endStop.position - startStop.position;
      const localT = range > 0 ? (t - startStop.position) / range : 0;

      const startRgb = hexToRgb(startStop.color);
      const endRgb = hexToRgb(endStop.color);

      return new THREE.Color(
        startRgb.r + (endRgb.r - startRgb.r) * localT,
        startRgb.g + (endRgb.g - startRgb.g) * localT,
        startRgb.b + (endRgb.b - startRgb.b) * localT
      );
    };

    const getGradientStops = (): GradientStop[] => {
      if (settings.colorPreset === "custom") {
        return [
          { color: settings.customColor1, position: 0 },
          { color: settings.customColor2, position: 1 },
        ];
      }
      return COLOR_PRESETS[settings.colorPreset];
    };

    const calculateColorIndex = (
      position: THREE.Vector3,
      _index: number,
      _total: number,
      bounds: { minX: number; maxX: number; minY: number; maxY: number }
    ): number => {
      switch (settings.gradientDirection) {
        case "horizontal":
          return bounds.maxX !== bounds.minX ? (position.x - bounds.minX) / (bounds.maxX - bounds.minX) : 0.5;
        case "vertical":
          return bounds.maxY !== bounds.minY ? (position.y - bounds.minY) / (bounds.maxY - bounds.minY) : 0.5;
        case "radial": {
          const centerX = (bounds.maxX + bounds.minX) / 2;
          const centerY = (bounds.maxY + bounds.minY) / 2;
          const maxDist = Math.sqrt(
            Math.pow((bounds.maxX - bounds.minX) / 2, 2) + Math.pow((bounds.maxY - bounds.minY) / 2, 2)
          );
          const dist = Math.sqrt(Math.pow(position.x - centerX, 2) + Math.pow(position.y - centerY, 2));
          return maxDist > 0 ? dist / maxDist : 0;
        }
        case "random":
        default:
          return Math.random();
      }
    };

    const updateParticleColors = () => {
      if (!pointsRef.current || particlesRef.current.length === 0) return;

      const particles = particlesRef.current;
      const colors = pointsRef.current.geometry.attributes.color.array as Float32Array;
      const stops = getGradientStops();

      let minX = Infinity,
        maxX = -Infinity,
        minY = Infinity,
        maxY = -Infinity;
      particles.forEach((p) => {
        minX = Math.min(minX, p.target.x);
        maxX = Math.max(maxX, p.target.x);
        minY = Math.min(minY, p.target.y);
        maxY = Math.max(maxY, p.target.y);
      });

      const bounds = { minX, maxX, minY, maxY };

      particles.forEach((particle, i) => {
        // Use sampled color if in image-sampled mode and color is available
        if (settings.colorMode === "image-sampled" && particle.sampledColor) {
          colors[i * 3] = particle.sampledColor.r;
          colors[i * 3 + 1] = particle.sampledColor.g;
          colors[i * 3 + 2] = particle.sampledColor.b;
        } else {
          particle.colorIndex = calculateColorIndex(particle.target, i, particles.length, bounds);
          const baseColor = interpolateColor(stops, particle.colorIndex);

          const variation = settings.colorVariation;
          const hsl = { h: 0, s: 0, l: 0 };
          baseColor.getHSL(hsl);

          hsl.h += (Math.random() - 0.5) * variation;
          hsl.s = Math.min(1, Math.max(0, hsl.s + (Math.random() - 0.5) * variation * 0.5));
          hsl.l = Math.min(1, Math.max(0, hsl.l + (Math.random() - 0.5) * variation * 0.3));

          const finalColor = new THREE.Color().setHSL(hsl.h, hsl.s, hsl.l);
          colors[i * 3] = finalColor.r;
          colors[i * 3 + 1] = finalColor.g;
          colors[i * 3 + 2] = finalColor.b;
        }
      });

      pointsRef.current.geometry.attributes.color.needsUpdate = true;
    };

    useEffect(() => {
      updateParticleColors();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [settings.colorMode, settings.colorPreset, settings.customColor1, settings.customColor2, settings.colorVariation, settings.gradientDirection]);

    // ============ SHAPE / TEXTURE HELPERS ============
    function computePixelPerfectLockedSize(w: number, h: number) {
      const maxDim = Math.max(1, Math.max(w, h));
      const worldScale = 50 / maxDim; // must match pixelPointsToWorld()
      return worldScale * PIXEL_PERFECT_SIZE_FACTOR;
    }


    const createParticleTexture = (shape: ParticleShapeType): THREE.Texture => {
      const canvas = document.createElement("canvas");
      const size = 64;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");

      if (!ctx) return new THREE.Texture();

      ctx.clearRect(0, 0, size, size);

      if (shape === "sharp-circle") {
        ctx.fillStyle = "rgba(255, 255, 255, 1)";
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (shape === "fuzzy-circle") {
        const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
        gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
        gradient.addColorStop(0.5, "rgba(255, 255, 255, 0.8)");
        gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = "rgba(255, 255, 255, 1)";
        ctx.fillRect(0, 0, size, size);
      }

      const texture = new THREE.CanvasTexture(canvas);
      texture.needsUpdate = true;
      return texture;
    };

    const updateParticleShape = () => {
      if (!pointsRef.current) return;
      const material = pointsRef.current.material as THREE.PointsMaterial;
      if (material.map) material.map.dispose();
      material.map = createParticleTexture(settings.particleShape);
      material.needsUpdate = true;
    };

    useEffect(() => {
      if (pointsRef.current) updateParticleShape();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [settings.particleShape]);

    // ============ COORD EXTRACTION ============
    const IMAGE_REF_MAX_DIM = 120; // normalization reference (old behavior)
    const IMAGE_SAMPLE_MAX_DIM = 360; // higher-fidelity mask build
    const PIXEL_PERFECT_MAX_DIM = 256; // internal sampling resolution cap
    const PIXEL_PERFECT_SIZE_FACTOR = 0.92; // <= 1.0 to avoid overlap on the pixel grid
    const TEXT_REF_MAX_DIM = 200;
    const TEXT_SAMPLE_W = 360;
    const TEXT_SAMPLE_H = 260;

    const createDefaultLogoShape = (): WorldPointWithColor[] => {
      if (settings.renderMode === "pixel-perfect") {
        return createDefaultLogoShapePixelPerfect();
      }
      const canvas = document.createElement("canvas");
      canvas.width = TEXT_SAMPLE_W;
      canvas.height = TEXT_SAMPLE_H;

      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return [];

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // white background
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // black text
      ctx.fillStyle = "black";
      const fontSize = Math.round(36 * (TEXT_SAMPLE_W / 200));
      ctx.font = `bold ${fontSize}px Arial, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const lines = defaultTextRef.current.split("\n");
      const lineHeight = Math.round(40 * (TEXT_SAMPLE_H / 150));
      const startY = (canvas.height - (lines.length - 1) * lineHeight) / 2;

      lines.forEach((line, index) => {
        ctx.fillText(line, canvas.width / 2, startY + index * lineHeight);
      });

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

      const { edges, fill, width, height } = buildMaskAndCandidates(imageData, (r, g, b, a) => {
        if (a < 10) return false;
        return r < 128 && g < 128 && b < 128; // dark pixels
      });

      const density = particleDensityRef.current;
      const normalization = Math.pow(TEXT_REF_MAX_DIM / Math.max(TEXT_SAMPLE_W, TEXT_SAMPLE_H), 2);

      const seed = hashStringFNV1a(
        `text:${defaultTextRef.current}|d=${density.toFixed(2)}|s=${particleSizeRef.current.toFixed(2)}`
      );

      const chosenPx = selectNonOverlappingPoints({
        edges,
        fill,
        width,
        height,
        density,
        particleSizeWorld: particleSizeRef.current,
        seed,
        normalization,
      });

      // Default text: return positions without sampled colors (use preset colors)
      return pixelPointsToWorld(chosenPx, width, height).map((pos) => ({
        position: pos,
        sampledColor: undefined,
      }));
    };

    const extractCoordinates = (image: HTMLImageElement): WorldPointWithColor[] => {
      if (settings.renderMode === "pixel-perfect") {
        return extractCoordinatesPixelPerfect(image);
      }
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return [];

      const maxDim = IMAGE_SAMPLE_MAX_DIM;
      const scale = Math.min(maxDim / image.width, maxDim / image.height, 1);

      canvas.width = Math.max(1, Math.floor(image.width * scale));
      canvas.height = Math.max(1, Math.floor(image.height * scale));

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

      let imageData: ImageData;
      try {
        imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      } catch {
        return [];
      }

      // detect transparency quickly
      let hasTransparency = false;
      const d = imageData.data;
      for (let i = 3; i < d.length; i += 4 * 16) {
        if (d[i] < 250) {
          hasTransparency = true;
          break;
        }
      }

      const { edges, fill, width, height } = buildMaskAndCandidates(imageData, (r, g, b, a, bg) => {
        if (a < 24) return false;

        if (hasTransparency) {
          // transparent background logos
          return a > 40;
        }

        // non-transparent: treat "not background-like" as foreground
        const diff = colorDiffManhattan({ r, g, b }, bg);
        return diff > 60;
      });

      const density = particleDensityRef.current;
      const normalization = Math.pow(IMAGE_REF_MAX_DIM / IMAGE_SAMPLE_MAX_DIM, 2);

      const seed = hashStringFNV1a(
        `img:${image.width}x${image.height}|cw=${width}ch=${height}|d=${density.toFixed(2)}|s=${particleSizeRef.current.toFixed(2)}`
      );

      const chosenPx = selectNonOverlappingPoints({
        edges,
        fill,
        width,
        height,
        density,
        particleSizeWorld: particleSizeRef.current,
        seed,
        normalization,
      });

      return pixelPointsToWorldWithColor(chosenPx, width, height);
    };

    const extractCoordinatesPixelPerfect = (image: HTMLImageElement): WorldPointWithColor[] => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return [];

      // Apply pixel resolution to the max dimension (lower resolution = smaller canvas = fewer pixels)
      const resolution = clamp(pixelResolutionRef.current, 0.1, 1.0);
      const effectiveMaxDim = Math.max(32, Math.floor(PIXEL_PERFECT_MAX_DIM * resolution));

      const scale = Math.min(effectiveMaxDim / image.width, effectiveMaxDim / image.height, 1);
      canvas.width = Math.max(1, Math.floor(image.width * scale));
      canvas.height = Math.max(1, Math.floor(image.height * scale));

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

      let imageData: ImageData;
      try {
        imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      } catch {
        return [];
      }

      // build a foreground mask (same strategy you already use: transparency OR "not background-like")
      const { edges, fill, width, height } = buildMaskAndCandidates(imageData, (r, g, b, a, bg) => {
        if (a < 24) return false;

        // if alpha varies, prefer alpha-as-mask
        if (a < 250) return a > 40;

        // otherwise treat non-background as foreground
        const diff = colorDiffManhattan({ r, g, b }, bg);
        return diff > 60;
      });

      const pixels = edges.concat(fill); // every foreground pixel becomes a particle
      lastSampleDimsRef.current = { w: width, h: height };

      // lock size so particles don't overlap on the pixel grid
      pixelPerfectLockedSizeRef.current = computePixelPerfectLockedSize(width, height);

      return pixelPointsToWorldWithColor(pixels, width, height);
    };

    const createDefaultLogoShapePixelPerfect = (): WorldPointWithColor[] => {
      // Apply pixel resolution to the canvas size
      const resolution = clamp(pixelResolutionRef.current, 0.1, 1.0);
      const baseWidth = 320;
      const baseHeight = 240;

      const canvas = document.createElement("canvas");
      canvas.width = Math.max(32, Math.floor(baseWidth * resolution));
      canvas.height = Math.max(24, Math.floor(baseHeight * resolution));

      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return [];

      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "black";
      // Scale font size with resolution
      const fontSize = Math.max(12, Math.floor(64 * resolution));
      ctx.font = `bold ${fontSize}px Arial, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const lines = defaultTextRef.current.split("\n");
      const lineHeight = Math.max(16, Math.floor(72 * resolution));
      const startY = (canvas.height - (lines.length - 1) * lineHeight) / 2;

      lines.forEach((line, index) => {
        ctx.fillText(line, canvas.width / 2, startY + index * lineHeight);
      });

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const { edges, fill, width, height } = buildMaskAndCandidates(imageData, (r, g, b, a) => {
        if (a < 10) return false;
        return r < 128 && g < 128 && b < 128; // dark pixels are foreground
      });

      const pixels = edges.concat(fill);
      lastSampleDimsRef.current = { w: width, h: height };
      pixelPerfectLockedSizeRef.current = computePixelPerfectLockedSize(width, height);

      // Default text: return positions without sampled colors (use preset colors)
      return pixelPointsToWorld(pixels, width, height).map((pos) => ({
        position: pos,
        sampledColor: undefined,
      }));
    };


    // ============ PARTICLE SYSTEM ============
    const createParticleSystem = (worldPoints: WorldPointWithColor[]) => {
      if (!sceneRef.current) return;

      if (particlesRef.current.length > 0) {
        updateParticleTargets(worldPoints);
        return;
      }

      const particles: Particle[] = [];
      const geometry = new THREE.BufferGeometry();
      const positions = new Float32Array(worldPoints.length * 3);
      const colors = new Float32Array(worldPoints.length * 3);

      let minX = Infinity,
        maxX = -Infinity,
        minY = Infinity,
        maxY = -Infinity;
      worldPoints.forEach((wp) => {
        minX = Math.min(minX, wp.position.x);
        maxX = Math.max(maxX, wp.position.x);
        minY = Math.min(minY, wp.position.y);
        maxY = Math.max(maxY, wp.position.y);
      });
      const bounds = { minX, maxX, minY, maxY };

      const stops = getGradientStops();

      worldPoints.forEach((wp, i) => {
        const coord = wp.position;
        const baseAngle = Math.PI;
        const angleSpread = Math.PI * 0.3;
        const angle = baseAngle + (Math.random() - 0.5) * angleSpread;
        const distance = 80 + Math.random() * 40;

        const startPos = new THREE.Vector3(
          Math.cos(angle) * distance,
          Math.sin(angle) * distance,
          (Math.random() - 0.5) * 10
        );

        const colorIndex = calculateColorIndex(coord, i, worldPoints.length, bounds);

        particles.push({
          position: startPos.clone(),
          velocity: new THREE.Vector3(0, 0, 0),
          target: coord.clone(),
          originalTarget: coord.clone(),
          isSettled: false,
          initialDelay: Math.random() * 0.5 + (i / worldPoints.length) * 0.8,
          colorIndex,
          sampledColor: wp.sampledColor,
        });

        positions[i * 3] = startPos.x;
        positions[i * 3 + 1] = startPos.y;
        positions[i * 3 + 2] = startPos.z;

        // Use sampled color if in image-sampled mode and color is available
        if (settings.colorMode === "image-sampled" && wp.sampledColor) {
          colors[i * 3] = wp.sampledColor.r;
          colors[i * 3 + 1] = wp.sampledColor.g;
          colors[i * 3 + 2] = wp.sampledColor.b;
        } else {
          const baseColor = interpolateColor(stops, colorIndex);
          const hsl = { h: 0, s: 0, l: 0 };
          baseColor.getHSL(hsl);

          const variation = settings.colorVariation;
          hsl.h += (Math.random() - 0.5) * variation;
          hsl.s = Math.min(1, Math.max(0, hsl.s + (Math.random() - 0.5) * variation * 0.5));
          hsl.l = Math.min(1, Math.max(0, hsl.l + (Math.random() - 0.5) * variation * 0.3));

          const finalColor = new THREE.Color().setHSL(hsl.h, hsl.s, hsl.l);
          colors[i * 3] = finalColor.r;
          colors[i * 3 + 1] = finalColor.g;
          colors[i * 3 + 2] = finalColor.b;
        }
      });

      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      geometry.computeBoundingSphere();

      const initialMaterialSize =
        settings.renderMode === "pixel-perfect" ? getLockedPixelPerfectSize() : particleSizeRef.current;
      appliedMaterialSizeRef.current = initialMaterialSize;

      const material = new THREE.PointsMaterial({
        size: initialMaterialSize,
        vertexColors: true,
        blending: THREE.AdditiveBlending,
        transparent: true,
        opacity: 0.9,
        sizeAttenuation: true,
        map: createParticleTexture(settings.particleShape),
        depthWrite: false,
      });

      const points = new THREE.Points(geometry, material);
      sceneRef.current.add(points);
      pointsRef.current = points;
      particlesRef.current = particles;

      animationStartTimeRef.current = Date.now();
      animate();
    };

    const updateParticleTargets = (worldPoints: WorldPointWithColor[]) => {
      if (worldPoints.length === 0) return;

      setIsTransitioning(true);
      const particles = particlesRef.current;
      const currentCount = particles.length;
      const newCount = worldPoints.length;

      animationStartTimeRef.current = Date.now();

      let minX = Infinity,
        maxX = -Infinity,
        minY = Infinity,
        maxY = -Infinity;
      worldPoints.forEach((wp) => {
        minX = Math.min(minX, wp.position.x);
        maxX = Math.max(maxX, wp.position.x);
        minY = Math.min(minY, wp.position.y);
        maxY = Math.max(maxY, wp.position.y);
      });
      const bounds = { minX, maxX, minY, maxY };

      if (newCount > currentCount) {
        for (let i = currentCount; i < newCount; i++) {
          const wp = worldPoints[i];
          const coord = wp.position;
          const baseAngle = Math.PI;
          const angleSpread = Math.PI * 0.3;
          const angle = baseAngle + (Math.random() - 0.5) * angleSpread;
          const distance = 80 + Math.random() * 40;

          const startPos = new THREE.Vector3(
            Math.cos(angle) * distance,
            Math.sin(angle) * distance,
            (Math.random() - 0.5) * 10
          );

          particles.push({
            position: startPos.clone(),
            velocity: new THREE.Vector3(0, 0, 0),
            target: coord.clone(),
            originalTarget: coord.clone(),
            isSettled: false,
            initialDelay: Math.random() * 0.5 + (i / worldPoints.length) * 0.8,
            colorIndex: calculateColorIndex(coord, i, worldPoints.length, bounds),
            sampledColor: wp.sampledColor,
          });
        }
      } else if (newCount < currentCount) {
        particles.length = newCount;
      }

      for (let i = 0; i < Math.min(particles.length, worldPoints.length); i++) {
        const wp = worldPoints[i];
        particles[i].target = wp.position.clone();
        particles[i].originalTarget = wp.position.clone();
        particles[i].isSettled = false;
        particles[i].initialDelay = Math.random() * 0.5 + (i / worldPoints.length) * 0.8;
        particles[i].colorIndex = calculateColorIndex(wp.position, i, worldPoints.length, bounds);
        particles[i].sampledColor = wp.sampledColor;

        const baseAngle = Math.PI;
        const angleSpread = Math.PI * 0.3;
        const angle = baseAngle + (Math.random() - 0.5) * angleSpread;
        const distance = 80 + Math.random() * 40;

        particles[i].position.set(
          Math.cos(angle) * distance,
          Math.sin(angle) * distance,
          (Math.random() - 0.5) * 10
        );
        particles[i].velocity.set(0, 0, 0);
      }

      if (pointsRef.current) {
        const newPositions = new Float32Array(particles.length * 3);
        const newColors = new Float32Array(particles.length * 3);
        const stops = getGradientStops();

        particles.forEach((particle, i) => {
          newPositions[i * 3] = particle.position.x;
          newPositions[i * 3 + 1] = particle.position.y;
          newPositions[i * 3 + 2] = particle.position.z;

          // Use sampled color if in image-sampled mode and color is available
          if (settings.colorMode === "image-sampled" && particle.sampledColor) {
            newColors[i * 3] = particle.sampledColor.r;
            newColors[i * 3 + 1] = particle.sampledColor.g;
            newColors[i * 3 + 2] = particle.sampledColor.b;
          } else {
            const baseColor = interpolateColor(stops, particle.colorIndex);
            const hsl = { h: 0, s: 0, l: 0 };
            baseColor.getHSL(hsl);

            const variation = settings.colorVariation;
            hsl.h += (Math.random() - 0.5) * variation;
            hsl.s = Math.min(1, Math.max(0, hsl.s + (Math.random() - 0.5) * variation * 0.5));
            hsl.l = Math.min(1, Math.max(0, hsl.l + (Math.random() - 0.5) * variation * 0.3));

            const finalColor = new THREE.Color().setHSL(hsl.h, hsl.s, hsl.l);
            newColors[i * 3] = finalColor.r;
            newColors[i * 3 + 1] = finalColor.g;
            newColors[i * 3 + 2] = finalColor.b;
          }
        });

        pointsRef.current.geometry.setAttribute("position", new THREE.BufferAttribute(newPositions, 3));
        pointsRef.current.geometry.setAttribute("color", new THREE.BufferAttribute(newColors, 3));
        pointsRef.current.geometry.computeBoundingSphere();
      }

      updateParticleColors();
      // ensure material size matches the current mode
      syncMaterialSizeToMode();
      setTimeout(() => setIsTransitioning(false), 3000);
    };

    const loadDefaultLogo = () => {
      const coordinates = createDefaultLogoShape();
      createParticleSystem(coordinates);
    };

    const resetToDefault = () => {
      currentImageRef.current = null;
      const coordinates = createDefaultLogoShape();
      updateParticleTargets(coordinates);
      setCurrentLogo("default");
      onImageChange?.(false);
    };

    const rebuildFromCurrentSource = () => {
      // rebuild targets using *current* particle size + density refs
      if (currentLogo === "custom" && currentImageRef.current) {
        const coordinates = extractCoordinates(currentImageRef.current);
        if (coordinates.length > 0) updateParticleTargets(coordinates);
        return;
      }
      const coordinates = createDefaultLogoShape();
      updateParticleTargets(coordinates);
    };

    // ============ Particle size rule: never overlap ============
    useEffect(() => {
      particleSizeRef.current = settings.particleSize;

      // In pixel-perfect mode, the size is locked to the pixel grid.
      if (settings.renderMode === "pixel-perfect") {
        syncMaterialSizeToMode();
        return;
      }

      const desired = settings.particleSize;
      const applied = appliedMaterialSizeRef.current;

      const shouldIncrease = desired > applied + 1e-6;

      // If size is decreasing, it's always safe to apply immediately.
      if (!shouldIncrease) {
        applyMaterialSize(desired);
        return;
      }

      // If increasing: do NOT apply immediately (prevents overlap frames).
      // Rebuild after a short debounce, then apply the larger size.
      if (pendingSizeRebuildTimerRef.current) window.clearTimeout(pendingSizeRebuildTimerRef.current);
      if (particlesRef.current.length === 0) return;

      pendingSizeRebuildTimerRef.current = window.setTimeout(() => {
        rebuildFromCurrentSource();
        // rebuildFromCurrentSource -> updateParticleTargets -> syncMaterialSizeToMode
      }, 180);

      return () => {
        if (pendingSizeRebuildTimerRef.current) window.clearTimeout(pendingSizeRebuildTimerRef.current);
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [settings.particleSize, settings.renderMode]);

    // When switching modes (adaptive <-> pixel-perfect), rebuild the targets to match.
    useEffect(() => {
      if (!renderModeDidMountRef.current) {
        renderModeDidMountRef.current = true;
        return;
      }

      if (pendingSizeRebuildTimerRef.current) {
        window.clearTimeout(pendingSizeRebuildTimerRef.current);
        pendingSizeRebuildTimerRef.current = null;
      }

      if (particlesRef.current.length === 0) return;
      rebuildFromCurrentSource();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [settings.renderMode]);

    // Track if pixel resolution did mount (to avoid rebuilding on first mount)
    const pixelResolutionDidMountRef = useRef(false);

    // When pixel resolution changes in pixel-perfect mode, rebuild the targets.
    useEffect(() => {
      if (!pixelResolutionDidMountRef.current) {
        pixelResolutionDidMountRef.current = true;
        return;
      }

      // Only matters in pixel-perfect mode
      if (settings.renderMode !== "pixel-perfect") return;
      if (particlesRef.current.length === 0) return;

      rebuildFromCurrentSource();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [settings.pixelResolution]);

    // ============ ANIMATION LOOP ============
    const animate = () => {
      if (!rendererRef.current || !sceneRef.current || !cameraRef.current || !pointsRef.current) return;

      const particles = particlesRef.current;
      if (particles.length === 0) {
        animationFrameRef.current = requestAnimationFrame(animate);
        return;
      }

      const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
      const mouseWorld = mouseRef.current;

      const currentInteractionRadius = interactionRadiusRef.current;
      const currentSnappiness = snappinessRef.current;
      const currentFlyInSpeed = flyInSpeedRef.current;

      const VELOCITY_THRESHOLD = 0.01;
      const SETTLING_DISTANCE = 0.1;

      const elapsedTime = (Date.now() - animationStartTimeRef.current) / 1000;

      particles.forEach((particle, i) => {
        const distanceToMouse = particle.position.distanceTo(mouseWorld);
        const distanceToTarget = particle.position.distanceTo(particle.target);

        const shouldAnimate = elapsedTime > particle.initialDelay;

        if (shouldAnimate) {
          if (distanceToMouse < currentInteractionRadius) {
            const repulsionStrength = 1 - distanceToMouse / currentInteractionRadius;
            const repulsionForce = new THREE.Vector3()
              .subVectors(particle.position, mouseWorld)
              .normalize()
              .multiplyScalar(repulsionStrength * 0.8);
            particle.velocity.add(repulsionForce);
            particle.isSettled = false;
          }

          const timeSinceStart = elapsedTime - particle.initialDelay;
          const isFlyingIn = timeSinceStart < 3.0;

          if (isFlyingIn) {
            const lerpFactor = currentFlyInSpeed + (timeSinceStart / 3.0) * 0.02;
            particle.position.lerp(particle.target, lerpFactor);
            particle.velocity.set(0, 0, 0);
          } else {
            const toTarget = new THREE.Vector3().subVectors(particle.target, particle.position);
            toTarget.multiplyScalar(currentSnappiness);
            particle.velocity.add(toTarget);

            const dampeningFactor = particle.isSettled ? 0.8 : 0.88;
            particle.velocity.multiplyScalar(dampeningFactor);

            const maxVelocity = 2.0;
            if (particle.velocity.length() > maxVelocity) {
              particle.velocity.normalize().multiplyScalar(maxVelocity);
            }

            particle.position.add(particle.velocity);
          }

          if (particle.velocity.length() < VELOCITY_THRESHOLD && distanceToTarget < SETTLING_DISTANCE) {
            particle.isSettled = true;
            particle.position.copy(particle.target);
            particle.velocity.set(0, 0, 0);
          }
        }

        const base = i * 3;
        if (base + 2 < positions.length) {
          positions[base] = particle.position.x;
          positions[base + 1] = particle.position.y;
          positions[base + 2] = particle.position.z;
        }
      });

      pointsRef.current.geometry.attributes.position.needsUpdate = true;
      rendererRef.current.render(sceneRef.current, cameraRef.current);
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    // ============ INIT THREE ============
    useEffect(() => {
      if (!canvasRef.current) return;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(settings.backgroundColor);
      sceneRef.current = scene;

      const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
      camera.position.z = 50;
      cameraRef.current = camera;

      const renderer = new THREE.WebGLRenderer({
        canvas: canvasRef.current,
        antialias: true,
        alpha: true,
      });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      rendererRef.current = renderer;

      scene.add(new THREE.AmbientLight(0xffffff, 0.5));

      const handleResize = () => {
        if (!cameraRef.current || !rendererRef.current) return;
        cameraRef.current.aspect = window.innerWidth / window.innerHeight;
        cameraRef.current.updateProjectionMatrix();
        rendererRef.current.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        rendererRef.current.setSize(window.innerWidth, window.innerHeight);
      };
      window.addEventListener("resize", handleResize);

      loadDefaultLogo();

      return () => {
        window.removeEventListener("resize", handleResize);
        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        renderer.dispose();
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Mouse tracking
    useEffect(() => {
      const handleMouseMove = (event: MouseEvent) => {
        if (!cameraRef.current) return;

        const x = (event.clientX / window.innerWidth) * 2 - 1;
        const y = -(event.clientY / window.innerHeight) * 2 + 1;

        const vector = new THREE.Vector3(x, y, 0.5);
        vector.unproject(cameraRef.current);

        const dir = vector.sub(cameraRef.current.position).normalize();
        const distance = -cameraRef.current.position.z / dir.z;
        const worldPos = cameraRef.current.position.clone().add(dir.multiplyScalar(distance));

        mouseRef.current.copy(worldPos);
      };

      window.addEventListener("mousemove", handleMouseMove);
      return () => window.removeEventListener("mousemove", handleMouseMove);
    }, []);

    // ============ IMPERATIVE API ============
    useImperativeHandle(ref, () => ({
      setImage: (image: HTMLImageElement) => {
        currentImageRef.current = image;
        const coordinates = extractCoordinates(image);
        if (coordinates.length > 0) {
          if (particlesRef.current.length === 0) createParticleSystem(coordinates);
          else updateParticleTargets(coordinates);
          setCurrentLogo("custom");
          onImageChange?.(true);
        }
      },
      setImageFromUrl: async (url: string) => {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.onload = () => {
            currentImageRef.current = img;
            const coordinates = extractCoordinates(img);
            if (coordinates.length > 0) {
              if (particlesRef.current.length === 0) createParticleSystem(coordinates);
              else updateParticleTargets(coordinates);
              setCurrentLogo("custom");
              onImageChange?.(true);
            }
            resolve();
          };
          img.onerror = reject;
          img.src = url;
        });
      },
      reset: () => {
        resetToDefault();
      },
      triggerFlyIn: () => {
        animationStartTimeRef.current = Date.now();
        particlesRef.current.forEach((particle, i) => {
          particle.isSettled = false;
          particle.initialDelay = Math.random() * 0.5 + (i / particlesRef.current.length) * 0.8;

          const baseAngle = Math.PI;
          const angleSpread = Math.PI * 0.3;
          const angle = baseAngle + (Math.random() - 0.5) * angleSpread;
          const distance = 80 + Math.random() * 40;

          particle.position.set(
            Math.cos(angle) * distance,
            Math.sin(angle) * distance,
            (Math.random() - 0.5) * 10
          );
          particle.velocity.set(0, 0, 0);
        });
        setIsTransitioning(true);
        setTimeout(() => setIsTransitioning(false), 3000);
      },
      rebuildFromCurrentSource,
    }));

    return (
      <div className={`relative w-full h-screen overflow-hidden ${className}`}>
        <canvas ref={canvasRef} className="absolute inset-0" />
      </div>
    );
  }
);

ParticleCanvasEngine.displayName = "ParticleCanvasEngine";

export default ParticleCanvasEngine;
