import React, { useState } from 'react';
import { useUniwareToken } from '../hooks/useUniwareToken';
import { uniwareApi } from '../services/uniwareApi';
import { ENDPOINTS } from '../api/endpoints';
import { getTenantCode, getChatSessionId } from '../utils/uniwareToken';

/**
 * Example component demonstrating uniware access token usage
 */
const UniwareExample: React.FC = () => {
  const { uniwareAccessToken, hasToken, canMakeApiCall } = useUniwareToken();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiUrl, setApiUrl] = useState<string>('');

  // Get the current API URL
  React.useEffect(() => {
    try {
      const url = ENDPOINTS.UNIWARE_API;
      setApiUrl(url);
    } catch (err) {
      setApiUrl('Not available - please login');
    }
  }, []);

  const fetchOrders = async () => {
    if (!canMakeApiCall()) {
      setError('Not authenticated or no uniware token available');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const ordersData = await uniwareApi.getOrders();
      setOrders(ordersData as any[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    if (!canMakeApiCall()) {
      setError('Not authenticated or no uniware token available');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const productsData = await uniwareApi.getProducts();
      console.log('Products:', productsData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Uniware API Example</h2>
      
      {/* Token Status */}
      <div className="bg-gray-100 p-4 rounded-lg mb-6">
        <h3 className="text-lg font-semibold mb-2">Token Status</h3>
        <div className="space-y-2">
          <p><strong>Has Token:</strong> {hasToken ? 'Yes' : 'No'}</p>
          <p><strong>Can Make API Call:</strong> {canMakeApiCall() ? 'Yes' : 'No'}</p>
          <p><strong>Token Preview:</strong> {uniwareAccessToken ? `${uniwareAccessToken.substring(0, 20)}...` : 'None'}</p>
          <p><strong>Tenant Code:</strong> {getTenantCode() || 'Not available'}</p>
          <p><strong>Session ID:</strong> {getChatSessionId() || 'Not available'}</p>
          <p><strong>API URL:</strong> {apiUrl}</p>
        </div>
      </div>

      {/* API Actions */}
      <div className="space-y-4 mb-6">
        <button
          onClick={fetchOrders}
          disabled={!canMakeApiCall() || loading}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Loading...' : 'Fetch Orders'}
        </button>
        
        <button
          onClick={fetchProducts}
          disabled={!canMakeApiCall() || loading}
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed ml-2"
        >
          {loading ? 'Loading...' : 'Fetch Products'}
        </button>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Results Display */}
      {orders.length > 0 && (
        <div className="bg-white border rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-4">Orders ({orders.length})</h3>
          <div className="space-y-2">
            {orders.slice(0, 5).map((order: any, index: number) => (
              <div key={index} className="border-b pb-2">
                <p><strong>Order ID:</strong> {order.id || 'N/A'}</p>
                <p><strong>Status:</strong> {order.status || 'N/A'}</p>
                <p><strong>Customer:</strong> {order.customer?.name || 'N/A'}</p>
              </div>
            ))}
            {orders.length > 5 && (
              <p className="text-gray-500 text-sm">... and {orders.length - 5} more orders</p>
            )}
          </div>
        </div>
      )}

      {/* Usage Instructions */}
      <div className="bg-blue-50 p-4 rounded-lg mt-6">
        <h3 className="text-lg font-semibold mb-2">Usage Instructions</h3>
        <div className="text-sm space-y-2">
          <p>1. Login to get the uniware access token, tenant code, and session ID</p>
          <p>2. Use the <code>useUniwareToken</code> hook to access token functionality</p>
          <p>3. Use the <code>uniwareApi</code> service to make API calls</p>
          <p>4. Token, tenant code, and session ID are automatically included in all API requests</p>
        </div>
      </div>
    </div>
  );
};

export default UniwareExample;
