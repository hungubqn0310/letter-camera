import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { authApi, getApiErrorMessage } from "../services/api";
import { clearSession, getSession, setSession } from "../services/authStorage";

interface AuthContextValue {
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => getSession() !== null);

  const login = async (username: string, password: string) => {
    try {
      const { data } = await authApi.login(username, password);
      setSession({ token: data.token, expiresAt: data.expiresAt });
      setIsAuthenticated(true);
    } catch (error) {
      throw new Error(getApiErrorMessage(error));
    }
  };

  const logout = () => {
    clearSession();
    setIsAuthenticated(false);
  };

  const value = useMemo(() => ({ isAuthenticated, login, logout }), [isAuthenticated]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth phải được dùng bên trong <AuthProvider>");
  return ctx;
}
