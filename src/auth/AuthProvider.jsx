import { useCallback, useEffect, useMemo, useState } from "react";
import { api, loadSession, saveSession, setUnauthorizedHandler } from "../api/client";
import { AuthContext } from "./AuthContext";

export default function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession);

  const start = useCallback((next) => {
    saveSession(next);
    setSession(next);
  }, []);
  const logout = useCallback(() => start(null), [start]);

  useEffect(() => setUnauthorizedHandler(logout), [logout]);

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      login: async (data) =>
        start(await api("/auth/login", { method: "POST", body: data })),
      register: async (data) =>
        start(await api("/auth/register", { method: "POST", body: data })),
      logout,
    }),
    [session, start, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
