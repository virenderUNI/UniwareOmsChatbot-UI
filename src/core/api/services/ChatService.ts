import { apiClient } from '../../http/ApiClient';
import { ApiResponse } from '../../http/types';
import { ENDPOINTS } from '../../../api/endpoints';

export interface Attachment {
  type: 'url' | 'base64';
  content: string;
  filename?: string;
}

export interface ChatMessage {
  text: string;
  listOfAttachment: Attachment[];
  role: 'user' | 'assistant';
  timestamp?: string;
  id?: string;
  status?: 'sending' | 'sent' | 'failed';
  error?: string;
  hasBeenTyped?: boolean;
}

export interface ChatRequest {
  message: ChatMessage;
}

export interface ChatResponse {
  message: ChatMessage;
}

export interface ChatSession {
  sessionId: string;
  userId: string;
  tenantCode: string;
  createdAt: string;
  lastActivity: string;
}

export interface ChatInitiateResponse {
  userId: string;
  sessionId: string;
  message: string;
  userName?: string;
}

export class ChatService {
  private static instance: ChatService;

  private constructor() {}

  static getInstance(): ChatService {
    if (!ChatService.instance) {
      ChatService.instance = new ChatService();
    }
    return ChatService.instance;
  }

  /**
   * Initiate a chat session
   */
  async initiateChat(credentials: { userId: string; sessionId: string; tenantCode: string }): Promise<ChatInitiateResponse> {
    try {
      const response = await apiClient.post<any>(ENDPOINTS.CHAT_INITIATE, null, {
        headers: {
          'x-tenant-code': credentials.tenantCode,
          'x-chat-session-id': credentials.sessionId,
          'x-user-id': credentials.userId,
        },
      });

      console.log('Chat initiation response:', response);

      // Chat initiate only returns success response with no body content
      // Use the credentials to create the ChatInitiateResponse
      return {
        userId: credentials.userId,
        sessionId: credentials.sessionId, // Use header session ID as chat session ID
        message: 'Chat session initiated successfully',
        userName: credentials.userId // Use userId as userName for now
      } as ChatInitiateResponse;
    } catch (error) {
      throw new Error(`Chat initiation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Send a message to the chat API
   */
  async sendMessage(
    message: string,
    sessionId: string,
    userId: string,
    tenantCode: string
  ): Promise<ChatResponse> {
    try {
      const request: ChatRequest = {
        message: {
          role: 'user',
          text: message,
          listOfAttachment: [],
        },
      };

      const response = await apiClient.post<any>(ENDPOINTS.CHAT, request, {
        headers: {
          'x-tenant-code': tenantCode,
          'x-chat-session-id': sessionId,
          'x-user-id': userId,
        },
      });

      // Handle different response structures
      if (response && typeof response === 'object') {
        // Case 1: Direct response (what we're getting)
        if ('message' in response) {
          return response as ChatResponse;
        }
        
        // Case 2: Wrapped in data property
        if ('data' in response && response.data && typeof response.data === 'object') {
          if ('message' in response.data) {
            return response.data as ChatResponse;
          }
        }
        
        // Case 3: Nested structure (AWS API Gateway)
        if ('body' in response && response.body && typeof response.body === 'object') {
          if ('message' in response.body) {
            return response.body as ChatResponse;
          }
        }
      }

      // If we can't parse the response, throw an error
      console.error('Unexpected chat response structure:', response);
      throw new Error('Invalid response structure from chat API - missing message field');
    } catch (error) {
      throw new Error(`Failed to send message: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Send a conversation message
   */
  async sendConversation(
    message: ChatMessage,
    sessionId: string,
    userId: string,
    tenantCode: string
  ): Promise<ChatResponse> {
    try {
      const request: ChatRequest = {
        message,
      };

      const response = await apiClient.post<any>(ENDPOINTS.CHAT, request, {
        headers: {
          'x-tenant-code': tenantCode,
          'x-chat-session-id': sessionId,
          'x-user-id': userId,
        },
      });

      // Handle different response structures
      if (response && typeof response === 'object') {
        // Case 1: Direct response (what we're getting)
        if ('message' in response) {
          return response as ChatResponse;
        }
        
        // Case 2: Wrapped in data property
        if ('data' in response && response.data && typeof response.data === 'object') {
          if ('message' in response.data) {
            return response.data as ChatResponse;
          }
        }
        
        // Case 3: Nested structure (AWS API Gateway)
        if ('body' in response && response.body && typeof response.body === 'object') {
          if ('message' in response.body) {
            return response.body as ChatResponse;
          }
        }
      }

      // If we can't parse the response, throw an error
      console.error('Unexpected chat response structure:', response);
      throw new Error('Invalid response structure from chat API - missing response or type');
    } catch (error) {
      throw new Error(`Failed to send conversation: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get chat history
   */
  async getChatHistory(
    sessionId: string,
    userId: string,
    tenantCode: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<ChatMessage[]> {
    try {
      const response = await apiClient.get<ApiResponse<ChatMessage[]>>('/chat/history', {
        params: {
          sessionId,
          limit,
          offset,
        },
        headers: {
          'x-tenant-code': tenantCode,
          'x-chat-session-id': sessionId,
          'x-user-id': userId,
        },
      });

      return response.data;
    } catch (error) {
      throw new Error(`Failed to get chat history: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Clear chat history
   */
  async clearChatHistory(
    sessionId: string,
    userId: string,
    tenantCode: string
  ): Promise<void> {
    try {
      await apiClient.delete('/chat/history', {
        params: { sessionId },
        headers: {
          'x-tenant-code': tenantCode,
          'x-chat-session-id': sessionId,
          'x-user-id': userId,
        },
      });
    } catch (error) {
      throw new Error(`Failed to clear chat history: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get active chat sessions
   */
  async getActiveSessions(
    userId: string,
    tenantCode: string
  ): Promise<ChatSession[]> {
    try {
      const response = await apiClient.get<ApiResponse<ChatSession[]>>('/chat/sessions', {
        headers: {
          'x-tenant-code': tenantCode,
          'x-user-id': userId,
        },
      });

      return response.data;
    } catch (error) {
      throw new Error(`Failed to get active sessions: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * End a chat session
   */
  async endSession(
    sessionId: string,
    userId: string,
    tenantCode: string
  ): Promise<void> {
    try {
      await apiClient.post('/chat/end-session', null, {
        params: { sessionId },
        headers: {
          'x-tenant-code': tenantCode,
          'x-chat-session-id': sessionId,
          'x-user-id': userId,
        },
      });
    } catch (error) {
      throw new Error(`Failed to end session: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Upload file for chat
   */
  async uploadFile(
    file: File,
    sessionId: string,
    userId: string,
    tenantCode: string
  ): Promise<{ fileId: string; fileName: string }> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('sessionId', sessionId);

      const response = await apiClient.post<ApiResponse<{ fileId: string; fileName: string }>>(
        '/chat/upload',
        formData,
        {
          headers: {
            'x-tenant-code': tenantCode,
            'x-chat-session-id': sessionId,
            'x-user-id': userId,
          },
        }
      );

      return response.data;
    } catch (error) {
      throw new Error(`Failed to upload file: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Stream chat response (for real-time responses)
   */
  async streamChatResponse(
    message: string,
    sessionId: string,
    userId: string,
    tenantCode: string,
    onChunk: (chunk: string) => void,
    onComplete: (fullResponse: string) => void,
    onError: (error: Error) => void
  ): Promise<void> {
    try {
      const request: ChatRequest = {
        message: {
          role: 'user',
          text: message,
          listOfAttachment: [],
        },
      };

      const response = await fetch(`${apiClient.http['baseURL']}/chat/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-tenant-code': tenantCode,
          'x-chat-session-id': sessionId,
          'x-user-id': userId,
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        throw new Error(`Stream request failed: ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('No response body reader available');
      }

      let fullResponse = '';
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') {
              onComplete(fullResponse);
              return;
            }
            
            try {
              const parsed = JSON.parse(data);
              if (parsed.content) {
                fullResponse += parsed.content;
                onChunk(parsed.content);
              }
            } catch (e) {
              // Ignore parsing errors for incomplete chunks
            }
          }
        }
      }
    } catch (error) {
      onError(error instanceof Error ? error : new Error('Unknown streaming error'));
    }
  }

  /**
   * Get current session
   */
  getCurrentSession(): ChatSession | null {
    // This method should be called from the store, not the service
    // The store has access to the current state
    return null;
  }
}

// Export singleton instance
export const chatService = ChatService.getInstance();
