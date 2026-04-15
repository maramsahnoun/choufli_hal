import { createContext, useContext, useState, useRef, useEffect } from 'react';
import { startSession } from '../services/sessionService';
import { useAuth } from './AuthContext';

const SessionContext = createContext(null);

export const SessionProvider = ({ children }) => {
  const sessionsRef = useRef({});
  const [sessions, setSessions]  = useState({});
  const [loading,  setLoading]   = useState(false);
  const [error,    setError]     = useState(null);
  const { user } = useAuth();

  // Clear all cached sessions when user logs out or changes account
  const currentUserId = user?.user_id ?? null;
  const prevUserIdRef = useRef(currentUserId);

  useEffect(() => {
    if (prevUserIdRef.current !== currentUserId) {
      sessionsRef.current = {};
      setSessions({});
      prevUserIdRef.current = currentUserId;
    }
  }, [currentUserId]);

  /**
   * Always creates a fresh session — no caching across subscriptions.
   * module: any string — 'psy' | 'generaliste' | 'vet_cat' | 'vet_dog'
   */
  const initSession = async (module) => {
    // Return cached session only within the same page visit
    if (sessionsRef.current[module]) {
      return sessionsRef.current[module];
    }

    if (!user?.user_id) {
      throw new Error('Utilisateur non authentifié');
    }

    setLoading(true);
    setError(null);

    try {
      const data = await startSession(module, user.user_id);
      const sid  = data.session_id;
      sessionsRef.current[module] = sid;
      setSessions(prev => ({ ...prev, [module]: sid }));
      return sid;
    } catch (err) {
      const msg = err?.response?.data?.detail ?? err?.message ?? 'Impossible de démarrer la session';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const clearSession = (module) => {
    delete sessionsRef.current[module];
    setSessions(prev => { const n = { ...prev }; delete n[module]; return n; });
  };

  return (
    <SessionContext.Provider value={{ sessions, loading, error, initSession, clearSession }}>
      {children}
    </SessionContext.Provider>
  );
};

export const useSession = () => {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used within SessionProvider');
  return ctx;
};
