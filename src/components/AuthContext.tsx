import React, { createContext, useState, useEffect, useContext } from 'react';
import { ENDPOINTS } from '../api/endpoints';

interface AuthContextType {
  userId: string | null;
  tenantCode: string | null;
  sessionId: string | null;
  isAuthenticated: boolean;
  login: (userId: string, tenantCode: string, sessionId: string) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userId, setUserId] = useState<string | null>(null);
  const [tenantCode, setTenantCode] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false); // ✅ gate rendering

  useEffect(() => {
    const initSession = async () => {
      // ✅ 1. Prefer URL params if present
      const urlParams = new URLSearchParams(window.location.search);
      const urlTenantCode = urlParams.get('tenantCode');
      const urlSessionId = urlParams.get('chatSessionId');
      const urlUserId = urlParams.get('userId');

      const finalTenantCode = urlTenantCode || localStorage.getItem('tenantCode') || 'stguat';
      const finalSessionId = urlSessionId || localStorage.getItem('chatSessionId') || '';
      const finalUserId = urlUserId || localStorage.getItem('userId') || '';

      // ✅ 2. Save to localStorage if coming from URL
      if (urlTenantCode) localStorage.setItem('tenantCode', urlTenantCode);
      if (urlSessionId) localStorage.setItem('chatSessionId', urlSessionId);
      if (urlUserId) localStorage.setItem('userId', urlUserId);

      // ✅ 3. Call session verify
      try {
        const res = await fetch(ENDPOINTS.SESSION, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-tenant-code': finalTenantCode,
            'x-chat-session-id': finalSessionId,
            'x-user-id': finalUserId,
          }
        });

        if (res.ok) {
          const data = await res.json();
          const userIdFromResponse = data.userId || finalUserId;
          const sessionIdFromResponse = data.sessionId || finalSessionId;

          // ✅ 4. Persist valid session
          setTenantCode(finalTenantCode);
          setSessionId(sessionIdFromResponse);
          setUserId(userIdFromResponse);
          setIsAuthenticated(true);

          localStorage.setItem('tenantCode', finalTenantCode);
          localStorage.setItem('chatSessionId', sessionIdFromResponse);
          localStorage.setItem('userId', userIdFromResponse);
        } else {
          // 401 / 400
          clearSession();
        }
      } catch (err) {
        console.error('Session verify error:', err);
        clearSession();
      }

      setIsInitialized(true); // ✅ Unblock render
    };

    const clearSession = () => {
      setUserId(null);
      setTenantCode(null);
      setSessionId(null);
      setIsAuthenticated(false);
      localStorage.removeItem('userId');
      localStorage.removeItem('chatSessionId');
    };

    initSession();
  }, []);

  const login = (userId: string, tenantCode: string, sessionId: string) => {
    setUserId(userId);
    setTenantCode(tenantCode);
    setSessionId(sessionId);
    setIsAuthenticated(true);
    localStorage.setItem('userId', userId);
    localStorage.setItem('tenantCode', tenantCode);
    localStorage.setItem('chatSessionId', sessionId);
  };

  const logout = async () => {
    try {
      await fetch('https://r28fisu1gi.execute-api.ap-south-1.amazonaws.com/api/auth/logout', {
        method: 'POST',
        headers: {
          'x-tenant-code': tenantCode || 'stguat',
          'x-user-id': userId || '',
          'x-chat-session-id': sessionId || ''
        }
      });
    } finally {
      setUserId(null);
      setTenantCode(null);
      setSessionId(null);
      setIsAuthenticated(false);
      localStorage.removeItem('userId');
      localStorage.removeItem('tenantCode');
      localStorage.removeItem('chatSessionId');
    }
  };

  // ✅ Block children rendering until session is initialized
  if (!isInitialized) return null;

  return (
    <AuthContext.Provider value={{ userId, tenantCode, sessionId, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
