import React, { createContext, useEffect, useContext, useCallback } from 'react';
import { useAuth as useAuthState, useAuthActions } from '../core/hooks/useAuth';
import { authStore } from '../core/state/stores/AuthStore';
import { beautifyDisplayName } from '../utils/displayNameUtils';

interface AuthContextType {
  userId: string | null;
  tenantCode: string | null;
  authSessionId: string | null;
  uniwareAccessToken: string | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
  isLoading: boolean;
  error: string | null;
  displayName: string;
  login: (userId: string, tenantCode: string, authSessionId: string, uniwareAccessToken?: string) => Promise<void>;
  logout: () => Promise<void>;
  verifySession: () => Promise<void>;
  refreshSession: () => Promise<void>;
  setCredentials: (userId: string, tenantCode: string, authSessionId: string, uniwareAccessToken?: string) => void;
  clearCredentials: () => void;
  getDisplayName: () => string;
  // Enhanced centralized methods
  handleAuthError: (error: Error, redirectToLogin?: boolean) => void;
  requireAuth: (callback: () => void) => void;
  isAuthError: (error: unknown) => boolean;
  getAuthErrorMessage: (error: unknown) => string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const authState = useAuthState();
  const authActions = useAuthActions();

  useEffect(() => {
    // Initialize auth on mount - always verify session on app start
    const initAuth = async () => {
      console.log('AuthContext: Initializing auth on mount...');
      await authActions.verifySession();
    };

    initAuth();
  }, [authActions]); // Remove isInitialized from dependency array

  // Listen for network status changes
  useEffect(() => {
    const handleOnline = () => {
      // When network comes back online, retry session verification
      if (authState.isAuthenticated && authState.userId && authState.tenantCode && authState.authSessionId) {
        console.log('Network back online, retrying session verification...');
        authActions.verifySession();
      }
    };

    window.addEventListener('online', handleOnline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
    };
  }, [authActions, authState.isAuthenticated, authState.userId, authState.tenantCode, authState.authSessionId]);

  // Listen for auth errors
  useEffect(() => {
    const handleAuthError = (event: CustomEvent) => {
      console.log('Auth error detected:', event.detail);
      // Handle auth errors - could redirect to login, show error, etc.
    };

    window.addEventListener('auth-error', handleAuthError as EventListener);
    
    return () => {
      window.removeEventListener('auth-error', handleAuthError as EventListener);
    };
  }, []);

  // Enhanced centralized auth error handling
  const handleAuthError = useCallback((error: Error, redirectToLogin: boolean = true) => {
    console.error('Auth error handled centrally:', error);
    
    // Clear credentials on auth errors
    authActions.clearCredentials();
    
    // Dispatch auth error event for other components to listen to
    window.dispatchEvent(new CustomEvent('auth-error', { 
      detail: { error, redirectToLogin } 
    }));
    
    // Optionally redirect to login
    if (redirectToLogin) {
      // Use window.location to ensure full page reload for auth issues
      window.location.href = '/login';
    }
  }, [authActions]);

  // Check if an error is an authentication error
  const isAuthError = useCallback((error: unknown): boolean => {
    if (error instanceof Error) {
      const message = error.message.toLowerCase();
      return (
        message.includes('401') ||
        message.includes('403') ||
        message.includes('unauthorized') ||
        message.includes('forbidden') ||
        message.includes('token expired') ||
        message.includes('session expired') ||
        message.includes('invalid token') ||
        message.includes('authentication failed')
      );
    }
    return false;
  }, []);

  // Get user-friendly auth error messages
  const getAuthErrorMessage = useCallback((error: unknown): string => {
    if (error instanceof Error) {
      const message = error.message;
      
      if (message.includes('401') || message.includes('unauthorized')) {
        return 'Your session has expired. Please sign in again.';
      }
      
      if (message.includes('403') || message.includes('forbidden')) {
        return 'You don\'t have permission to access this resource.';
      }
      
      if (message.includes('token expired') || message.includes('session expired')) {
        return 'Your session has expired. Please sign in again.';
      }
      
      if (message.includes('invalid token')) {
        return 'Invalid authentication token. Please sign in again.';
      }
      
      if (message.includes('authentication failed')) {
        return 'Authentication failed. Please check your credentials and try again.';
      }
      
      return message;
    }
    
    return 'Authentication error occurred. Please try again.';
  }, []);

  // Require authentication for protected actions
  const requireAuth = useCallback((callback: () => void) => {
    if (authState.isAuthenticated) {
      callback();
    } else {
      handleAuthError(new Error('Authentication required'), true);
    }
  }, [authState.isAuthenticated, handleAuthError]);

  // Block children rendering until session is initialized
  if (!authState.isInitialized) {
    console.log('AuthContext: Waiting for initialization...', authState);
    return null;
  }

  const contextValue: AuthContextType = {
    userId: authState.userId,
    tenantCode: authState.tenantCode,
    authSessionId: authState.authSessionId,
    uniwareAccessToken: authState.uniwareAccessToken,
    isAuthenticated: authState.isAuthenticated,
    isInitialized: authState.isInitialized,
    isLoading: authState.isLoading,
    error: authState.error,
    displayName: beautifyDisplayName(authState.userId),
    login: async (userId: string, tenantCode: string, authSessionId: string, uniwareAccessToken?: string) => {
      try {
        await authActions.login({ userId, tenantCode, sessionId: authSessionId, uniwareAccessToken });
      } catch (error) {
        handleAuthError(error instanceof Error ? error : new Error('Login failed'), false);
        throw error;
      }
    },
    logout: async () => {
      try {
        await authActions.logout();
      } catch (error) {
        console.error('Logout error:', error);
        // Even if logout fails, clear local credentials
        authActions.clearCredentials();
      }
    },
    verifySession: async () => {
      try {
        await authActions.verifySession();
      } catch (error) {
        if (isAuthError(error)) {
          handleAuthError(error instanceof Error ? error : new Error('Session verification failed'), true);
        }
        throw error;
      }
    },
    refreshSession: async () => {
      try {
        await authActions.refreshSession();
      } catch (error) {
        if (isAuthError(error)) {
          handleAuthError(error instanceof Error ? error : new Error('Session refresh failed'), true);
        }
        throw error;
      }
    },
    setCredentials: (userId: string, tenantCode: string, authSessionId: string, uniwareAccessToken?: string) => {
      authActions.setCredentials({ userId, tenantCode, sessionId: authSessionId, uniwareAccessToken });
    },
    clearCredentials: authActions.clearCredentials,
    getDisplayName: () => beautifyDisplayName(authState.userId),
    handleAuthError,
    requireAuth,
    isAuthError,
    getAuthErrorMessage,
  };

  return (
    <AuthContext.Provider value={contextValue}>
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
