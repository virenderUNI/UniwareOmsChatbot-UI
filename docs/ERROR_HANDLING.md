# Error Handling System

This document outlines the comprehensive error handling system implemented for both mobile and web platforms, following industry best practices.

## Overview

The error handling system provides:
- **Consistent error messaging** across platforms
- **Intelligent error categorization** (network, validation, server, general)
- **Retry mechanisms** with exponential backoff
- **Accessibility features** for screen readers
- **Platform-specific optimizations** for mobile and web
- **Centralized error logging** and analytics

## Architecture

### Components

1. **ErrorService** (`src/services/errorService.ts`)
   - Centralized error handling logic
   - Error categorization and formatting
   - Retry mechanisms with exponential backoff
   - Form validation utilities

2. **ErrorToast** (`src/components/ErrorToast.tsx`)
   - Custom toast component with enhanced UX
   - Platform-specific styling and positioning
   - Accessibility features (ARIA labels, screen reader support)
   - Action buttons (Retry, Dismiss)

3. **ErrorToastProvider** (`src/components/ErrorToastProvider.tsx`)
   - Global error toast management
   - Network status monitoring
   - Event-driven error display

## Usage

### Basic Error Handling

```typescript
import { handleError } from '../services/errorService';

// Simple error handling
try {
  await someAsyncOperation();
} catch (error) {
  handleError(error, {
    type: 'error',
    duration: 5000
  }, {
    component: 'MyComponent',
    action: 'fetch-data'
  });
}
```

### Error with Retry

```typescript
import { handleError } from '../services/errorService';

const handleDataFetch = async () => {
  try {
    await fetchData();
  } catch (error) {
    handleError(error, {
      type: 'server',
      retryable: true,
      onRetry: () => handleDataFetch()
    }, {
      component: 'DataComponent',
      action: 'fetch-data'
    });
  }
};
```

### Form Validation

```typescript
import { validateForm, handleError } from '../services/errorService';

const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  
  const validationErrors = validateForm(
    { email, password },
    {
      email: ['required', 'email'],
      password: ['required', 'min:8']
    }
  );

  if (validationErrors.length > 0) {
    validationErrors.forEach(error => {
      handleError(error, { type: 'validation' }, {
        component: 'LoginForm',
        action: 'form-validation'
      });
    });
    return;
  }
  
  // Proceed with form submission
};
```

### Retry Operations

```typescript
import { retryOperation } from '../services/errorService';

const fetchWithRetry = async () => {
  return retryOperation(
    async () => {
      const response = await fetch('/api/data');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return response.json();
    },
    3, // max retries
    {
      component: 'DataFetcher',
      action: 'fetch-data'
    }
  );
};
```

## Error Types

### 1. Network Errors
- **Triggers**: Connection failures, timeouts, offline status
- **Behavior**: Persistent until network restored
- **Icon**: WiFi/WiFi-off icon
- **Actions**: Auto-retry when connection restored

### 2. Validation Errors
- **Triggers**: Form validation failures
- **Behavior**: Immediate display, short duration
- **Icon**: Alert circle
- **Actions**: User must fix input

### 3. Server Errors
- **Triggers**: 5xx HTTP errors, API failures
- **Behavior**: Retryable with exponential backoff
- **Icon**: Refresh icon
- **Actions**: Retry button available

### 4. General Errors
- **Triggers**: Unexpected errors, 4xx HTTP errors
- **Behavior**: Standard duration, dismissible
- **Icon**: Alert circle
- **Actions**: Dismiss only

## Platform-Specific Features

### Mobile Optimizations

1. **Touch-Friendly Design**
   - Minimum 44px touch targets
   - Proper spacing between interactive elements
   - Haptic feedback considerations

2. **Responsive Positioning**
   - Top-center positioning for mobile
   - Full-width with margins on small screens
   - Safe area considerations

3. **Performance**
   - Optimized animations for mobile GPUs
   - Reduced motion for accessibility
   - Efficient re-renders

### Web Optimizations

1. **Desktop UX**
   - Top-right positioning
   - Hover states and transitions
   - Keyboard navigation support

2. **Accessibility**
   - ARIA labels and roles
   - Screen reader announcements
   - Focus management
   - High contrast support

## Best Practices

### 1. Error Message Guidelines

**Do:**
- Use clear, actionable language
- Explain what went wrong
- Provide next steps when possible
- Keep messages concise but informative

**Don't:**
- Use technical jargon
- Blame the user
- Show stack traces to users
- Use generic "Something went wrong" messages

### 2. Error Categorization

```typescript
// Good: Specific error type
handleError(error, { type: 'network' }, {
  component: 'ChatAPI',
  action: 'send-message'
});

// Good: Retryable operation
handleError(error, { 
  type: 'server',
  retryable: true,
  onRetry: () => retryOperation()
});

// Good: Silent logging
handleError(error, { 
  silent: true // Don't show toast
});
```

### 3. Context Information

Always provide context for better debugging:

```typescript
handleError(error, config, {
  component: 'ComponentName',
  action: 'specific-action',
  userId: currentUser?.id
});
```

### 4. Retry Strategies

