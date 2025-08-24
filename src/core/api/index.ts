// HTTP Client exports
export { HttpClient } from '../http/HttpClient';
export { ApiClient, apiClient } from '../http/ApiClient';
export * from '../http/types';
export * from '../http/interceptors';

// Service exports
export { AuthService, authService } from './services/AuthService';
export { ChatService, chatService } from './services/ChatService';

// Type exports
export type { LoginCredentials, SessionData, AuthResponse } from './services/AuthService';
export type { ChatMessage, ChatRequest, ChatResponse, ChatSession } from './services/ChatService';
