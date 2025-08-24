import { authStore } from '../core/state/stores/AuthStore';

/**
 * Get the current uniware access token from the auth store
 */
export const getUniwareAccessToken = (): string | null => {
  const state = authStore.getState();
  return state.uniwareAccessToken;
};

/**
 * Check if uniware access token is available
 */
export const hasUniwareAccessToken = (): boolean => {
  return getUniwareAccessToken() !== null;
};

/**
 * Get the current uniware API base URL based on tenant code
 */
export const getUniwareApiBaseUrl = (): string => {
  const state = authStore.getState();
  const tenantCode = state.tenantCode;
  
  if (!tenantCode) {
    throw new Error('Tenant code not available. Please login again.');
  }
  
  return `https://${tenantCode}.unicommerce.com`;
};

/**
 * Get headers for uniware API calls
 */
export const getUniwareHeaders = (): Record<string, string> => {
  const token = getUniwareAccessToken();
  if (!token) {
    throw new Error('Uniware access token not available. Please login again.');
  }
  
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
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

/**
 * Create a uniware API client configuration
 */
export const createUniwareApiConfig = (baseURL?: string) => {
  return {
    baseURL: baseURL || getUniwareApiBaseUrl(),
    headers: getUniwareHeaders(),
  };
};
