import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [equippedTheme, setEquippedTheme] = useState(null);
  const [equippedSkin, setEquippedSkin] = useState(null);
  const [equippedAvatar, setEquippedAvatar] = useState(null);
  const [token, setTokenState] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(!!localStorage.getItem('token'));

  const setToken = useCallback((newToken) => {
    if (newToken) {
      localStorage.setItem('token', newToken);
      setTokenState(newToken);
    } else {
      localStorage.removeItem('token');
      setTokenState(null);
      setUser(null);
      setEquippedTheme(null);
      setEquippedSkin(null);
      setEquippedAvatar(null);
    }
  }, []);

  const refreshMe = useCallback(async () => {
    if (!token) return;
    const data = await api.me();
    setUser(data.user);
    setEquippedTheme(data.equipped_theme || null);
    setEquippedSkin(data.equipped_skin || null);
    setEquippedAvatar(data.equipped_avatar || null);
    return data;
  }, [token]);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    api.me()
      .then((data) => {
        setUser(data.user);
        setEquippedTheme(data.equipped_theme || null);
        setEquippedSkin(data.equipped_skin || null);
        setEquippedAvatar(data.equipped_avatar || null);
      })
      .catch((err) => {
        if (err.status === 401) setToken(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [token, setToken]);

  const login = useCallback(async (loginValue, password) => {
    const data = await api.login(loginValue, password);
    setToken(data.token);
    setUser(data.user);
    return data;
  }, [setToken]);

  const register = useCallback(async (username, email, password) => {
    const data = await api.register(username, email, password);
    setToken(data.token);
    setUser(data.user);
    return data;
  }, [setToken]);

  const logout = useCallback(() => {
    setToken(null);
  }, [setToken]);

  const value = { user, equippedTheme, equippedSkin, equippedAvatar, token, loading, login, register, logout, setUser, refreshMe };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
