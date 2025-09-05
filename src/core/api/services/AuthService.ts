import { apiClient } from '../../http/ApiClient';
import { ApiResponse } from '../../http/types';
import { ENDPOINTS } from '../../../api/endpoints';

export interface LoginCredentials {
  userId: string;
  tenantCode: string;
  sessionId: string;
}

export interface SessionData {
  userId: string;
  sessionId: string;
  tenantCode: string;
  isValid: boolean;
}

export interface AuthResponse {
  userId: string;
  sessionId: string;
  message?: string;
  userName?: string;
  uniwareAccessToken?: string;
  uniware_access_token?: string; // Handle snake_case from API response
}

export class AuthService {
  private static instance: AuthService;

  private constructor() {}

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  /**
   * Login with credentials
   */
  async login(credentials: LoginCredentials & { password: string }): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<any>(ENDPOINTS.LOGIN, {
        tenantCode: credentials.tenantCode,
        username: credentials.userId,
        password: credentials.password,
      });

      // Log successful login response
      console.log('Login successful:', { 
        userId: response.userId, 
        sessionId: response.sessionId,
        uniwareAccessToken: response.uniwareAccessToken ? '***' : undefined 
      });

      // Handle different response structures
      if (response && typeof response === 'object') {
        // Case 1: Response has userId and sessionId directly (this is our case)
        if (response.userId && response.sessionId) {
          return response as AuthResponse;
        }
        
        // Case 2: Response is wrapped in a data property
        if (response.data && typeof response.data === 'object') {
          if (response.data.userId && response.data.sessionId) {
            return response.data as AuthResponse;
          }
        }
        
        // Case 3: Response has a nested structure (common in AWS API Gateway)
        if (response.body && typeof response.body === 'object') {
          if (response.body.userId && response.body.sessionId) {
            return response.body as AuthResponse;
          }
        }
      }

      // If we can't find the expected structure, throw an error with more details
      console.error('Unexpected response structure:', response);
      throw new Error('Invalid response structure from login API - missing userId or sessionId');
    } catch (error) {
      throw new Error(`Login failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Verify session with the backend
   */
  async verifySession(credentials: LoginCredentials): Promise<SessionData> {
    try {
      console.log('AuthService: Verifying session with credentials:', {
        tenantCode: credentials.tenantCode,
        sessionId: credentials.sessionId ? '***' : 'null',
        userId: credentials.userId
      });
      
      const response = await apiClient.post<any>(ENDPOINTS.SESSION, null, {
        headers: {
          'x-tenant-code': credentials.tenantCode,
          'x-chat-session-id': credentials.sessionId,
          'x-user-id': credentials.userId,
        },
      });

      console.log('Session verification response:', response);

      // Handle different response structures
      if (response && typeof response === 'object') {
        // Case 1: Response has the expected SessionData structure
        if (response.userId && response.sessionId && response.tenantCode && 'isValid' in response) {
          return response as SessionData;
        }
        
        // Case 2: Response only has a message (session is valid)
        if (response.message && response.message.includes('successful')) {
          // If the API returns success message, consider the session valid
          return {
            userId: credentials.userId,
            sessionId: credentials.sessionId,
            tenantCode: credentials.tenantCode,
            isValid: true
          };
        }
        
        // Case 3: Response is wrapped in a data property
        if (response.data && typeof response.data === 'object') {
          if (response.data.userId && response.data.sessionId && response.data.tenantCode && 'isValid' in response.data) {
            return response.data as SessionData;
          }
        }
      }

      // If we can't determine validity, assume invalid
      console.warn('Unable to determine session validity, assuming invalid');
      return {
        userId: credentials.userId,
        sessionId: credentials.sessionId,
        tenantCode: credentials.tenantCode,
        isValid: false
      };
    } catch (error) {
      throw new Error(`Session verification failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }



  /**
   * Logout user
   */
  async logout(credentials: LoginCredentials): Promise<void> {
    try {
      await apiClient.post('/auth/logout', null, {
        headers: {
          'x-tenant-code': credentials.tenantCode,
          'x-chat-session-id': credentials.sessionId,
          'x-user-id': credentials.userId,
        },
      });
    } catch (error) {
      // Log error but don't throw - logout should always succeed locally
      console.error('Logout API call failed:', error);
    }
  }

  /**
   * Refresh session
   */
  async refreshSession(credentials: LoginCredentials): Promise<SessionData> {
    try {
      const response = await apiClient.post<ApiResponse<SessionData>>('/session/refresh', null, {
        headers: {
          'x-tenant-code': credentials.tenantCode,
          'x-chat-session-id': credentials.sessionId,
          'x-user-id': credentials.userId,
        },
      });

      return response.data;
    } catch (error) {
      throw new Error(`Session refresh failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Clear all user-related data from localStorage
   * Note: This is now used only for clearing non-store data during logout
   */
  clearSessionLocally(): void {
    // Clear app-specific items that are user-related but not stored in stores
    localStorage.removeItem('webViewHeader');
    
    // Note: We don't clear 'pwa-install-dismissed' as it's device-specific, not user-specific
    // Note: We don't clear 'backendMode' as it's app configuration, not user-specific
    
    console.log('User-specific localStorage data cleared');
  }

  /**
   * Clear service worker cache for user-specific data
   */
  async clearServiceWorkerCache(): Promise<void> {
    try {
      if ('caches' in window) {
        // Clear dynamic cache (API responses) but keep static cache (app files)
        const cacheNames = await caches.keys();
        const dynamicCacheNames = cacheNames.filter(name => 
          name.includes('dynamic') || name.includes('api') || name.includes('oms-dynamic')
        );
        
        await Promise.all(
          dynamicCacheNames.map(cacheName => {
            console.log('Clearing service worker cache:', cacheName);
            return caches.delete(cacheName);
          })
        );
        
        console.log('Service worker cache cleared for user-specific data');
      }
    } catch (error) {
      console.warn('Failed to clear service worker cache:', error);
      // Don't throw error - cache clearing is not critical for logout
    }
  }
}

// Export singleton instance
export const authService = AuthService.getInstance();
