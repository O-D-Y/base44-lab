import type { SubscriptionStorageAdapter, StorageType } from "./types"
import { JsonStorageAdapter } from "./json-adapter"

export type { SubscriptionStorageAdapter, StorageType } from "./types"
export { JsonStorageAdapter } from "./json-adapter"

let cachedAdapter: SubscriptionStorageAdapter | null = null

/**
 * Get the storage adapter based on environment configuration.
 * Currently supports "json" (default). SQLite support can be added later.
 */
export function getStorageAdapter(): SubscriptionStorageAdapter {
  if (cachedAdapter) return cachedAdapter

  const storageType = (process.env.SUBSCRIPTION_STORAGE_TYPE || "json") as StorageType

  switch (storageType) {
    case "sqlite":
      // Future: import and instantiate SqliteStorageAdapter
      throw new Error("SQLite storage adapter not yet implemented. Set SUBSCRIPTION_STORAGE_TYPE=json or leave unset.")
    case "json":
    default:
      cachedAdapter = new JsonStorageAdapter()
      return cachedAdapter
  }
}

/**
 * Reset the cached adapter (useful for testing or hot-reloading).
 */
export function resetStorageAdapter(): void {
  cachedAdapter = null
}
