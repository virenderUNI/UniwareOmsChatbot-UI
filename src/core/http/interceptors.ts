import { RequestInterceptor, ResponseInterceptor, ErrorInterceptor, RequestConfig, ResponseConfig, HttpError } from './types';
import { errorService } from '../../services/errorService';

// Authentication interceptor
export const authInterceptor: RequestInterceptor = async (config) => {
  const authData = getAuthData();
  
  if (authData) {
    config.headers = {
      ...config.headers,
      'x-tenant-code': authData.tenantCode,
      'x-chat-session-id': authData.sessionId,
      'x-user-id': authData.userId,
    };
  }
  
  return config;
};

// Logging interceptor
export const loggingInterceptor: RequestInterceptor = (config) => {
  if (import.meta.env.DEV) {
    console.group(`🌐 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    console.log('Headers:', config.headers);
    console.log('Data:', config.data);
    console.groupEnd();
  }
  return config;
};

// Response logging interceptor
export const responseLoggingInterceptor: ResponseInterceptor = (response) => {
  if (import.meta.env.DEV) {
    console.group(`✅ API Response: ${response.config.method?.toUpperCase()} ${response.config.url}`);
    console.log('Status:', response.status);
    console.log('Data:', response.data);
    console.groupEnd();
  }
  return response;
};

// Error handling interceptor
export const errorInterceptor: ErrorInterceptor = (error, config) => {
  if (import.meta.env.DEV) {
    console.group(`❌ API Error: ${config.method?.toUpperCase()} ${config.url}`);
    console.error('Error:', error);
    console.groupEnd();
  }

  // Handle different types of errors
  if (error instanceof HttpError) {
    if (error.isAuthError()) {
      // Handle authentication errors
      handleAuthError(error);
    } else if (error.isNetworkError()) {
      // Handle network errors
      handleNetworkError(error, config);
    } else if (error.isServerError()) {
      // Handle server errors
      handleServerError(error, config);
    }
  } else {
    // Handle unexpected errors
    handleUnexpectedError(error, config);
  }

  return error;
};

// Retry interceptor for network errors
export const retryInterceptor: ErrorInterceptor = async (error, config) => {
  if (error instanceof HttpError && error.isNetworkError()) {
    const maxRetries = 3;
    const retryDelay = 1000;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        await new Promise(resolve => setTimeout(resolve, retryDelay * attempt));
        
        // Retry the request
        const response = await fetch(config.url, {
          method: config.method || 'GET',
          headers: config.headers,
          body: config.data,
          credentials: config.credentials || 'include',
        });
        
        if (response.ok) {
          const data = await response.json();
          return data;
        }
      } catch (retryError) {
        if (attempt === maxRetries) {
          break;
        }
      }
    }
  }
  
  return error;
};

// Request timing interceptor
export const timingInterceptor: RequestInterceptor = (config) => {
  config.metadata = {
    ...config.metadata,
    startTime: Date.now(),
  };
  return config;
};

// Response timing interceptor
export const responseTimingInterceptor: ResponseInterceptor = (response) => {
  const startTime = response.config.metadata?.startTime;
  if (startTime) {
    const duration = Date.now() - startTime;
    if (import.meta.env.DEV) {
      console.log(`⏱️ Request took ${duration}ms`);
    }
  }
  return response;
};

// Helper functions
function getAuthData() {
  const tenantCode = localStorage.getItem('tenantCode');
  const sessionId = localStorage.getItem('authSessionId'); // This is the auth session ID
  const userId = localStorage.getItem('userId');
  
  if (tenantCode && sessionId && userId) {
    return { tenantCode, sessionId, userId };
  }
  
  return null
}

function handleAuthError(error: HttpError) {
  errorService.handleError(error, {
    type: 'error',
    duration: 5000,
    retryable: false,
  }, {
    component: 'HttpClient',
    action: 'authentication-error',
  });
  
  // Clear auth data and redirect to login
  localStorage.removeItem('tenantCode');
  localStorage.removeItem('authSessionId'); // This is the auth session ID
  localStorage.removeItem('userId');
  
  // Emit auth error event
  window.dispatchEvent(new CustomEvent('auth-error', { detail: error }));
}

function handleNetworkError(error: HttpError, config: RequestConfig) {
  // Don't show network error toasts from HTTP client - let calling code handle them
  // This prevents duplicate toasts when ChatStore handles the same error
  console.log('🔍 HTTP Client caught network error, but not showing toast to avoid duplicates');
  
  // Only show persistent network error if it's not a chat-related request
  if (!config.url?.includes('/chat') && !config.url?.includes('/api/chat') && !config.url?.includes('/local-api/chat')) {
    errorService.handleError(error, {
      type: 'network',
      duration: 0, // Persistent until network returns
      retryable: true,
    }, {
      component: 'HttpClient',
      action: 'network-error',
    });
  }
}

function handleServerError(error: HttpError, config: RequestConfig) {
  errorService.handleError(error, {
    type: 'server',
    duration: 5000,
    retryable: true,
  }, {
    component: 'HttpClient',
    action: 'server-error',
  });
}

function handleUnexpectedError(error: any, config: RequestConfig) {
  // Don't show unexpected error toasts for chat-related requests - let calling code handle them
  // This prevents duplicate toasts when ChatStore handles the same error
  if (config.url?.includes('/chat') || config.url?.includes('/api/chat') || config.url?.includes('/local-api/chat')) {
    console.log('🔍 HTTP Client caught unexpected error for chat request, but not showing toast to avoid duplicates');
    return;
  }
  
  errorService.handleError(error, {
    type: 'error',
    duration: 5000,
    retryable: false,
  }, {
    component: 'HttpClient',
    action: 'unexpected-error',
  });
}

// Export all interceptors
export const interceptors = {
  auth: authInterceptor,
  logging: loggingInterceptor,
  responseLogging: responseLoggingInterceptor,
  error: errorInterceptor,
  retry: retryInterceptor,
  timing: timingInterceptor,
  responseTiming: responseTimingInterceptor,
};
