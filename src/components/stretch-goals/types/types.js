/**
 * @typedef {"upcoming" | "active" | "completed"} StretchGoalStatus
 */

/**
 * @typedef {Object} StretchGoal
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {number} targetValue
 * @property {number} currentValue - used for standalone goals
 * @property {string} unitLabel
 * @property {StretchGoalStatus} status - stored preference; UI derives final status
 * @property {string} [startAt]
 * @property {string} [dueAt]
 * @property {number} order
 * @property {string} [linkedMetricId]
 */

/**
 * @typedef {Object} Metric
 * @property {string} id - e.g. "subscribers"
 * @property {string} label - e.g. "Subscribers"
 * @property {number} value - e.g. 137
 * @property {string} [unitLabel] - e.g. "subs"
 * @property {string} [updatedAt]
 */

// Export empty object to make this a module (JSDoc typedefs are available via import)
export {}
