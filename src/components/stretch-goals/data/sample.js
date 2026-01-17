/** @type {import("../types/types").Metric[]} */
export const sampleMetrics = [
  { id: "subscribers", label: "Subscribers", value: 137, unitLabel: "subs" },
];

/** @type {import("../types/types").StretchGoal[]} */
export const sampleGoals = [
  {
    id: "g_subs_10",
    title: "Get 10 subscribers",
    description: "First tiny milestone. Celebrate publicly.",
    targetValue: 10,
    currentValue: 0,          // ignored because linked
    unitLabel: "subs",
    status: "upcoming",
    order: 1,
    linkedMetricId: "subscribers",
  },
  {
    id: "g_subs_100",
    title: "Get 100 subscribers",
    description: "Social proof + momentum.",
    targetValue: 100,
    currentValue: 0,
    unitLabel: "subs",
    status: "upcoming",
    order: 2,
    linkedMetricId: "subscribers",
  },
  {
    id: "g_subs_1000",
    title: "Get 1,000 subscribers",
    description: "Now it’s a real channel. Plan your next offer.",
    targetValue: 1000,
    currentValue: 0,
    unitLabel: "subs",
    status: "upcoming",
    order: 3,
    linkedMetricId: "subscribers",
  },

  // keep 1–2 standalone goals too
  {
    id: "g_ship",
    title: "Ship 10 posts",
    description: "Consistency beats intensity.",
    targetValue: 10,
    currentValue: 3,
    unitLabel: "posts",
    status: "upcoming",
    order: 4,
  },
];
