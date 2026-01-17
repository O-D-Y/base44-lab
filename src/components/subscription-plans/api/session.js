// Browser-compatible session management using localStorage
const USER_KEY = "demo_user_id"
const ADMIN_KEY = "demo_is_admin"

export function getDemoSession() {
  if (typeof window === "undefined") {
    return { userId: "admin_demo", isAdmin: true }
  }

  const userId = window.localStorage.getItem(USER_KEY) || "admin_demo"
  const isAdmin = (window.localStorage.getItem(ADMIN_KEY) || "1") === "1"
  return { userId, isAdmin }
}

export function setDemoSession(userId, isAdmin) {
  if (typeof window === "undefined") return

  window.localStorage.setItem(USER_KEY, userId)
  window.localStorage.setItem(ADMIN_KEY, isAdmin ? "1" : "0")
}
