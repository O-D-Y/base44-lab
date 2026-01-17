// Use dynamic imports to avoid bundling Node.js modules in browser builds
import { LocalStorageAdapter } from "./localstorage-adapter"

export { LocalStorageAdapter } from "./localstorage-adapter"

let cachedAdapter = null

/**
 * Get the storage adapter based on environment.
 * - Browser: LocalStorageAdapter (default)
 * - Node.js/Next.js: JsonStorageAdapter (not supported in Vite builds)
 *
 * @param {string} [namespace] - Optional namespace for storage isolation
 */
export function getStorageAdapter(namespace) {
  // Don't use cached adapter if namespace is provided
  if (namespace) {
    // Browser environment
    if (typeof window !== "undefined" && window.localStorage) {
      return new LocalStorageAdapter(namespace)
    }
    // Node environment (Next.js)
    throw new Error("Custom namespace not supported for file-based storage yet")
  }

  if (cachedAdapter) return cachedAdapter

  // Auto-detect environment
  if (typeof window !== "undefined" && window.localStorage) {
    // Browser environment - use localStorage
    cachedAdapter = new LocalStorageAdapter()
    return cachedAdapter
  }

  // Node.js environment - not supported in browser builds
  throw new Error("File-based storage (JsonStorageAdapter) is not available in browser builds. Use LocalStorageAdapter instead.")
}

/**
 * Reset the cached adapter (useful for testing or hot-reloading).
 */
export function resetStorageAdapter() {
  cachedAdapter = null
}
