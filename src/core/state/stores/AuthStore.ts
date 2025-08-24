import { Store } from '../Store';
import { authService, LoginCredentials, SessionData } from '../../api/services/AuthService';
import { errorService } from '../../../services/errorService';
import { getDisplayName, createFallbackDisplayName } from '../../../utils/displayNameUtils';

export interface AuthState {
  userId: string | null;
  tenantCode: string | null;
  authSessionId: string | null;
  uniwareAccessToken: string | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
  isLoading: boolean;
  error: string | null;
  lastActivity: number | null;
}

export interface AuthActions {
  login: (credentials: LoginCredentials & { uniwareAccessToken?: string }) => Promise<void>;
  logout: () => Promise<void>;
  verifySession: () => Promise<void>;
  refreshSession: () => Promise<void>;
  setCredentials: (credentials: LoginCredentials & { uniwareAccessToken?: string }) => void;
  clearCredentials: () => void;
  setError: (error: string | null) => void;
  setLoading: (loading: boolean) => void;
}

export class AuthStore extends Store<AuthState> {
  private actions: AuthActions;

  constructor() {
    super({
      name: 'auth',
      initialState: {
        userId: null,
        tenantCode: null,
        authSessionId: null,
        uniwareAccessToken: null,
        isAuthenticated: false,
        isInitialized: false,
        isLoading: false,
        error: null,
        lastActivity: null,
      },
      persist: true,
      storageKey: 'auth_store',
    });

    this.actions = this.createActions();
  }

  /**
   * Get auth actions
   */
  getActions(): AuthActions {
    return this.actions;
  }

