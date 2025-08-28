import { getUniwareHeaders, getUniwareHeadersWith } from '../utils/uniwareToken';
import { authStore } from '../core/state/stores/AuthStore';
import { ENDPOINTS } from '../api/endpoints';
import { apiClient } from '../core/api';
import { FacilitiesResponse, SwitchFacilityResponse } from '../types/dashboard';

// Get uniware API base URL - now using the chat server backend
const getUniwareApiBaseUrl = (): string => {
  const state = authStore.getState();
  const tenantCode = state.tenantCode;
  
  if (!tenantCode) {
    throw new Error('Tenant code not available. Please login again.');
  }
  
  // Use the chat server backend for all uniware API calls
  // The backend will handle the actual uniware API communication
  return ENDPOINTS.UNIWARE_API;
};

/**
 * Uniware API Service
 * Handles all API calls to the uniware backend system
 */
export class UniwareApiService {
  private static instance: UniwareApiService;

  private constructor() {}

  static getInstance(): UniwareApiService {
    if (!UniwareApiService.instance) {
      UniwareApiService.instance = new UniwareApiService();
    }
    return UniwareApiService.instance;
  }

  /**
   * Make a GET request to uniware API
   */
  async get<T>(endpoint: string, additionalHeaders?: Record<string, string>): Promise<T> {
    const headers = additionalHeaders ? getUniwareHeadersWith(additionalHeaders) : getUniwareHeaders();
    const fullUrl = `${getUniwareApiBaseUrl()}${endpoint}`;
    
    return apiClient.get<T>(fullUrl, {
      headers,
    });
  }

  /**
   * Make a POST request to uniware API
   */
  async post<T>(endpoint: string, data?: any, additionalHeaders?: Record<string, string>): Promise<T> {
    try {
      const headers = additionalHeaders ? getUniwareHeadersWith(additionalHeaders) : getUniwareHeaders();
      const fullUrl = `${getUniwareApiBaseUrl()}${endpoint}`;
      
      console.log('Making Uniware API request:', {
        url: fullUrl,
        method: 'POST',
        hasData: !!data,
        hasHeaders: !!headers
      });
      
      const result = await apiClient.post<T>(fullUrl, data, {
        headers,
      });

      console.log('Uniware API response successful');
      return result;
    } catch (error) {
      console.error('Uniware API request failed:', error);
      
      // Handle specific error types
      if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
        throw new Error('Network error: Unable to connect to Uniware API. Please check your internet connection and try again.');
      }
      
      throw error;
    }
  }

  /**
   * Make a PUT request to uniware API
   */
  async put<T>(endpoint: string, data?: any, additionalHeaders?: Record<string, string>): Promise<T> {
    const headers = additionalHeaders ? getUniwareHeadersWith(additionalHeaders) : getUniwareHeaders();
    const fullUrl = `${getUniwareApiBaseUrl()}${endpoint}`;
    
    return apiClient.put<T>(fullUrl, data, {
      headers,
    });
  }

  /**
   * Make a DELETE request to uniware API
   */
  async delete<T>(endpoint: string, additionalHeaders?: Record<string, string>): Promise<T> {
    const headers = additionalHeaders ? getUniwareHeadersWith(additionalHeaders) : getUniwareHeaders();
    const fullUrl = `${getUniwareApiBaseUrl()}${endpoint}`;
    
    return apiClient.delete<T>(fullUrl, {
      headers,
    });
  }

  /**
   * Make a PATCH request to uniware API
   */
  async patch<T>(endpoint: string, data?: any, additionalHeaders?: Record<string, string>): Promise<T> {
    const headers = additionalHeaders ? getUniwareHeadersWith(additionalHeaders) : getUniwareHeaders();
    const fullUrl = `${getUniwareApiBaseUrl()}${endpoint}`;
    
    return apiClient.patch<T>(fullUrl, data, {
      headers,
    });
  }
}

// Export singleton instance
export const uniwareApiService = UniwareApiService.getInstance();

// Example usage functions for common uniware operations
export const uniwareApi = {
  // Orders
  getOrders: (params?: any) => uniwareApiService.get('/orders', params),
  getOrder: (orderId: string) => uniwareApiService.get(`/orders/${orderId}`),
  createOrder: (orderData: any) => uniwareApiService.post('/orders', orderData),
  updateOrder: (orderId: string, orderData: any) => uniwareApiService.put(`/orders/${orderId}`, orderData),
  deleteOrder: (orderId: string) => uniwareApiService.delete(`/orders/${orderId}`),

  // Products
  getProducts: (params?: any) => uniwareApiService.get('/products', params),
  getProduct: (productId: string) => uniwareApiService.get(`/products/${productId}`),
  createProduct: (productData: any) => uniwareApiService.post('/products', productData),
  updateProduct: (productId: string, productData: any) => uniwareApiService.put(`/products/${productId}`, productData),
  deleteProduct: (productId: string) => uniwareApiService.delete(`/products/${productId}`),

  // Inventory
  getInventory: (params?: any) => uniwareApiService.get('/inventory', params),
  getInventoryItem: (itemId: string) => uniwareApiService.get(`/inventory/${itemId}`),
  updateInventory: (itemId: string, inventoryData: any) => uniwareApiService.put(`/inventory/${itemId}`, inventoryData),

  // Customers
  getCustomers: (params?: any) => uniwareApiService.get('/customers', params),
  getCustomer: (customerId: string) => uniwareApiService.get(`/customers/${customerId}`),
  createCustomer: (customerData: any) => uniwareApiService.post('/customers', customerData),
  updateCustomer: (customerId: string, customerData: any) => uniwareApiService.put(`/customers/${customerId}`, customerData),

  // Analytics
  getAnalytics: (params?: any) => uniwareApiService.get('/analytics', params),
  getReports: (params?: any) => uniwareApiService.get('/reports', params),

  // Dashboard Widgets
  getDashboardData: (timeRange: string = 'TODAY', widgetCode: string = 'REVENUE_AND_PRODUCTS_BY_PERIOD') => 
    uniwareApiService.post('/data/admin/widget/get', {
      timeRange,
      widgetCode
    }),
  
  // Overview Orders Widget
  getOverviewOrdersWidget: () => 
    uniwareApiService.post('/data/admin/widget/get', {
      widgetCode: 'OVERVIEW_ORDERS'
    }),
  
  // Top Performing Channels Widget
  getTopChannelsWidget: (timeRange: string = 'LAST_7_DAYS') => 
    uniwareApiService.post('/data/admin/widget/get', {
      timeRange,
      widgetCode: 'TOP_PERFORMING_CHANNELS'
    }),
  
  // Revenue by Days Widget
  getRevenueByDaysWidget: (timeRange: string = 'LAST_7_DAYS') => 
    uniwareApiService.post('/data/admin/widget/get', {
      widgetCode: 'REVENUE_BY_DAYS_NEW',
      timeRange
    }),
  getOverviewConnectorsWidget: () =>
    uniwareApiService.post('/data/admin/widget/get', {
      widgetCode: 'OVERVIEW_CONNECTORS'
    }),

  // Facilities
  getFacilities: () => uniwareApiService.get<FacilitiesResponse>('/data/user/facilities'),
  switchFacility: (facilityCode: string) => 
    uniwareApiService.post<SwitchFacilityResponse>('/data/user/switchfacility', {
      facilityCode
    }),
};