```typescript
// For critical operations
retryOperation(criticalOperation, 5, context);

// For non-critical operations
retryOperation(nonCriticalOperation, 2, context);

// For user-initiated actions
retryOperation(userAction, 1, context);
```

## Configuration

### Error Service Configuration

```typescript
// Customize retry behavior
const customRetryDelays = [1000, 3000, 10000];
errorService.setRetryDelays(customRetryDelays);

// Set maximum retries
errorService.setMaxRetries(5);
```

### Toast Configuration

```typescript
// Custom duration
handleError(error, { duration: 10000 });

// Persistent error (no auto-dismiss)
handleError(error, { duration: 0 });

// Custom error type
handleError(error, { type: 'custom-type' });
```

## Accessibility Features

### Screen Reader Support

- `role="alert"` for immediate announcements
- `aria-live="assertive"` for critical errors
- `aria-atomic="true"` for complete message reading
- Descriptive `aria-label` attributes

### Keyboard Navigation

- Tab order follows logical flow
- Escape key dismisses toasts
- Enter/Space activates buttons
- Focus management after dismissal

### Visual Accessibility

- High contrast color schemes
- Sufficient color contrast ratios
- Clear visual hierarchy
- Reduced motion support

## Testing

### Unit Tests

```typescript
// Test error categorization
test('categorizes network errors correctly', () => {
  const error = new Error('Failed to fetch');
  const result = errorService.categorizeError(error);
  expect(result).toBe('network');
});

// Test retry mechanism
test('retries failed operations', async () => {
  const mockOperation = jest.fn()
    .mockRejectedOnce(new Error('Network error'))
    .mockResolvedOnce('success');
  
  const result = await retryOperation(mockOperation, 2);
  expect(result).toBe('success');
  expect(mockOperation).toHaveBeenCalledTimes(2);
});
```

### Integration Tests

```typescript
// Test error toast display
test('displays error toast on network error', async () => {
  // Mock network error
  // Verify toast appears with correct message
  // Verify retry button is present
});

// Test form validation
test('shows validation errors for invalid form', async () => {
  // Submit invalid form
  // Verify validation errors appear
  // Verify correct error types
});
```

## Monitoring and Analytics

### Error Tracking

The system logs errors with context for debugging:

```typescript
{
  error: {
    name: 'TypeError',
    message: 'Failed to fetch',
    stack: '...'
  },
  userMessage: 'Connection failed. Please check your internet connection.',
  context: {
    component: 'ChatAPI',
    action: 'send-message',
    userId: 'user123',
    timestamp: 1640995200000
  },
  userAgent: 'Mozilla/5.0...',
  url: 'https://app.example.com/chat',
  timestamp: '2022-01-01T00:00:00.000Z'
}
```

### Performance Metrics

- Error frequency by component/action
- Retry success rates
- User interaction with error toasts
- Network error patterns

## Migration Guide

### From react-hot-toast

**Before:**
```typescript
import toast from 'react-hot-toast';

try {
  await operation();
} catch (error) {
  toast.error(error.message);
}
```

**After:**
```typescript
import { handleError } from '../services/errorService';

try {
  await operation();
} catch (error) {
  handleError(error, {
    type: 'error'
  }, {
    component: 'ComponentName',
    action: 'operation'
  });
}
```

### From manual error handling

**Before:**
```typescript
try {
  await fetch('/api/data');
} catch (error) {
  if (error.message.includes('network')) {
    showNetworkError();
  } else if (error.message.includes('401')) {
    redirectToLogin();
  } else {
    showGenericError();
  }
}
```

**After:**
```typescript
import { handleError } from '../services/errorService';

try {
  await fetch('/api/data');
} catch (error) {
  handleError(error, {
    type: 'error'
  }, {
    component: 'DataFetcher',
    action: 'fetch-data'
  });
}
```

## Troubleshooting

### Common Issues

1. **Toasts not appearing**
   - Check if ErrorToastProvider is wrapped around app
   - Verify error events are being dispatched
   - Check console for JavaScript errors

2. **Retry not working**
   - Ensure onRetry function is provided
   - Check if operation is actually retryable
   - Verify retry count configuration

3. **Accessibility issues**
   - Test with screen readers
   - Verify ARIA attributes
   - Check keyboard navigation

### Debug Mode

Enable debug logging in development:

```typescript
// In development, errors are logged to console
if (import.meta.env.DEV) {
  console.group(`🚨 Error in ${context.component} during ${context.action}`);
  console.error('Error details:', errorLog);
  console.groupEnd();
}
```

## Future Enhancements

1. **Error Analytics Dashboard**
   - Real-time error monitoring
   - Error trend analysis
   - User impact assessment

2. **Smart Retry Strategies**
   - Machine learning-based retry timing
   - User behavior-based retry decisions
   - Adaptive retry policies

3. **Enhanced Accessibility**
   - Voice command support
   - Gesture-based error dismissal
   - Customizable error preferences

4. **Internationalization**
   - Multi-language error messages
   - Locale-specific error handling
   - Cultural considerations

---

This error handling system provides a robust foundation for managing errors across platforms while maintaining excellent user experience and accessibility standards.
