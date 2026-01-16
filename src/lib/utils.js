import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Simple helper to match your routes like /StretchGoals, /StretchGoalsLab
export function createPageUrl(name) {
  return `/${name}`;
}