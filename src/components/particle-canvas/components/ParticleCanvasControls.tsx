// "C:\Users\Dylan\scratch\react-playground\modules\particle-canvas\components\ParticleCanvasControls.tsx"
"use client";

import React from "react";
import {
  Upload,
  RefreshCw,
  Settings,
  ChevronRight,
  ChevronLeft,
  Palette,
  Layers,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";

import type {
  ColorMode,
  ColorPreset,
  GradientDirection,
  ParticleCanvasSettings,
  ParticleShapeType,
  RenderMode,
} from "./ParticleCanvasEngine";

export type ParticleCanvasControlsProps = {
  settings: ParticleCanvasSettings;
  onChange: (patch: Partial<ParticleCanvasSettings>) => void;

  // panel state
  isPanelOpen: boolean;
  setIsPanelOpen: (open: boolean) => void;

  // upload / reset
  isLoading?: boolean;
  error?: string;
  hasCustomImage: boolean;
  onUploadClick: () => void;
  onResetToDefault: () => void;
  onApplyDensity: () => void;

  // reset settings
  onResetControls: () => void;

  // optional: show a tiny status line inside the panel
  isTransitioning?: boolean;
};

function getSnappinessLabel(value: number): string {
  if (value <= 0.03) return "Slow";
  if (value <= 0.06) return "Medium";
  if (value <= 0.1) return "Fast";
  return "Very Fast";
}

function getFlyInSpeedLabel(value: number): string {
  if (value <= 0.01) return "Very Slow";
  if (value <= 0.02) return "Slow";
  if (value <= 0.04) return "Medium";
  if (value <= 0.07) return "Fast";
  return "Very Fast";
}

function getParticleDensityLabel(value: number): string {
  if (value <= 0.5) return "Low";
  if (value <= 1.0) return "Medium";
  if (value <= 1.5) return "High";
  return "Ultra";
}

function getPixelResolutionLabel(value: number): string {
  if (value <= 0.25) return "Very Low";
  if (value <= 0.5) return "Low";
  if (value <= 0.75) return "Medium";
  return "Full";
}

function getRenderModeLabel(value: RenderMode): string {
  return value === "pixel-perfect" ? "Pixel-perfect" : "Adaptive";
}

function getColorModeLabel(value: ColorMode): string {
  return value === "image-sampled" ? "Image-Sampled" : "Preset Gradient";
}

function gradientPreviewFromSettings(settings: ParticleCanvasSettings) {
  const { colorPreset, customColor1, customColor2 } = settings;

  const presetMap: Record<ColorPreset, { color: string; position: number }[]> = {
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
      { color: customColor1, position: 0 },
      { color: customColor2, position: 1 },
    ],
  };

  const stops = colorPreset === "custom" ? presetMap.custom : presetMap[colorPreset];
  const gradientString = stops.map((s) => `${s.color} ${s.position * 100}%`).join(", ");
  return `linear-gradient(to right, ${gradientString})`;
}

function SectionHeader({
  icon,
  title,
}: {
  icon: React.ReactNode;
  title: string;
}) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      <Label className="text-sm font-medium text-gray-300">{title}</Label>
    </div>
  );
}

function HelpTip({
  children,
  tip,
  side = "left",
  align = "center",
}: {
  children: React.ReactNode;
  tip: React.ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side={side} align={align} className="max-w-[260px]">
        <div className="text-xs leading-relaxed space-y-1">{tip}</div>
      </TooltipContent>
    </Tooltip>
  );
}

