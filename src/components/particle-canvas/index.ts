// "C:\Users\Dylan\scratch\react-playground\modules\particle-canvas\index.ts"

// =============================================================================
// Particle Canvas Module - Public API
// =============================================================================
// Import from "@/modules/particle-canvas" not from internal paths

// Main Components
export { default as ParticleCanvas } from "./components/ParticleCanvas"
export type { ParticleCanvasProps, ParticleCanvasRef } from "./components/ParticleCanvas"

export { default as ParticleCanvasEngine } from "./components/ParticleCanvasEngine"
export type {
  Particle,
  ParticleShapeType,
  ColorPreset,
  GradientDirection,
  GradientStop,
  ParticleCanvasSettings,
  ParticleCanvasEngineRef,
  ParticleCanvasEngineProps,
} from "./components/ParticleCanvasEngine"

export { default as ParticleCanvasControls } from "./components/ParticleCanvasControls"
export type { ParticleCanvasControlsProps } from "./components/ParticleCanvasControls"
