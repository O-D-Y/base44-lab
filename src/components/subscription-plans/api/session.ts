import "server-only"
import { cookies } from "next/headers"

const USER_COOKIE = "demo_user_id"
const ADMIN_COOKIE = "demo_is_admin"

export async function getDemoSession() {
  const c = await cookies()
  const userId = c.get(USER_COOKIE)?.value || "admin_demo"
  const isAdmin = (c.get(ADMIN_COOKIE)?.value || "1") === "1"
  return { userId, isAdmin }
}
