import { useEffect, useState } from "react";

export const STRETCH_GOALS_ROLE_KEY = "stretch_goals_role";
const ROLE_EVENT = "stretch_goals_role_changed";

function readIsAdmin() {
  try {
    return window.localStorage.getItem(STRETCH_GOALS_ROLE_KEY) === "admin";
  } catch {
    return false;
  }
}

export function useStretchGoalsRole() {
  const [isAdmin, setIsAdminState] = useState(false);

  // Initial read + subscribe to changes
  useEffect(() => {
    setIsAdminState(readIsAdmin());

    const onStorage = (e) => {
      if (e.key === STRETCH_GOALS_ROLE_KEY) setIsAdminState(readIsAdmin());
    };

    const onRoleEvent = () => {
      setIsAdminState(readIsAdmin());
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener(ROLE_EVENT, onRoleEvent);

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(ROLE_EVENT, onRoleEvent);
    };
  }, []);

  // Setter that writes + notifies same-tab listeners
  const setIsAdmin = (next) => {
    const value = typeof next === "function" ? next(readIsAdmin()) : !!next;

    try {
      window.localStorage.setItem(STRETCH_GOALS_ROLE_KEY, value ? "admin" : "user");
      window.dispatchEvent(new Event(ROLE_EVENT));
    } catch {
      // ignore
    }

    setIsAdminState(value);
  };

  return { isAdmin, setIsAdmin };
}
