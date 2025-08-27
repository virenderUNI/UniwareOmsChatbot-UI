// Core module exports
export * from './api';
export * from './state';
export * from './hooks/useStore';
export * from './hooks/useAuth';
export * from './hooks/useChat';

// Re-export commonly used types
export type { 
  LoginCredentials, 
  SessionData, 
  AuthResponse,
  ChatMessage, 
  ChatRequest, 
  ChatResponse, 
  ChatSession 
} from './api';

// Uniware-related exports
export { uniwareApiService, uniwareApi } from '../services/uniwareApi';
export { getUniwareAccessToken, hasUniwareAccessToken, getUniwareHeaders, getTenantCode, hasTenantCode, getChatSessionId, hasChatSessionId } from '../utils/uniwareToken';

export type { 
  AuthState, 
  AuthActions,
  ChatState, 
  ChatActions 
} from './state';