  /**
   * Create auth actions
   */
  private createActions(): AuthActions {
    return {
      login: async (credentials: LoginCredentials & { uniwareAccessToken?: string }) => {
        try {
          this.updateState({ isLoading: true, error: null });

          // Save credentials locally
          authService.saveSessionLocally(credentials);

          // Verify session with backend
          const sessionData = await authService.verifySession(credentials);

          if (sessionData.isValid) {
            this.updateState({
              userId: sessionData.userId,
              tenantCode: sessionData.tenantCode,
              authSessionId: sessionData.sessionId,
              uniwareAccessToken: credentials.uniwareAccessToken || null,
              isAuthenticated: true,
              isLoading: false,
              lastActivity: Date.now(),
            });
          } else {
            throw new Error('Session verification failed');
          }
        } catch (error) {
          this.updateState({
            isLoading: false,
            error: error instanceof Error ? error.message : 'Login failed',
            isAuthenticated: false,
          });

          errorService.handleError(error, {
            type: 'error',
            duration: 5000,
          }, {
            component: 'AuthStore',
            action: 'login',
          });

          throw error;
        }
      },

      logout: async () => {
        try {
          this.updateState({ isLoading: true });

          const currentState = this.getState();
          if (currentState.isAuthenticated && currentState.userId && currentState.tenantCode && currentState.authSessionId) {
            await authService.logout({
              userId: currentState.userId,
              tenantCode: currentState.tenantCode,
              sessionId: currentState.authSessionId,
            });
          }

          // Clear local storage
          authService.clearSessionLocally();

          // Reset state
          this.updateState({
            userId: null,
            tenantCode: null,
            authSessionId: null,
            uniwareAccessToken: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
            lastActivity: null,
          });
        } catch (error) {
          this.updateState({ isLoading: false });
          
          errorService.handleError(error, {
            type: 'error',
            duration: 3000,
          }, {
            component: 'AuthStore',
            action: 'logout',
          });
        }
      },

      verifySession: async () => {
        try {
          this.updateState({ isLoading: true, error: null });

          // Check for stored credentials
          const storedCredentials = authService.validateSessionLocally();
          if (!storedCredentials) {
            this.updateState({
              isInitialized: true,
              isLoading: false,
              isAuthenticated: false,
            });
            return;
          }

          // Verify with backend
          const sessionData = await authService.verifySession(storedCredentials);

          if (sessionData.isValid) {
            this.updateState({
              userId: sessionData.userId,
              tenantCode: sessionData.tenantCode,
              authSessionId: sessionData.sessionId,
              uniwareAccessToken: storedCredentials.uniwareAccessToken || null,
              isAuthenticated: true,
              isInitialized: true,
              isLoading: false,
              lastActivity: Date.now(),
            });
          } else {
            // Clear invalid session
            authService.clearSessionLocally();
            this.updateState({
              isInitialized: true,
              isLoading: false,
              isAuthenticated: false,
            });
          }
        } catch (error) {
          // Handle network errors gracefully
          const isNetworkError = error instanceof Error && (
            error.message.includes('Failed to fetch') ||
            error.message.includes('NetworkError') ||
            !navigator.onLine
          );

          if (isNetworkError) {
            // Keep existing session for network errors
            const storedCredentials = authService.validateSessionLocally();
            if (storedCredentials) {
              this.updateState({
                userId: storedCredentials.userId,
                tenantCode: storedCredentials.tenantCode,
                authSessionId: storedCredentials.sessionId,
                uniwareAccessToken: storedCredentials.uniwareAccessToken || null,
                isAuthenticated: true,
                isInitialized: true,
                isLoading: false,
                lastActivity: Date.now(),
              });
            } else {
              this.updateState({
                isInitialized: true,
                isLoading: false,
                isAuthenticated: false,
              });
            }
          } else {
            // Clear session for other errors
            authService.clearSessionLocally();
            this.updateState({
              isInitialized: true,
              isLoading: false,
              isAuthenticated: false,
              error: error instanceof Error ? error.message : 'Session verification failed',
            });
          }
        }
      },

      refreshSession: async () => {
        try {
          const currentState = this.getState();
          if (!currentState.isAuthenticated || !currentState.userId || !currentState.tenantCode || !currentState.authSessionId) {
            throw new Error('No active session to refresh');
          }

          const credentials: LoginCredentials = {
            userId: currentState.userId,
            tenantCode: currentState.tenantCode,
            sessionId: currentState.authSessionId,
          };

          const sessionData = await authService.refreshSession(credentials);

          if (sessionData.isValid) {
            this.updateState({
              authSessionId: sessionData.sessionId,
              lastActivity: Date.now(),
            });
          } else {
            throw new Error('Session refresh failed');
          }
        } catch (error) {
          errorService.handleError(error, {
            type: 'error',
            duration: 3000,
          }, {
            component: 'AuthStore',
            action: 'refresh-session',
          });

          throw error;
        }
      },

      setCredentials: (credentials: LoginCredentials & { uniwareAccessToken?: string }) => {
        authService.saveSessionLocally(credentials);
        this.updateState({
          userId: credentials.userId,
          tenantCode: credentials.tenantCode,
          authSessionId: credentials.sessionId,
          uniwareAccessToken: credentials.uniwareAccessToken || null,
          isAuthenticated: true,
          lastActivity: Date.now(),
        });
      },

      clearCredentials: () => {
        authService.clearSessionLocally();
        this.updateState({
          userId: null,
          tenantCode: null,
          authSessionId: null,
          uniwareAccessToken: null,
          isAuthenticated: false,
          error: null,
          lastActivity: null,
        });
      },

      setError: (error: string | null) => {
        this.updateState({ error });
      },

      setLoading: (loading: boolean) => {
        this.updateState({ isLoading: loading });
      },
    };
  }

  /**
   * Get current credentials
   */
  getCredentials(): LoginCredentials | null {
    const state = this.getState();
    if (state.isAuthenticated && state.userId && state.tenantCode && state.authSessionId) {
      return {
        userId: state.userId,
        tenantCode: state.tenantCode,
        sessionId: state.authSessionId,
      };
    }
    return null;
  }

  /**
   * Check if session is expired (30 minutes of inactivity)
   */
  isSessionExpired(): boolean {
    const state = this.getState();
    if (!state.lastActivity) return true;

    const thirtyMinutes = 30 * 60 * 1000;
    return Date.now() - state.lastActivity > thirtyMinutes;
  }

  /**
   * Update last activity
   */
  updateActivity(): void {
    this.updateState({ lastActivity: Date.now() });
  }

  /**
   * Get beautified display name for the current user
   */
  getDisplayName(): string {
    const state = this.getState();
    
    // Try to get display name from various sources
    const userData = {
      userId: state.userId,
      // Add other potential user data fields here as they become available
    };

    return getDisplayName(userData);
  }

  /**
   * Get fallback display name when no user data is available
   */
  getFallbackDisplayName(): string {
    const state = this.getState();
    return createFallbackDisplayName(state.userId);
  }
}

// Export singleton instance
export const authStore = new AuthStore();
