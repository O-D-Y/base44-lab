import * as React from "react";
import { cn } from "@/lib/utils";
import { EyeFollowCursor } from "./EyeFollowCursor";

export function EyesPair({
  size = 220,
  gap = 28,
  pupilVariantLeft = "human",
  pupilVariantRight = "cat",
  blinkTrigger = "global",
  className,
}) {
  return (
    <div className={cn("flex items-center justify-center", className)} style={{ gap }}>
      <EyeFollowCursor
        size={size}
        pupilVariant={pupilVariantLeft}
        irisColor="#87a67a"
        blinkTrigger={blinkTrigger}
      />
      <EyeFollowCursor
        size={size}
        pupilVariant={pupilVariantRight}
        irisColor="#d2b25e"
        blinkTrigger={blinkTrigger}
      />
    </div>
  );
}