export default function ParticleCanvasControls(props: ParticleCanvasControlsProps) {
  const {
    settings,
    onChange,
    isPanelOpen,
    setIsPanelOpen,
    isLoading = false,
    error = "",
    hasCustomImage,
    onUploadClick,
    onResetToDefault,
    onApplyDensity,
    onResetControls,
  } = props;

  const isPixelPerfect = settings.renderMode === "pixel-perfect";
  const isImageSampled = settings.colorMode === "image-sampled";

  return (
    <TooltipProvider delayDuration={200}>
      <>
        <div
          className={`fixed top-0 right-0 h-full bg-black/80 backdrop-blur-sm border-l border-gray-700 transition-transform duration-300 z-20 ${
            isPanelOpen ? "translate-x-0" : "translate-x-full"
          }`}
          style={{ width: "320px" }}
        >
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <HelpTip
                side="left"
                tip={
                  <>
                    <p className="font-medium text-white">Controls Panel</p>
                    <p className="text-gray-300">
                      Adjust particle visuals, colors, and interaction behavior.
                    </p>
                  </>
                }
              >
                <div className="flex items-center gap-2 cursor-default">
                  <Settings className="w-5 h-5 text-blue-400" />
                  <h2 className="text-lg font-semibold text-white">Controls</h2>
                </div>
              </HelpTip>

              <HelpTip
                side="left"
                tip={<p>Collapse the panel to see more of the canvas.</p>}
              >
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsPanelOpen(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </HelpTip>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Logo */}
              <div className="space-y-3">
                <SectionHeader
                  icon={<Upload className="w-4 h-4 text-blue-400" />}
                  title="Logo"
                />

                <div className="space-y-2">
                  <HelpTip
                    side="left"
                    tip={
                      <>
                        <p className="text-white font-medium">Upload Logo</p>
                        <p className="text-gray-300">
                          Upload a PNG/JPG/SVG to convert it into particles.
                        </p>
                        <p className="text-gray-300">
                          Best results: high contrast + transparent background.
                        </p>
                      </>
                    }
                  >
                    <Button
                      onClick={onUploadClick}
                      disabled={isLoading}
                      className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      {isLoading ? "Processing..." : "Upload Logo"}
                    </Button>
                  </HelpTip>

                  {hasCustomImage && (
                    <HelpTip
                      side="left"
                      tip={
                        <>
                          <p className="text-white font-medium">Reset Logo</p>
                          <p className="text-gray-300">
                            Revert back to the default text logo.
                          </p>
                        </>
                      }
                    >
                      <Button
                        onClick={onResetToDefault}
                        variant="outline"
                        className="w-full bg-gray-800 border-gray-700 hover:bg-gray-700 text-white"
                      >
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Reset Logo to Default
                      </Button>
                    </HelpTip>
                  )}
                </div>

                {error && (
                  <div className="bg-red-500/20 border border-red-500/50 rounded-lg px-3 py-2">
                    <p className="text-xs text-red-300">{error}</p>
                  </div>
                )}
              </div>

              <div className="border-t border-gray-700" />

              {/* Colors */}
              <div className="space-y-4">
                <SectionHeader
                  icon={<Palette className="w-4 h-4 text-blue-400" />}
                  title="Colors"
                />

                {/* Color Mode Selector */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs text-gray-400">Color Mode</Label>
                    <HelpTip
                      side="left"
                      tip={
                        <>
                          <p className="text-white font-medium">Color Mode</p>
                          <p className="text-gray-300">
                            Preset: Use gradient palettes to color particles.
                          </p>
                          <p className="text-gray-300">
                            Image-sampled: Each particle takes its color from the uploaded image.
                          </p>
                        </>
                      }
                    >
                      <span className="text-xs text-gray-500 underline decoration-dotted cursor-help">
                        ?
                      </span>
                    </HelpTip>
                  </div>

                  <Select
                    value={settings.colorMode}
                    onValueChange={(value: ColorMode) => onChange({ colorMode: value })}
                    disabled={!hasCustomImage}
                  >
                    <SelectTrigger className={`w-full bg-gray-800 border-gray-700 text-white ${!hasCustomImage ? "opacity-50" : ""}`}>
                      <SelectValue>{getColorModeLabel(settings.colorMode)}</SelectValue>
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-700">
                      <SelectItem value="preset" className="text-white hover:bg-gray-700">
                        Preset Gradient
                      </SelectItem>
                      <SelectItem value="image-sampled" className="text-white hover:bg-gray-700">
                        Image-Sampled
                      </SelectItem>
                    </SelectContent>
                  </Select>

                  {!hasCustomImage && (
                    <p className="text-xs text-gray-500">
                      Upload an image to enable image-sampled colors.
                    </p>
                  )}
                </div>

                {/* Gradient Preview */}
                {isImageSampled ? (
                  <div className="h-8 rounded-lg border border-gray-600 bg-gray-700 flex items-center justify-center">
                    <span className="text-xs text-gray-400">Using image colors</span>
                  </div>
                ) : (
                  <HelpTip
                    side="left"
                    tip={
                      <>
                        <p className="text-white font-medium">Color Preview</p>
                        <p className="text-gray-300">
                          This preview reflects your current color preset + direction.
                        </p>
                      </>
                    }
                  >
                    <div
                      className="h-8 rounded-lg border border-gray-600"
                      style={{ background: gradientPreviewFromSettings(settings) }}
                    />
                  </HelpTip>
                )}

                <div className={`space-y-2 ${isImageSampled ? "opacity-50" : ""}`}>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="color-preset" className="text-xs text-gray-400">
                      Colors Preset
                    </Label>
                    <HelpTip
                      side="left"
                      tip={
                        <>
                          <p className="text-white font-medium">Preset</p>
                          <p className="text-gray-300">
                            Picks a palette used to color your particles.
                          </p>
                        </>
                      }
                    >
                      <span className="text-xs text-gray-500 underline decoration-dotted cursor-help">
                        ?
                      </span>
                    </HelpTip>
                  </div>

                  <Select
                    value={settings.colorPreset}
                    onValueChange={(value: ColorPreset) => onChange({ colorPreset: value })}
                    disabled={isImageSampled}
                  >
                    <HelpTip
                      side="left"
                      tip={
                        <>
                          <p className="text-white font-medium">Choose a preset</p>
                          <p className="text-gray-300">
                            Use Custom to pick exact start/end colors.
                          </p>
                        </>
                      }
                    >
                      <SelectTrigger className={`w-full bg-gray-800 border-gray-700 text-white ${isImageSampled ? "cursor-not-allowed" : ""}`}>
                        <SelectValue />
                      </SelectTrigger>
                    </HelpTip>

                    <SelectContent className="bg-gray-800 border-gray-700">
                      <SelectItem value="ocean" className="text-white hover:bg-gray-700">
                        Ocean
                      </SelectItem>
                      <SelectItem value="sunset" className="text-white hover:bg-gray-700">
                        Sunset
                      </SelectItem>
                      <SelectItem value="forest" className="text-white hover:bg-gray-700">
                        Forest
                      </SelectItem>
                      <SelectItem value="purple" className="text-white hover:bg-gray-700">
                        Purple
                      </SelectItem>
                      <SelectItem value="fire" className="text-white hover:bg-gray-700">
                        Fire
                      </SelectItem>
                      <SelectItem value="rainbow" className="text-white hover:bg-gray-700">
                        Rainbow
                      </SelectItem>
                      <SelectItem value="monochrome" className="text-white hover:bg-gray-700">
                        Monochrome
                      </SelectItem>
                      <SelectItem value="custom" className="text-white hover:bg-gray-700">
                        Custom
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {settings.colorPreset === "custom" && !isImageSampled && (
                  <div className="space-y-3 p-3 bg-gray-800/50 rounded-lg">
                    <HelpTip
                      side="left"
                      tip={
                        <>
                          <p className="text-white font-medium">Custom Gradient</p>
                          <p className="text-gray-300">
                            Pick exact start/end colors for particles.
                          </p>
                        </>
                      }
                    >
                      <div className="flex gap-3">
                        <div className="flex-1 space-y-1">
                          <Label className="text-xs text-gray-400">Start</Label>
                          <div className="flex gap-2">
                            <input
                              type="color"
                              value={settings.customColor1}
                              onChange={(e) => onChange({ customColor1: e.target.value })}
                              className="w-10 h-10 rounded cursor-pointer border border-gray-600"
                            />
                            <input
                              type="text"
                              value={settings.customColor1}
                              onChange={(e) => onChange({ customColor1: e.target.value })}
                              className="flex-1 bg-gray-700 border border-gray-600 rounded px-2 text-sm text-white"
                            />
                          </div>
                        </div>
                        <div className="flex-1 space-y-1">
                          <Label className="text-xs text-gray-400">End</Label>
                          <div className="flex gap-2">
                            <input
                              type="color"
                              value={settings.customColor2}
                              onChange={(e) => onChange({ customColor2: e.target.value })}
                              className="w-10 h-10 rounded cursor-pointer border border-gray-600"
                            />
                            <input
                              type="text"
                              value={settings.customColor2}
                              onChange={(e) => onChange({ customColor2: e.target.value })}
                              className="flex-1 bg-gray-700 border border-gray-600 rounded px-2 text-sm text-white"
                            />
                          </div>
                        </div>
                      </div>
                    </HelpTip>
                  </div>
                )}

                <div className={`space-y-2 ${isImageSampled ? "opacity-50" : ""}`}>
                  <div className="flex items-center justify-between">
                    <Label className="text-xs text-gray-400">Gradient Direction</Label>
                    <HelpTip
                      side="left"
                      tip={
                        <>
                          <p className="text-white font-medium">Direction</p>
                          <p className="text-gray-300">
                            Controls how the gradient is applied across the particle field.
                          </p>
                        </>
                      }
                    >
                      <span className="text-xs text-gray-500 underline decoration-dotted cursor-help">
                        ?
                      </span>
                    </HelpTip>
                  </div>

                  <Select
                    value={settings.gradientDirection}
                    onValueChange={(value: GradientDirection) =>
                      onChange({ gradientDirection: value })
                    }
                    disabled={isImageSampled}
                  >
                    <HelpTip
                      side="left"
                      tip={<p>Try Random for a more "sparkly" distribution.</p>}
                    >
                      <SelectTrigger className={`w-full bg-gray-800 border-gray-700 text-white ${isImageSampled ? "cursor-not-allowed" : ""}`}>
                        <SelectValue />
                      </SelectTrigger>
                    </HelpTip>

                    <SelectContent className="bg-gray-800 border-gray-700">
                      <SelectItem value="horizontal" className="text-white hover:bg-gray-700">
                        Horizontal
                      </SelectItem>
                      <SelectItem value="vertical" className="text-white hover:bg-gray-700">
                        Vertical
                      </SelectItem>
                      <SelectItem value="radial" className="text-white hover:bg-gray-700">
                        Radial
                      </SelectItem>
                      <SelectItem value="random" className="text-white hover:bg-gray-700">
                        Random
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <HelpTip
                  side="left"
                  tip={
                    <>
                      <p className="text-white font-medium">Color Variation</p>
                      <p className="text-gray-300">
                        Adds per-particle randomness so the gradient isn't perfectly uniform.
                      </p>
                    </>
                  }
                >
                  <div className={`space-y-2 ${isImageSampled ? "opacity-50" : ""}`}>
                    <div className="flex items-center justify-between">
                      <Label className="text-xs text-gray-400">Variation</Label>
                      <span className="text-xs text-gray-500">
                        {Math.round(settings.colorVariation * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="0.5"
                      step="0.05"
                      value={settings.colorVariation}
                      onChange={(e) => onChange({ colorVariation: Number(e.target.value) })}
                      disabled={isImageSampled}
                      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                    />
                  </div>
                </HelpTip>
              </div>

              <div className="border-t border-gray-700" />

              {/* Particle Display */}
              <div className="space-y-4">
                <SectionHeader
                  icon={<Layers className="w-4 h-4 text-blue-400" />}
                  title="Particle Display"
                />

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs text-gray-400">Render Mode</Label>
                    <HelpTip
                      side="left"
                      tip={
                        <>
                          <p className="text-white font-medium">Render Mode</p>
                          <p className="text-gray-300">
                            Adaptive samples points with smart edge + fill to stay recognizable at low counts.
                          </p>
                          <p className="text-gray-300">
                            Pixel-perfect places a particle on every sampled pixel (size locked).
                          </p>
                        </>
                      }
                    >
                      <span className="text-xs text-gray-500 underline decoration-dotted cursor-help">?</span>
                    </HelpTip>
                  </div>

                  <Select
                    value={settings.renderMode}
                    onValueChange={(value: RenderMode) => onChange({ renderMode: value })}
                  >
                    <SelectTrigger className="w-full bg-gray-800 border-gray-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-700">
                      <SelectItem value="adaptive" className="text-white hover:bg-gray-700">
                        {getRenderModeLabel("adaptive")}
                      </SelectItem>
                      <SelectItem value="pixel-perfect" className="text-white hover:bg-gray-700">
                        {getRenderModeLabel("pixel-perfect")}
                      </SelectItem>
                    </SelectContent>
                  </Select>

                  {isPixelPerfect && (
                    <div className="text-xs text-gray-400 leading-relaxed">
                      Pixel-perfect ignores density and locks particle size so dots never overlap.
                    </div>
                  )}
                </div>

                {isPixelPerfect && (
                  <HelpTip
                    side="left"
                    tip={
                      <>
                        <p className="text-white font-medium">Pixel Resolution</p>
                        <p className="text-gray-300">
                          Controls how many pixels become particles. Lower values use fewer particles
                          while maintaining the pixel-perfect aesthetic.
                        </p>
                        <p className="text-gray-300">
                          Full resolution places a particle at every foreground pixel.
                        </p>
                      </>
                    }
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs text-gray-400">Pixel Resolution</Label>
                        <span className="text-xs text-gray-500">
                          {getPixelResolutionLabel(settings.pixelResolution)}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0.1"
                        max="1.0"
                        step="0.05"
                        value={settings.pixelResolution}
                        onChange={(e) => onChange({ pixelResolution: Number(e.target.value) })}
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                      />
                    </div>
                  </HelpTip>
                )}

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs text-gray-400">Shape</Label>
                    <HelpTip
                      side="left"
                      tip={
                        <>
                          <p className="text-white font-medium">Particle Shape</p>
                          <p className="text-gray-300">
                            Sharp looks crisp, fuzzy looks soft/glowy.
                          </p>
                        </>
                      }
                    >
                      <span className="text-xs text-gray-500 underline decoration-dotted cursor-help">
                        ?
                      </span>
                    </HelpTip>
                  </div>

                  <Select
                    value={settings.particleShape}
                    onValueChange={(value: ParticleShapeType) =>
                      onChange({ particleShape: value })
                    }
                  >
                    <SelectTrigger className="w-full bg-gray-800 border-gray-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-700">
                      <SelectItem value="sharp-circle" className="text-white hover:bg-gray-700">
                        Sharp Circle
                      </SelectItem>
                      <SelectItem value="fuzzy-circle" className="text-white hover:bg-gray-700">
                        Fuzzy Circle
                      </SelectItem>
                      <SelectItem value="square" className="text-white hover:bg-gray-700">
                        Square
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <HelpTip
                  side="left"
                  tip={
                    <>
                      <p className="text-white font-medium">Particle Size</p>
                      <p className="text-gray-300">
                        Visual size of each particle (not the total count).
                      </p>
                      <p className="text-gray-300">
                        In Pixel-perfect mode this is locked to the pixel grid.
                      </p>
                    </>
                  }
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs text-gray-400">Particle Size</Label>
                      <span className="text-xs text-gray-500">
                        {isPixelPerfect ? "Locked" : settings.particleSize.toFixed(1)}
                      </span>
                    </div>
                    
                    <input
                      type="range"
                      min="0.5"
                      max="3.0"
                      step="0.1"
                      value={settings.particleSize}
                      onChange={(e) => onChange({ particleSize: Number(e.target.value) })}
                      disabled={isPixelPerfect}
                      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                    />
                  </div>
                </HelpTip>

                <div className="space-y-2">
                  <HelpTip
                    side="left"
                    tip={
                      <>
                        <p className="text-white font-medium">Density</p>
                        <p className="text-gray-300">
                          {isPixelPerfect
                            ? "Pixel-perfect uses one particle per pixel; density is ignored."
                            : "Changes how many particles are used. Press “Apply density” to rebuild."}
                        </p>
                      </>
                    }
                  >
                    <div className="flex items-center justify-between">
                      <Label className="text-xs text-gray-400">Density</Label>
                      <span className="text-xs text-gray-500">
                        {isPixelPerfect
                          ? "Locked"
                          : getParticleDensityLabel(settings.particleDensity)}
                      </span>
                    </div>
                  </HelpTip>

                  <input
                    type="range"
                    min="0.3"
                    max="2.0"
                    step="0.1"
                    value={settings.particleDensity}
                    onChange={(e) => onChange({ particleDensity: Number(e.target.value) })}
                    disabled={isPixelPerfect}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                  />

                  <HelpTip
                    side="left"
                    tip={
                      <>
                        <p className="text-white font-medium">Apply Density</p>
                        <p className="text-gray-300">
                          {isPixelPerfect
                            ? "Rebuilds particles for the current render mode (pixel-perfect)."
                            : "Rebuilds the particle set using the current density value."}
                        </p>
                      </>
                    }
                  >
                    <Button
                      onClick={onApplyDensity}
                      variant="outline"
                      size="sm"
                      className="w-full bg-gray-800 border-gray-700 hover:bg-gray-700 text-white"
                    >
                      {isPixelPerfect ? "Rebuild particles" : "Apply density"}
                    </Button>
                  </HelpTip>
                </div>
              </div>

              <div className="border-t border-gray-700" />

              {/* Particle Interaction */}
              <div className="space-y-4">
                <SectionHeader
                  icon={<Zap className="w-4 h-4 text-blue-400" />}
                  title="Particle Interaction"
                />

                <HelpTip
                  side="left"
                  tip={
                    <>
                      <p className="text-white font-medium">Fly-in Speed</p>
                      <p className="text-gray-300">
                        How quickly particles move toward their target positions when a logo is uploaded.
                      </p>
                    </>
                  }
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs text-gray-400">Fly-in Speed</Label>
                      <span className="text-xs text-gray-500">
                        {getFlyInSpeedLabel(settings.flyInSpeed)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0.005"
                      max="0.1"
                      step="0.005"
                      value={settings.flyInSpeed}
                      onChange={(e) => onChange({ flyInSpeed: Number(e.target.value) })}
                      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                    />
                  </div>
                </HelpTip>

                <HelpTip
                  side="left"
                  tip={
                    <>
                      <p className="text-white font-medium">Interaction Radius</p>
                      <p className="text-gray-300">
                        The distance from the cursor that can push particles.
                      </p>
                    </>
                  }
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs text-gray-400">Interaction Radius</Label>
                      <span className="text-xs text-gray-500">
                        {settings.interactionRadius}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="30"
                      step="1"
                      value={settings.interactionRadius}
                      onChange={(e) =>
                        onChange({ interactionRadius: Number(e.target.value) })
                      }
                      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                    />
                  </div>
                </HelpTip>

                <HelpTip
                  side="left"
                  tip={
                    <>
                      <p className="text-white font-medium">Snappiness</p>
                      <p className="text-gray-300">
                        How strongly particles “snap back” after being displaced.
                      </p>
                    </>
                  }
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs text-gray-400">Snappiness</Label>
                      <span className="text-xs text-gray-500">
                        {getSnappinessLabel(settings.snappiness)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0.01"
                      max="0.15"
                      step="0.01"
                      value={settings.snappiness}
                      onChange={(e) => onChange({ snappiness: Number(e.target.value) })}
                      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                    />
                  </div>
                </HelpTip>
              </div>

              <div className="border-t border-gray-700" />

              <HelpTip
                side="left"
                tip={
                  <>
                    <p className="text-white font-medium">Restore to Default</p>
                    <p className="text-gray-300">
                      Resets all sliders/selects back to your initial defaults.
                    </p>
                  </>
                }
              >
                <div className="space-y-2">
                  <Button
                    onClick={onResetControls}
                    variant="outline"
                    className="w-full bg-gray-800 border-gray-700 hover:bg-gray-700 text-white"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Restore to default
                  </Button>
                </div>
              </HelpTip>
            </div>
          </div>
        </div>

        {/* collapsed button */}
        {!isPanelOpen && (
          <HelpTip
            side="left"
            tip={<p>Open the controls panel.</p>}
          >
            <Button
              onClick={() => setIsPanelOpen(true)}
              className="fixed top-6 right-6 z-20 bg-black/80 backdrop-blur-sm border border-gray-700 hover:bg-black/90"
              size="sm"
            >
              <ChevronLeft className="w-5 h-5 mr-2" />
              Controls
            </Button>
          </HelpTip>
        )}
      </>
    </TooltipProvider>
  );
}
