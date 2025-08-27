# Uniware Access Token Integration

This document describes how the uniware access token is integrated into the OMS Bot UI application and how to use it for making API calls to the uniware backend system.

## Overview

The uniware access token is obtained during the login process and is used to authenticate API calls to the uniware backend system. The token is automatically managed by the authentication system and is included in all uniware API requests.

## Architecture

### 1. Token Storage
- The uniware access token is stored in the `AuthStore` state
- It's also persisted in localStorage for session restoration
- The token is automatically cleared on logout

### 2. Token Management
- **AuthService**: Handles token storage and retrieval
- **AuthStore**: Manages token state and persistence
- **AuthContext**: Provides token access to React components
- **UniwareToken Utils**: Provides utility functions for token usage

## Usage

### 1. Accessing the Token in Components

```typescript
import { useUniwareToken } from '../hooks/useUniwareToken';

const MyComponent = () => {
  const { uniwareAccessToken, hasToken, canMakeApiCall } = useUniwareToken();
  
  // Check if token is available
  if (!canMakeApiCall()) {
    return <div>Please login to access uniware features</div>;
  }
  
  // Use the token
  console.log('Token:', uniwareAccessToken);
};
```

### 2. Making API Calls

```typescript
import { uniwareApi } from '../services/uniwareApi';

// Fetch orders
const orders = await uniwareApi.getOrders();

// Create a new order
const newOrder = await uniwareApi.createOrder({
  customerId: '123',
  items: [...],
  // ... other order data
});

// Update an order
const updatedOrder = await uniwareApi.updateOrder('order-123', {
  status: 'shipped'
});
```

### 3. Direct API Service Usage

```typescript
import { uniwareApiService } from '../services/uniwareApi';

// Custom API call
const customData = await uniwareApiService.post('/custom-endpoint', {
  data: 'value'
});
```

### 4. Utility Functions

```typescript
import { getUniwareHeaders, hasUniwareAccessToken } from '../utils/uniwareToken';

// Check if token exists
if (hasUniwareAccessToken()) {
  // Get headers for custom fetch
  const headers = getUniwareHeaders();
  
  const response = await fetch('https://api.uniware.com/endpoint', {
    headers
  });
}
```

## API Endpoints

The uniware API service provides methods for common operations:

### Orders
- `uniwareApi.getOrders(params?)` - Get all orders
- `uniwareApi.getOrder(orderId)` - Get specific order
- `uniwareApi.createOrder(orderData)` - Create new order
- `uniwareApi.updateOrder(orderId, orderData)` - Update order
- `uniwareApi.deleteOrder(orderId)` - Delete order

### Products
- `uniwareApi.getProducts(params?)` - Get all products
- `uniwareApi.getProduct(productId)` - Get specific product
- `uniwareApi.createProduct(productData)` - Create new product
- `uniwareApi.updateProduct(productId, productData)` - Update product
- `uniwareApi.deleteProduct(productId)` - Delete product

### Inventory
- `uniwareApi.getInventory(params?)` - Get inventory items
- `uniwareApi.getInventoryItem(itemId)` - Get specific inventory item
- `uniwareApi.updateInventory(itemId, inventoryData)` - Update inventory

### Customers
- `uniwareApi.getCustomers(params?)` - Get all customers
- `uniwareApi.getCustomer(customerId)` - Get specific customer
- `uniwareApi.createCustomer(customerData)` - Create new customer
- `uniwareApi.updateCustomer(customerId, customerData)` - Update customer

### Analytics
- `uniwareApi.getAnalytics(params?)` - Get analytics data
- `uniwareApi.getReports(params?)` - Get reports

## Configuration

### Backend Integration

The uniware API calls are now routed through the chat server backend to avoid CORS issues and provide better security:

```
/api/uniware-api/{uniware_api_path}
```

For example:
- Dashboard data: `/api/uniware-api/data/admin/widget/get`
- Orders: `/api/uniware-api/orders`
- Products: `/api/uniware-api/products`

The backend handles the actual communication with the uniware API using the tenant-specific URL and authentication tokens. The frontend sends the uniware access token, tenant code, and chat session ID as headers:

- `Authorization: Bearer {uniware_access_token}`
- `X-Tenant-Code: {tenant_code}`
- `X-Chat-Session-Id: {session_id}`

## Error Handling

The uniware API service includes built-in error handling:

- **401/403 Errors**: Token is invalid or expired
- **Network Errors**: Connection issues
- **API Errors**: Server-side errors

All errors are thrown with descriptive messages that can be caught and handled by your components.

## Security Considerations

1. **Token Storage**: Tokens are stored in localStorage and should be considered sensitive
2. **Token Expiration**: Handle token expiration gracefully
3. **HTTPS**: Always use HTTPS for API calls in production
4. **Token Rotation**: Consider implementing token refresh mechanisms

## Example Component

See `src/components/UniwareExample.tsx` for a complete example of how to use the uniware access token and API service.

## Troubleshooting

### Common Issues

1. **"Uniware access token not available"**
   - User needs to login again
   - Check if the login response includes the token

2. **"401 Unauthorized"**
   - Token may be expired
   - User needs to re-authenticate

3. **"Network Error"**
   - Check internet connection
   - Verify API endpoint is accessible

### Debug Mode

Enable debug logging by checking the browser console for:
- Login response details
- API call logs
- Error messages

## Migration Guide

If you're migrating from a different authentication system:

1. Update login response handling to include `uniwareAccessToken`
2. Replace direct API calls with `uniwareApi` service
3. Update components to use `useUniwareToken` hook
4. Test token persistence and session restoration
