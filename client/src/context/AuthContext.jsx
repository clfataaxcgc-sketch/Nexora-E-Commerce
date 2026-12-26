import { createContext, useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  getMeRequest,
  loginRequest,
  logoutRequest,
  refreshRequest,
  registerRequest,
} from '../api/authApi';
import { setAccessToken } from '../api/axiosInstance';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // On first load, try to silently exchange the httpOnly refresh cookie
  // (if present) for a new access token, so a page refresh doesn't log
  // the user out.
  useEffect(() => {
    const bootstrap = async () => {
      try {
        const { data } = await refreshRequest();
        setAccessToken(data.data.accessToken);
        // /refresh only returns a new access token, so fetch the full
        // user (including role) separately for route-guarding to work.
        const me = await getMeRequest();
        setUser(me.data.data.user);
      } catch {
        setAccessToken(null);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };
    bootstrap();
  }, []);

  const register = useCallback(async (payload) => {
    const { data } = await registerRequest(payload);
    setAccessToken(data.data.accessToken);
    setUser(data.data.user);
    toast.success('Account created');
    return data.data.user;
  }, []);

  const login = useCallback(async (payload) => {
    const { data } = await loginRequest(payload);
    setAccessToken(data.data.accessToken);
    setUser(data.data.user);
    toast.success('Welcome back');
    return data.data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      setAccessToken(null);
      setUser(null);
      toast.success('Logged out');
    }
  }, []);

  const value = {
    user,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
    isLoading,
    register,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
