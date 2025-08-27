export const API_BASE_URL = "https://r28fisu1gi.execute-api.ap-south-1.amazonaws.com";
export const STAGING_API_BASE_URL = "http://localhost:8001";

// Check if we're in development mode (Vite dev server)
const isDevelopment = import.meta.env.DEV;

// Check for backend mode (environment variable first, then URL parameter, then localStorage)
const getBackendMode = () => {
  // Check environment variable first (highest priority)
  const envBackend = import.meta.env.VITE_BACKEND_MODE;
  
  // Check URL parameter second
  const urlParams = new URLSearchParams(window.location.search);
  const urlBackend = urlParams.get('backend');
  
  // Check localStorage as fallback
  const storedMode = localStorage.getItem('backendMode');
  
  // Priority: ENV > URL > localStorage > default
  return envBackend || urlBackend || storedMode || 'aws';
};

const backendMode = getBackendMode();

// Use different endpoints based on backend mode
export const ENDPOINTS = {
  CHAT_INITIATE: isDevelopment 
    ? (backendMode === 'local' ? `/local-api/chat/initiate` : `/api/chat/initiate`)
    : `${API_BASE_URL}/chat/initiate`,
  CHAT: isDevelopment 
    ? (backendMode === 'local' ? `/local-api/chat` : `/api/chat`)
    : `${API_BASE_URL}/chat`,
  LOGIN: isDevelopment 
    ? (backendMode === 'local' ? `/local-api/login` : `/api/login`)
    : `${API_BASE_URL}/login`,
  SESSION: isDevelopment 
    ? (backendMode === 'local' ? `/local-api/session/verify` : `/api/session/verify`)
    : `${API_BASE_URL}/session/verify`,
  UNIWARE_API: isDevelopment 
    ? (backendMode === 'local' ? `/local-api/uniware-api` : `/api/uniware-api`)
    : `${API_BASE_URL}/uniware-api`
};

// Helper function to switch backend mode
export const switchBackendMode = (mode: 'aws' | 'local') => {
  localStorage.setItem('backendMode', mode);
  window.location.reload();
};

// Helper function to get current backend info
export const getBackendInfo = () => {
  if (!isDevelopment) {
    return { mode: 'production', url: API_BASE_URL };
  }
  
  return {
    mode: backendMode,
    url: backendMode === 'local' ? 'http://localhost:8001' : 'AWS API Gateway',
    proxyPath: backendMode === 'local' ? '/local-api' : '/api',
    source: import.meta.env.VITE_BACKEND_MODE ? 'environment' : 'url/localStorage'
  };
};