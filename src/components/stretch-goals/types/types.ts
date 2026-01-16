export type StretchGoalStatus = "upcoming" | "active" | "completed";

export type StretchGoal = {
  id: string;
  title: string;
  description: string;
  targetValue: number;
  currentValue: number; // used for standalone goals
  unitLabel: string;
  status: StretchGoalStatus; // stored preference; UI derives final status
  startAt?: string;
  dueAt?: string;
  order: number;
  linkedMetricId?: string;
};

export type Metric = {
  id: string;          // "subscribers"
  label: string;       // "Subscribers"
  value: number;       // 137
  unitLabel?: string;  // "subs"
  updatedAt?: string;
};
