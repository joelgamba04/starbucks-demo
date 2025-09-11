import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import * as api from "../services/mockApi";

const SessionCtx = createContext(null);

export function SessionProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      // Seed demo data once per app install/run
      await api.seed();

      // Restore previous session
      const raw = await AsyncStorage.getItem("demo_auth");
      if (raw) {
        try {
          setUser(JSON.parse(raw));
        } catch {}
      }
      setReady(true);
    })();
  }, []);

  const login = async (email, password) => {
    const u = await api.login({ email, password });
    setUser(u);
    await AsyncStorage.setItem("demo_auth", JSON.stringify(u));
    return u;
  };

  const register = async (name, email, password) => {
    const u = await api.register({ name, email, password });
    setUser(u);
    await AsyncStorage.setItem("demo_auth", JSON.stringify(u));
    return u;
  };

  const logout = async () => {
    setUser(null);
    await AsyncStorage.removeItem("demo_auth");
  };

  const value = useMemo(
    () => ({ user, ready, login, register, logout }),
    [user, ready]
  );

  return <SessionCtx.Provider value={value}>{children}</SessionCtx.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionCtx);
  if (!ctx) throw new Error("useSession must be used inside SessionProvider");
  return ctx;
}
