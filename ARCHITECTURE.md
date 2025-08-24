# OMSBotUI - World-Class Modular Architecture

## Overview

This application has been rearchitected with a world-class modular design that provides:

- **Clean Separation of Concerns**: Each module has a single responsibility
- **Type Safety**: Full TypeScript support with comprehensive type definitions
- **Testability**: Modular design makes unit testing straightforward
- **Scalability**: Easy to add new features without affecting existing code
- **Maintainability**: Clear structure and consistent patterns

## Architecture Layers

```
src/
├── core/                    # Core business logic
│   ├── api/                # API layer
│   │   ├── http/           # HTTP client with interceptors
│   │   └── services/       # API services
│   ├── state/              # State management
│   │   ├── stores/         # State stores
│   │   └── Store.ts        # Base store class
│   └── hooks/              # React hooks
├── components/             # React components
├── services/               # Legacy services (deprecated)
└── utils/                  # Utility functions
```

## Core Modules

### 1. HTTP Client (`src/core/http/`)

A robust HTTP client with interceptors for authentication, logging, error handling, and retry logic.

**Features:**
- Request/response interceptors
- Automatic authentication header injection
- Error categorization and handling
- Retry logic with exponential backoff
- Request timing and logging
- TypeScript support

**Usage:**
```typescript
import { apiClient } from '../core/http/ApiClient';

// Simple GET request
const data = await apiClient.get('/api/endpoint');

// POST with data
const response = await apiClient.post('/api/endpoint', { key: 'value' });
```

### 2. API Services (`src/core/api/services/`)

Modular API services that encapsulate business logic for different domains.

**Available Services:**
- `AuthService`: Authentication and session management
- `ChatService`: Chat functionality and message handling

**Features:**
- Singleton pattern for consistent state
- Comprehensive error handling
- Type-safe API calls
- Local storage integration

**Usage:**
```typescript
import { authService, chatService } from '../core/api';

// Authentication
await authService.verifySession(credentials);
await authService.login(credentials);

// Chat
await chatService.sendMessage(message, sessionId, userId, tenantCode);
const history = await chatService.getChatHistory(sessionId, userId, tenantCode);
```

### 3. State Management (`src/core/state/`)

A lightweight, observable state management system with persistence support.

**Features:**
- Observable state changes
- Local storage persistence
- Event-driven architecture
- TypeScript support
- Multiple store management

**Usage:**
```typescript
import { Store } from '../core/state/Store';

const store = new Store({
  name: 'myStore',
  initialState: { count: 0 },
  persist: true
});

// Subscribe to changes
const unsubscribe = store.subscribe((state) => {
  console.log('State changed:', state);
});

// Update state
store.updateState({ count: 1 });
```

### 4. React Hooks (`src/core/hooks/`)

Custom React hooks that provide easy access to stores and state.

**Available Hooks:**
- `useStore`: Subscribe to store changes
- `useAuth`: Authentication state and actions
- `useChat`: Chat state and actions

**Usage:**
```typescript
import { useAuth, useChat } from '../core/hooks';

function MyComponent() {
  const { isAuthenticated, userId } = useAuth();
  const { messages, sendMessage } = useChat();
  
  // Component logic
}
```

## Store Architecture

### Auth Store

Manages authentication state including:
- User credentials
- Session information
- Authentication status
- Loading states
- Error handling

### Chat Store

Manages chat functionality including:
- Message history
- Current session
- Typing indicators
- Loading states
- Error handling

## Interceptors

The HTTP client uses interceptors for cross-cutting concerns:

1. **Authentication Interceptor**: Automatically adds auth headers
2. **Logging Interceptor**: Logs requests/responses in development
3. **Error Interceptor**: Handles and categorizes errors
4. **Retry Interceptor**: Retries failed network requests
5. **Timing Interceptor**: Measures request performance

## Error Handling

Comprehensive error handling with:
- Error categorization (network, server, auth, validation)
- User-friendly error messages
- Retry logic for transient failures
- Error reporting and logging
- Toast notifications

## Type Safety

Full TypeScript support with:
- Comprehensive type definitions
- Interface contracts
- Generic types for flexibility
- Strict type checking

## Migration Guide

### From Old Architecture

1. **Replace direct API calls**:
   ```typescript
   // Old
   const response = await fetch('/api/endpoint');
   
   // New
   const response = await apiClient.get('/api/endpoint');
   ```

2. **Replace useState with stores**:
   ```typescript
   // Old
   const [user, setUser] = useState(null);
   
   // New
   const { user } = useAuth();
   ```

3. **Replace manual error handling**:
   ```typescript
   // Old
   try {
     await apiCall();
   } catch (error) {
     console.error(error);
   }
   
   // New
   // Error handling is automatic via interceptors
   await apiCall();
   ```

## Best Practices

1. **Use the new hooks** instead of direct store access
2. **Leverage interceptors** for cross-cutting concerns
3. **Use TypeScript** for all new code
4. **Follow the singleton pattern** for services
5. **Subscribe to store changes** instead of polling
6. **Handle errors gracefully** using the error service

## Testing

The modular architecture makes testing straightforward:

```typescript
// Test API services
import { authService } from '../core/api/services/AuthService';

// Test stores
import { authStore } from '../core/state/stores/AuthStore';

// Test hooks
import { renderHook } from '@testing-library/react';
import { useAuth } from '../core/hooks/useAuth';
```

## Performance

- **Lazy loading**: Services are loaded on demand
- **Memoization**: Hooks use React's memoization
- **Debouncing**: Optional debounced state updates
- **Efficient subscriptions**: Automatic cleanup of listeners

## Future Enhancements

1. **WebSocket support** for real-time chat
2. **Offline support** with service workers
3. **Caching layer** for API responses
4. **Analytics integration**
5. **A/B testing support**
6. **Internationalization**

## Contributing

When adding new features:

1. Create new services in `src/core/api/services/`
2. Create new stores in `src/core/state/stores/`
3. Create new hooks in `src/core/hooks/`
4. Update types in the appropriate service files
5. Add tests for new functionality
6. Update this documentation

## Support

For questions about the architecture, refer to:
- Type definitions in the service files
- Example usage in existing components
- This documentation
- The test files for implementation examples
