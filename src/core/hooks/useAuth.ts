import { useStore, useStoreWithActions } from './useStore';
import { authStore, AuthState, AuthActions } from '../state/stores/AuthStore';

/**
 * Hook to get auth state
 */
export function useAuth(): AuthState {
  return useStore(authStore);
}

/**
 * Hook to get auth actions
 */
export function useAuthActions(): AuthActions {
  return useStoreWithActions(authStore)[1];
}

/**
 * Hook to get auth state and actions
 */
export function useAuthWithActions(): [AuthState, AuthActions] {
  return useStoreWithActions(authStore);
}

/**
 * Hook to check if user is authenticated
 */
export function useIsAuthenticated(): boolean {
  return useStore(authStore).isAuthenticated;
}

/**
 * Hook to check if auth is initialized
 */
export function useIsAuthInitialized(): boolean {
  return useStore(authStore).isInitialized;
}

/**
 * Hook to get auth loading state
 */
export function useAuthLoading(): boolean {
  return useStore(authStore).isLoading;
}

/**
 * Hook to get auth error
 */
export function useAuthError(): string | null {
  return useStore(authStore).error;
}

/**
 * Hook to get current user credentials
 */
export function useAuthCredentials() {
  const state = useStore(authStore);
  return {
    userId: state.userId,
    tenantCode: state.tenantCode,
    authSessionId: state.authSessionId,
  };
}

/**
 * Hook to get current user ID
 */
export function useUserId(): string | null {
  return useStore(authStore).userId;
}

/**
 * Hook to get tenant code
 */
export function useTenantCode(): string | null {
  return useStore(authStore).tenantCode;
}

/**
 * Hook to get auth session ID
 */
export function useAuthSessionId(): string | null {
  return useStore(authStore).authSessionId;
}

/**
 * Hook to check if session is expired
 */
export function useIsSessionExpired(): boolean {
  return authStore.isSessionExpired();
}

/**
 * Hook to get last activity timestamp
 */
export function useLastActivity(): number | null {
  return useStore(authStore).lastActivity;
}
