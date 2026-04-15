import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { getMe } from '../services/userService';
import { logout as logoutService } from '../services/authService';

const AuthContext = createContext(null);

const POLL_INTERVAL_MS = 60_000; // refresh user every 60s

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const tokenRef = useRef(token);

  const fetchUser = useCallback(async () => {
    try {
      const data = await getMe();
      setUser(data);
    } catch {
      setUser(null);
      setToken(null);
      tokenRef.current = null;
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial fetch when token changes
  useEffect(() => {
    tokenRef.current = token;
    if (token) {
      fetchUser();
    } else {
      setLoading(false);
      setUser(null);
    }
  }, [token, fetchUser]);

  // Poll every 60s to auto-detect subscription expiry
  useEffect(() => {
    const interval = setInterval(() => {
      if (tokenRef.current) fetchUser();
    }, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [fetchUser]);

  // Also refresh when tab becomes visible again (user comes back from another tab)
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible' && tokenRef.current) {
        fetchUser();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [fetchUser]);

  const loginSuccess = (access_token) => {
    localStorage.setItem('token', access_token);
    setToken(access_token);
  };

  const logout = () => {
    logoutService();
    setToken(null);
    setUser(null);
    tokenRef.current = null;
    localStorage.removeItem('token');
  };

  const refreshUser = () => fetchUser();

  return (
    <AuthContext.Provider value={{ user, token, loading, loginSuccess, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
