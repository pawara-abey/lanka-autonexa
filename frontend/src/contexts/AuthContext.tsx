import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { setAccessToken } from '../services/apiClient';
import type { LoginRequest, RegisterRequest, UserProfile } from '../types/auth';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  login: (payload: LoginRequest) => Promise<UserProfile>;
  register: (payload: RegisterRequest) => Promise<UserProfile>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const SESSION_TOKEN_KEY = 'autonexa_session_token';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const savedToken = sessionStorage.getItem(SESSION_TOKEN_KEY);
    if (!savedToken) {
      setLoading(false);
      return;
    }
    setAccessToken(savedToken);
    authService
      .me()
      .then((profile) => setUser(profile))
      .catch(() => {
        sessionStorage.removeItem(SESSION_TOKEN_KEY);
        setAccessToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (payload: LoginRequest): Promise<UserProfile> => {
    const res = await authService.login(payload);
    sessionStorage.setItem(SESSION_TOKEN_KEY, res.token);
    setUser(res.user);
    return res.user;
  };

  const register = async (payload: RegisterRequest): Promise<UserProfile> => {
    const res = await authService.register(payload);
    sessionStorage.setItem(SESSION_TOKEN_KEY, res.token);
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    sessionStorage.removeItem(SESSION_TOKEN_KEY);
    authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
