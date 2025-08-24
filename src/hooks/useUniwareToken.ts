import { useAuth } from '../components/AuthContext';
import { getUniwareAccessToken, hasUniwareAccessToken, getUniwareHeaders } from '../utils/uniwareToken';

/**
 * Hook to access uniware access token and related functionality
 */
export const useUniwareToken = () => {
  const { uniwareAccessToken, isAuthenticated } = useAuth();

  return {
    // Token access
    uniwareAccessToken,
    hasToken: hasUniwareAccessToken(),
    isAuthenticated,
    
    // Utility functions
    getToken: getUniwareAccessToken,
    getHeaders: getUniwareHeaders,
    
    // Helper functions
    requireToken: () => {
      if (!hasUniwareAccessToken()) {
        throw new Error('Uniware access token required. Please login again.');
      }
      return uniwareAccessToken!;
    },
    
    // Check if token is available for API calls
    canMakeApiCall: () => {
      return isAuthenticated && hasUniwareAccessToken();
    },
  };
};
