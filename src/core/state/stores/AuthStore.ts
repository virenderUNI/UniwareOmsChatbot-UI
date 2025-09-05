import { Store } from '../Store';
import { authService, LoginCredentials, SessionData } from '../../api/services/AuthService';
import { errorService } from '../../../services/errorService';
import { chatStore } from './ChatStore';
import { chatStoreIndexedDB } from './ChatStoreIndexedDB';
import { getDisplayName, createFallbackDisplayName } from '../../../utils/displayNameUtils';
import { Facility } from '../../../types/dashboard';

// Extended credentials interface that includes uniwareAccessToken
export interface ExtendedLoginCredentials extends LoginCredentials {
  uniwareAccessToken?: string;
}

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
  // Facility-related state
  currentFacility: Facility | null;
  facilities: Facility[];
  isLoadingFacilities: boolean;
  facilitiesError: string | null;
}

export interface AuthActions {
  login: (credentials: ExtendedLoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  verifySession: () => Promise<void>;
  refreshSession: () => Promise<void>;
  setCredentials: (credentials: ExtendedLoginCredentials) => void;
  clearCredentials: () => void;
  setError: (error: string | null) => void;
  setLoading: (loading: boolean) => void;
  // Facility-related actions
  loadFacilities: () => Promise<void>;
  switchFacility: (facilityCode: string) => Promise<void>;
  setCurrentFacility: (facility: Facility) => void;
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
        // Facility-related state
        currentFacility: null,
        facilities: [],
        isLoadingFacilities: false,
        facilitiesError: null,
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

          // Verify session with backend
          const sessionData = await authService.verifySession(credentials);

          if (sessionData.isValid) {
            // Store credentials in AuthStore (automatically persisted)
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

          // Clear service worker cache
          await authService.clearServiceWorkerCache();
          
          // Clear chat store data
          await chatStore.clearAllChatData();

          // Clear AuthStore (this also clears localStorage via Store persistence)
          this.clear();

          // Force clear any remaining localStorage items
          localStorage.removeItem('auth_store');
          localStorage.removeItem('chat_store');

          // Set isInitialized to true so the app knows it's ready to show login page
          this.updateState({
            isInitialized: true,
            isAuthenticated: false,
            isLoading: false,
            userId: null,
            tenantCode: null,
            authSessionId: null,
            uniwareAccessToken: null,
            error: null,
            lastActivity: null,
          });

          console.log('Logout completed - all user data cleared');
          console.log('AuthStore: State after logout:', this.getState());
        } catch (error) {
          // Even if logout fails, ensure we're in a proper state to show login page
          this.updateState({
            isInitialized: true,
            isAuthenticated: false,
            isLoading: false,
            userId: null,
            tenantCode: null,
            authSessionId: null,
            uniwareAccessToken: null,
            error: null,
            lastActivity: null,
          });
          
          console.log('AuthStore: State after logout error:', this.getState());
          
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
          console.log('AuthStore: Starting session verification...');
          this.updateState({ isLoading: true, error: null });

          // Check for stored credentials in AuthStore
          const storedCredentials = this.getCredentials();
          console.log('AuthStore: Stored credentials:', storedCredentials ? {
            userId: storedCredentials.userId,
            tenantCode: storedCredentials.tenantCode,
            sessionId: storedCredentials.sessionId ? '***' : 'null'
          } : 'null');
          
          if (!storedCredentials) {
            console.log('AuthStore: No stored credentials found, setting unauthenticated');
            this.updateState({
              isInitialized: true,
              isLoading: false,
              isAuthenticated: false,
            });
            return;
          }

          // Verify with backend (only pass LoginCredentials, not ExtendedLoginCredentials)
          const loginCredentials: LoginCredentials = {
            userId: storedCredentials.userId,
            tenantCode: storedCredentials.tenantCode,
            sessionId: storedCredentials.sessionId,
          };
          const sessionData = await authService.verifySession(loginCredentials);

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
            // Clear invalid session using full logout
            console.log('AuthStore: Session verification failed, performing full logout...');
            await this.actions.logout();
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
            const storedCredentials = this.getCredentials();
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
            // Clear session for other errors using full logout
            console.log('AuthStore: Non-network error during verification, performing full logout...');
            await this.actions.logout();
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
        // Store credentials in AuthStore (automatically persisted)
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
        // Clear AuthStore (this also clears localStorage via Store persistence)
        this.clear();
      },

      setError: (error: string | null) => {
        this.updateState({ error });
      },

      setLoading: (loading: boolean) => {
        this.updateState({ isLoading: loading });
      },

      // Facility-related actions
      loadFacilities: async () => {
        try {
          this.updateState({ isLoadingFacilities: true, facilitiesError: null });
          
          const { uniwareApi } = await import('../../../services/uniwareApi');
          const response = await uniwareApi.getFacilities();
          
          if (response.successful) {
            const currentFacility = response.facilityDTOList.find(
              facility => facility.code === response.currentFacilityCode
            ) || null;
            
            this.updateState({
              facilities: response.facilityDTOList,
              currentFacility,
              isLoadingFacilities: false,
            });
          } else {
            throw new Error(response.message || 'Failed to load facilities');
          }
        } catch (error) {
          this.updateState({
            isLoadingFacilities: false,
            facilitiesError: error instanceof Error ? error.message : 'Failed to load facilities',
          });
          
          errorService.handleError(error, {
            type: 'error',
            duration: 5000,
          }, {
            component: 'AuthStore',
            action: 'loadFacilities',
          });
          
          throw error;
        }
      },

      switchFacility: async (facilityCode: string) => {
        try {
          this.updateState({ isLoadingFacilities: true, facilitiesError: null });
          
          const { uniwareApi } = await import('../../../services/uniwareApi');
          const response = await uniwareApi.switchFacility(facilityCode);
          
          if (response.successful) {
            // Clear all chat sessions and data when switching facilities
            console.log('Clearing chat sessions due to facility switch...');
            await chatStoreIndexedDB.clearAllChatData();
            
            // Also clear the legacy chat store if it exists
            if (chatStore && typeof chatStore.clearAllChatData === 'function') {
              await chatStore.clearAllChatData();
            }
            
            // Reload facilities to get updated current facility
            await this.actions.loadFacilities();
            
            console.log('Chat sessions cleared and facilities reloaded successfully');
          } else {
            throw new Error(response.message || 'Failed to switch facility');
          }
        } catch (error) {
          this.updateState({
            isLoadingFacilities: false,
            facilitiesError: error instanceof Error ? error.message : 'Failed to switch facility',
          });
          
          errorService.handleError(error, {
            type: 'error',
            duration: 5000,
          }, {
            component: 'AuthStore',
            action: 'switchFacility',
          });
          
          throw error;
        }
      },

      setCurrentFacility: (facility: Facility) => {
        this.updateState({ currentFacility: facility });
      },
    };
  }

  /**
   * Get current credentials
   */
  getCredentials(): ExtendedLoginCredentials | null {
    const state = this.getState();
    if (state.isAuthenticated && state.userId && state.tenantCode && state.authSessionId) {
      return {
        userId: state.userId,
        tenantCode: state.tenantCode,
        sessionId: state.authSessionId,
        uniwareAccessToken: state.uniwareAccessToken || undefined,
      };
    }
    return null;
  }

  /**
   * Check if auth store is properly cleared
   */
  isCleared(): boolean {
    const state = this.getState();
    return !state.isAuthenticated && 
           !state.userId && 
           !state.tenantCode && 
           !state.authSessionId && 
           !state.uniwareAccessToken;
  }

  /**
   * Check for stale state and refresh if needed
   */
  checkForStaleState(): void {
    if (this.isStateStale()) {
      console.log('Auth store has stale state, refreshing from localStorage...');
      this.refreshFromStorage();
    }
  }

  /**
   * Force refresh auth state from localStorage
   */
  refreshAuthState(): void {
    this.refreshFromStorage();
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
