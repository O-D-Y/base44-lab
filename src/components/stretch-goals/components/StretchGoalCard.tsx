"use client";

import * as React from "react";
import type { StretchGoal } from "../types/types";
import { GoalCard } from "./GoalCard";

export function StretchGoalCard(props: {
  goal: StretchGoal;
  selected?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  return <GoalCard {...props} />;
}
