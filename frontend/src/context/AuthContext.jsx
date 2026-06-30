import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/endpoints';
import { getAccessToken } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /* =========================
     AUTO LOGIN CHECK
  ========================= */
  useEffect(() => {
    async function bootstrap() {
      const token = getAccessToken();

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const me = await authApi.me();
        setUser(me);
      } catch (err) {
        console.error("Auth bootstrap failed:", err.response?.data || err.message);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    bootstrap();
  }, []);

  /* =========================
     LOGIN
  ========================= */
  const login = useCallback(async (username, password) => {
    const u = await authApi.login(username, password);

    // IMPORTANT: verify token exists after login
    const token = getAccessToken();

    if (!token) {
      console.error("LOGIN FAILED: token not saved in localStorage");
    }

    setUser(u);
    return u;
  }, []);

  /* =========================
     REGISTER
  ========================= */
  const register = useCallback(async (payload) => {
    const u = await authApi.register(payload);

    const token = getAccessToken();

    if (!token) {
      console.error("REGISTER FAILED: token not saved in localStorage");
    }

    setUser(u);
    return u;
  }, []);

  /* =========================
     LOGOUT
  ========================= */
  const logout = useCallback(() => {
    authApi.logout();
    setUser(null);
  }, []);

  const isStaff = Boolean(user && ['admin', 'manager'].includes(user.role));

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isStaff }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}