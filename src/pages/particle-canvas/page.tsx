// "C:\Users\Dylan\scratch\react-playground\app\particle-canvas\page.tsx"

"use client";

import { ParticleCanvas } from "@/modules/particle-canvas";

export default function ParticleCanvasPage() {
  return (
    <ParticleCanvas
      defaultText={"Your\nLogo\nHere"}
      showControls={true}
      showStatusBar={true}
      initialColorPreset="ocean"
      initialParticleSize={0.7}
      initialParticleDensity={1.0}
    />
  );
}