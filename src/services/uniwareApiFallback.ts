import { getUniwareHeaders } from '../utils/uniwareToken';
import { authStore } from '../core/state/stores/AuthStore';

interface UniwareApiOptions {
  useProxy?: boolean;
  timeout?: number;
}

export class UniwareApiFallbackService {
  private static instance: UniwareApiFallbackService;

  private constructor() {}

  static getInstance(): UniwareApiFallbackService {
    if (!UniwareApiFallbackService.instance) {
      UniwareApiFallbackService.instance = new UniwareApiFallbackService();
    }
    return UniwareApiFallbackService.instance;
  }

  /**
   * Get the appropriate base URL for API calls
   */
  private getBaseUrl(useProxy: boolean = false): string {
    const state = authStore.getState();
    const tenantCode = state.tenantCode;
    
    if (!tenantCode) {
      throw new Error('Tenant code not available. Please login again.');
    }
    
    if (useProxy && import.meta.env.DEV) {
      return '/uniware-api';
    }
    
    return `https://${tenantCode}.unicommerce.com`;
  }

  /**
   * Make a request with timeout and fallback
   */
  private async makeRequest<T>(
    url: string, 
    options: RequestInit, 
    timeout: number = 10000
  ): Promise<T> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      return response.json();
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  /**
   * Try multiple approaches to make the API call
   */
  async postWithFallback<T>(
    endpoint: string, 
    data?: any, 
    options: UniwareApiOptions = {}
  ): Promise<T> {
    const { useProxy = false, timeout = 10000 } = options;
    const headers = getUniwareHeaders();
    const body = data ? JSON.stringify(data) : undefined;

    const requestOptions: RequestInit = {
      method: 'POST',
      headers,
      body,
    };

    // Try different approaches
    const approaches = [
      { name: 'Direct API', url: this.getBaseUrl(false) },
      { name: 'Proxy API', url: this.getBaseUrl(true) },
    ];

    // Filter approaches based on options
    const filteredApproaches = approaches.filter(approach => {
      if (useProxy) return approach.name === 'Proxy API';
      return true;
    });

    let lastError: Error | null = null;

    for (const approach of filteredApproaches) {
      try {
        console.log(`Trying ${approach.name}...`);
        const url = `${approach.url}${endpoint}`;
        
        const result = await this.makeRequest<T>(url, requestOptions, timeout);
        console.log(`${approach.name} succeeded!`);
        return result;
      } catch (error) {
        console.warn(`${approach.name} failed:`, error);
        lastError = error instanceof Error ? error : new Error('Unknown error');
        
        // If it's a CORS error, try the next approach
        if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
          continue;
        }
        
        // For other errors, throw immediately
        throw error;
      }
    }

    // If all approaches failed, throw the last error
    throw lastError || new Error('All API approaches failed');
  }

  /**
   * Get dashboard data with fallback
   */
  async getDashboardData(timeRange: string = 'TODAY', widgetCode: string = 'REVENUE_AND_PRODUCTS_BY_PERIOD') {
    return this.postWithFallback('/data/admin/widget/get', {
      timeRange,
      widgetCode
    });
  }
}

// Export singleton instance
export const uniwareApiFallback = UniwareApiFallbackService.getInstance();
