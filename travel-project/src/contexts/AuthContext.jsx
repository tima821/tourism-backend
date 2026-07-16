import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { accountApi } from "../api/endpoints";
import { TOKEN_KEY, USER_KEY } from "../api/axios";

const AuthContext = createContext(null);

const clearLegacyAuth = () => {
  [
    "auth_token",
    "user_info",
    "admin_info",
    "hotel_info",
    "transport_info",
    "hotel_token",
    "transport_token",
  ].forEach((key) => localStorage.removeItem(key));
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  const persistUser = useCallback((nextUser, nextRole) => {
    const normalizedRole = nextRole || nextUser?.user_type || "customer";
    const normalizedUser = nextUser ? { ...nextUser, role: normalizedRole } : null;
    setUser(normalizedUser);
    setRole(normalizedRole);
    if (normalizedUser) localStorage.setItem(USER_KEY, JSON.stringify(normalizedUser));
    else localStorage.removeItem(USER_KEY);
  }, []);

  const clearAuth = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    clearLegacyAuth();
    setUser(null);
    setRole(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    const response = await accountApi.profile();
    persistUser(response.user, response.role);
    return response;
  }, [persistUser]);

  useEffect(() => {
    const legacyToken = localStorage.getItem("auth_token");
    if (!localStorage.getItem(TOKEN_KEY) && legacyToken) {
      localStorage.setItem(TOKEN_KEY, legacyToken);
    }

    const hydrate = async () => {
      if (!localStorage.getItem(TOKEN_KEY)) {
        clearAuth();
        setLoading(false);
        return;
      }
      try {
        await refreshProfile();
      } catch {
        clearAuth();
      } finally {
        setLoading(false);
      }
    };
    hydrate();
  }, [clearAuth, refreshProfile]);

  useEffect(() => {
    const handleUnauthorized = () => clearAuth();
    window.addEventListener("travel:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("travel:unauthorized", handleUnauthorized);
  }, [clearAuth]);

  const login = useCallback(
    async (email, password) => {
      const response = await accountApi.login({ email, password });
      localStorage.setItem(TOKEN_KEY, response.token);
      clearLegacyAuth();
      persistUser(response.user, response.role);
      return response;
    },
    [persistUser],
  );

  const logout = useCallback(async () => {
    try {
      if (localStorage.getItem(TOKEN_KEY)) await accountApi.logout();
    } finally {
      clearAuth();
    }
  }, [clearAuth]);

  const value = useMemo(
    () => ({
      user,
      role,
      loading,
      isAuthenticated: Boolean(user),
      isAdmin: role === "admin",
      login,
      logout,
      refreshProfile,
      clearAuth,
    }),
    [user, role, loading, login, logout, refreshProfile, clearAuth],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
};
