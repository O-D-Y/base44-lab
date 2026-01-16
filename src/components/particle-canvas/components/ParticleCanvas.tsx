"use client";

import React, { forwardRef, useImperativeHandle, useMemo, useRef, useState } from "react";
import { Sparkles } from "lucide-react";

import ParticleCanvasEngine, {
  type ParticleCanvasEngineRef,
  type ParticleCanvasSettings,
  type ParticleShapeType,
  type ColorMode,
  type ColorPreset,
  type GradientDirection,
} from "./ParticleCanvasEngine";
import ParticleCanvasControls from "./ParticleCanvasControls";

export type RenderMode = "adaptive" | "pixel-perfect";

// ============ PROPS ============
export interface ParticleCanvasProps {
  initialRenderMode?: RenderMode;

  /** Initial particle size (0.5 - 3.0) */
  initialParticleSize?: number;
  /** Initial particle density multiplier (0.3 - 2.0) */
  initialParticleDensity?: number;
  /** Initial pixel resolution for pixel-perfect mode (0.1 - 1.0). Lower = fewer particles. */
  initialPixelResolution?: number;
  /** Initial particle shape */
  initialParticleShape?: ParticleShapeType;
  /** Initial color mode */
  initialColorMode?: ColorMode;
  /** Initial color preset */
  initialColorPreset?: ColorPreset;
  /** Custom gradient start color (hex) */
  initialCustomColor1?: string;
  /** Custom gradient end color (hex) */
  initialCustomColor2?: string;
  /** Initial color variation (0 - 0.5) */
  initialColorVariation?: number;
  /** Initial gradient direction */
  initialGradientDirection?: GradientDirection;
  /** Initial fly-in speed (0.005 - 0.1) */
  initialFlyInSpeed?: number;
  /** Initial snappiness (0.01 - 0.15) */
  initialSnappiness?: number;
  /** Initial interaction radius (5 - 30) */
  initialInteractionRadius?: number;
  /** Default text to display (use \n for line breaks) */
  defaultText?: string;
  /** Show the control panel */
  showControls?: boolean;
  /** Show the bottom status bar */
  showStatusBar?: boolean;
  /** Additional CSS classes */
  className?: string;
  /** Background color (hex) */
  backgroundColor?: string;
  /** Callback when image changes */
  onImageChange?: (hasCustomImage: boolean) => void;
}

export type ParticleCanvasRef = ParticleCanvasEngineRef;

const ParticleCanvas = forwardRef<ParticleCanvasRef, ParticleCanvasProps>(
  (
    {
      initialRenderMode = "adaptive",

      initialParticleSize = 1.2,
      initialParticleDensity = 1.0,
      initialPixelResolution = 0.5,
      initialParticleShape = "sharp-circle",
      initialColorMode = "preset",
      initialColorPreset = "ocean",
      initialCustomColor1 = "#00aaff",
      initialCustomColor2 = "#00ffaa",
      initialColorVariation = 0.15,
      initialGradientDirection = "horizontal",
      initialFlyInSpeed = 0.02,
      initialSnappiness = 0.05,
      initialInteractionRadius = 15,
      defaultText = "Your\nLogo\nHere",
      showControls = true,
      showStatusBar = true,
      className = "",
      backgroundColor = "#0a0a0a",
      onImageChange,
    },
    ref
  ) => {
    const engineRef = useRef<ParticleCanvasEngineRef | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => engineRef.current as ParticleCanvasEngineRef, []);

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string>("");
    const [hasCustomImage, setHasCustomImage] = useState(false);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [isPanelOpen, setIsPanelOpen] = useState(true);

    const initialSettings = useMemo<ParticleCanvasSettings>(
      () => ({
        renderMode: initialRenderMode,

        interactionRadius: initialInteractionRadius,
        snappiness: initialSnappiness,
        flyInSpeed: initialFlyInSpeed,

        particleShape: initialParticleShape,
        particleSize: initialParticleSize,
        particleDensity: initialParticleDensity,
        pixelResolution: initialPixelResolution,

        colorMode: initialColorMode,
        colorPreset: initialColorPreset,
        customColor1: initialCustomColor1,
        customColor2: initialCustomColor2,
        colorVariation: initialColorVariation,
        gradientDirection: initialGradientDirection,

        backgroundColor,
      }),
      [
        initialRenderMode,
        backgroundColor,
        initialColorMode,
        initialColorPreset,
        initialColorVariation,
        initialCustomColor1,
        initialCustomColor2,
        initialFlyInSpeed,
        initialGradientDirection,
        initialInteractionRadius,
        initialParticleDensity,
        initialPixelResolution,
        initialParticleShape,
        initialParticleSize,
        initialSnappiness,
      ]
    );

    const [settings, setSettings] = useState<ParticleCanvasSettings>(initialSettings);

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      setIsLoading(true);
      setError("");

      if (!file.type.startsWith("image/")) {
        setError("Please upload an image file");
        setIsLoading(false);
        return;
      }

      const reader = new FileReader();

      reader.onerror = () => {
        setError("Error reading file");
        setIsLoading(false);
      };

      reader.onload = (e) => {
        const img = new Image();

        img.onerror = () => {
          setError("Error loading image");
          setIsLoading(false);
        };

        img.onload = () => {
          engineRef.current?.setImage(img);
          setIsLoading(false);
        };

        if (e.target?.result) img.src = e.target.result as string;
      };

      reader.readAsDataURL(file);
      event.target.value = "";
    };

    const resetControls = () => {
      setSettings(initialSettings);
      setError("");
    };

    return (
      <div className={`relative w-full h-screen overflow-hidden bg-gradient-to-br from-gray-900 via-black to-gray-900 ${className}`}>
        <ParticleCanvasEngine
          ref={engineRef}
          defaultText={defaultText}
          settings={settings}
          onImageChange={(has) => {
            setHasCustomImage(has);
            onImageChange?.(has);
          }}
          onTransitioningChange={setIsTransitioning}
        />

        {showStatusBar && (
          <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-10">
            <div className="bg-black/50 backdrop-blur-sm border border-gray-700 rounded-full px-6 py-3">
              <p className="text-sm text-gray-300 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-400" />
                {isTransitioning ? "Particles flying in..." : "Move your cursor to interact with particles"}
              </p>
            </div>
          </div>
        )}

        {showControls && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/svg+xml"
              onChange={handleFileUpload}
              className="hidden"
            />

            <ParticleCanvasControls
              settings={settings}
              onChange={(patch) => setSettings((s) => ({ ...s, ...patch }))}
              isPanelOpen={isPanelOpen}
              setIsPanelOpen={setIsPanelOpen}
              isLoading={isLoading}
              error={error}
              hasCustomImage={hasCustomImage}
              isTransitioning={isTransitioning}
              onUploadClick={() => fileInputRef.current?.click()}
              onResetToDefault={() => {
                engineRef.current?.reset();
                setError("");
                // Switch back to preset mode when resetting (no image to sample)
                if (settings.colorMode === "image-sampled") {
                  setSettings((s) => ({ ...s, colorMode: "preset" }));
                }
              }}
              onApplyDensity={() => {
                engineRef.current?.rebuildFromCurrentSource();
              }}
              onResetControls={resetControls}
            />
          </>
        )}
      </div>
    );
  }
);

ParticleCanvas.displayName = "ParticleCanvas";
export default ParticleCanvas;
