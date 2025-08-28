import { HttpClient } from './HttpClient';
import { ApiConfig } from './types';
import { interceptors } from './interceptors';
import { ENDPOINTS } from '../../api/endpoints';

export class ApiClient {
  private httpClient: HttpClient;

  constructor(config: ApiConfig) {
    this.httpClient = new HttpClient(config);
    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptors (order matters)
    this.httpClient.addRequestInterceptor(interceptors.timing);
    this.httpClient.addRequestInterceptor(interceptors.auth);
    this.httpClient.addRequestInterceptor(interceptors.logging);

    // Response interceptors
    this.httpClient.addResponseInterceptor(interceptors.responseTiming);
    this.httpClient.addResponseInterceptor(interceptors.responseLogging);

    // Error interceptors
    this.httpClient.addErrorInterceptor(interceptors.retry);
    this.httpClient.addErrorInterceptor(interceptors.error);
  }

  // Expose the HTTP client methods
  get http() {
    return this.httpClient;
  }

  // Convenience methods for common operations
  async get<T = any>(url: string, config?: any): Promise<T> {
    return this.httpClient.get<T>(url, config);
  }

  async post<T = any>(url: string, data?: any, config?: any): Promise<T> {
    return this.httpClient.post<T>(url, data, config);
  }

  async put<T = any>(url: string, data?: any, config?: any): Promise<T> {
    return this.httpClient.put<T>(url, data, config);
  }

  async patch<T = any>(url: string, data?: any, config?: any): Promise<T> {
    return this.httpClient.patch<T>(url, data, config);
  }

  async delete<T = any>(url: string, config?: any): Promise<T> {
    return this.httpClient.delete<T>(url, config);
  }
}

// Get the appropriate base URL based on environment
const getBaseURL = () => {
  // In development, use relative URLs that will be handled by the proxy
  if (import.meta.env.DEV) {
    return '';
  }
  
  // In production, use the direct AWS API Gateway URL
  return import.meta.env.VITE_API_BASE_URL || 'https://r28fisu1gi.execute-api.ap-south-1.amazonaws.com';
};

// Export a singleton instance
export const apiClient = new ApiClient({
  baseURL: getBaseURL(),
  defaultHeaders: {
    'Content-Type': 'application/json',
  },
  timeout: 180000,
});
