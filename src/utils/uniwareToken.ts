import { authStore } from '../core/state/stores/AuthStore';

/**
 * Get the current uniware access token from the auth store
 */
export const getUniwareAccessToken = (): string | null => {
  const state = authStore.getState();
  return state.uniwareAccessToken;
};

/**
 * Get the current tenant code from the auth store
 */
export const getTenantCode = (): string | null => {
  const state = authStore.getState();
  return state.tenantCode;
};

/**
 * Get the current chat session ID from the auth store
 */
export const getChatSessionId = (): string | null => {
  const state = authStore.getState();
  return state.authSessionId;
};

/**
 * Check if uniware access token is available
 */
export const hasUniwareAccessToken = (): boolean => {
  return getUniwareAccessToken() !== null;
};

/**
 * Check if tenant code is available
 */
export const hasTenantCode = (): boolean => {
  return getTenantCode() !== null;
};

/**
 * Check if chat session ID is available
 */
export const hasChatSessionId = (): boolean => {
  return getChatSessionId() !== null;
};

/**
 * Get headers for uniware API calls
 */
export const getUniwareHeaders = (): Record<string, string> => {
  const token = getUniwareAccessToken();
  const tenantCode = getTenantCode();
  const sessionId = getChatSessionId();
  
  if (!token) {
    throw new Error('Uniware access token not available. Please login again.');
  }
  
  if (!tenantCode) {
    throw new Error('Tenant code not available. Please login again.');
  }
  
  if (!sessionId) {
    throw new Error('Chat session ID not available. Please login again.');
  }
  
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
    'X-Tenant-Code': tenantCode,
    'X-Chat-Session-Id': sessionId,
  };
};

/**
 * Get headers for uniware API calls with additional headers
 */
export const getUniwareHeadersWith = (additionalHeaders: Record<string, string> = {}): Record<string, string> => {
  return {
    ...getUniwareHeaders(),
    ...additionalHeaders,
  };
};


