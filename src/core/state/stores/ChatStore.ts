import { Store } from '../Store';
import { authService } from '../../api/services/AuthService';
import { chatService, ChatMessage, ChatResponse, ChatSession } from '../../api/services/ChatService';
import { errorService } from '../../../services/errorService';

export interface ChatState {
  messages: ChatMessage[];
  currentSession: ChatSession | null;
  sessions: ChatSession[];
  isLoading: boolean;
  isSending: boolean;
  error: string | null;
  isTyping: boolean;
  lastMessageId: string | null;
  lastFailedMessageId: string | null; // Direct reference to last failed message
  hasMoreHistory: boolean;
  isHistoryLoading: boolean;
}

export interface ChatActions {
  sendMessage: (message: string) => Promise<void>;
  sendConversation: (messages: ChatMessage[]) => Promise<void>;
  addMessage: (message: ChatMessage) => void;
  updateMessage: (messageId: string, updates: Partial<ChatMessage>) => void;
  clearMessages: () => void;
  loadChatHistory: (limit?: number, offset?: number) => Promise<void>;
  clearChatHistory: () => Promise<void>;
  loadSessions: () => Promise<void>;
  switchSession: (sessionId: string) => Promise<void>;
  endSession: () => Promise<void>;
  setTyping: (isTyping: boolean) => void;
  setError: (error: string | null) => void;
  setLoading: (loading: boolean) => void;
  setSending: (sending: boolean) => void;
}

export class ChatStore extends Store<ChatState> {
  private actions: ChatActions;

  constructor() {
    super({
      name: 'chat',
      initialState: {
        messages: [],
        currentSession: null,
        sessions: [],
        isLoading: false,
        isSending: false,
        error: null,
        isTyping: false,
        lastMessageId: null,
        lastFailedMessageId: null,
        hasMoreHistory: true,
        isHistoryLoading: false,
      },
      persist: true,
      storageKey: 'chat_store',
    });

    this.actions = this.createActions();
  }

  /**
   * Get chat actions
   */
  getActions(): ChatActions {
    return this.actions;
  }

  /**
   * Create chat actions
   */
  private createActions(): ChatActions {
    return {
      sendMessage: async (message: string) => {
        // Define userMessage outside try block so it's accessible in catch block
        const userMessage: ChatMessage = {
          role: 'user',
          parts: [message],
          timestamp: new Date().toISOString(),
          id: `user_${Date.now()}`,
          status: 'sent', // Start with sent status, no sending state
        };

        try {
          this.updateState({ isSending: true, error: null });

          // Add user message to state with sent status (no sending state)
          this.updateState({
            messages: [...this.getState().messages, userMessage],
            isTyping: false, // Don't start typing until bot response is received
          });

          // Get current session info
          const currentState = this.getState();
          if (!currentState.currentSession?.sessionId) {
            throw new Error('No active chat session');
          }

          // Send message to API
          const response = await chatService.sendMessage(
            message,
            currentState.currentSession.sessionId,
            currentState.currentSession.userId,
            currentState.currentSession.tenantCode
          );

          // Update user message to sent status
          const updatedMessages = this.getState().messages.map(msg => 
            msg.id === userMessage.id ? { ...msg, status: 'sent' } : msg
          );

          // Add assistant response
          const assistantMessage: ChatMessage = {
            role: 'assistant',
            parts: [response.response],
            timestamp: new Date().toISOString(),
            id: response.messageId || `assistant_${Date.now()}`,
            status: 'sent',
          };

          this.updateState({
            messages: [...updatedMessages, assistantMessage],
            isSending: false,
            isTyping: true, // Start typing effect after bot response is received
            lastMessageId: assistantMessage.id,
            lastFailedMessageId: null, // Clear failed message ID on successful send
          });
        } catch (error) {
          console.error('Message sending error:', error);
          
          // Determine error type
          const isNetworkError = error instanceof Error && (
            error.message.includes('Failed to fetch') ||
            error.message.includes('NetworkError') ||
            error.message.includes('ERR_NETWORK') ||
            error.message.includes('timeout')
          );
          
          const isServerError = error instanceof Error && (
            error.message.includes('500') ||
            error.message.includes('502') ||
            error.message.includes('503') ||
            error.message.includes('504')
          );

          if (isNetworkError) {
            // Network failure - mark user message as failed with retry option
            const updatedMessages = this.getState().messages.map(msg => 
              msg.id === userMessage.id ? { 
                ...msg, 
                status: 'failed' as const, 
                error: 'Could not send message. Please check your connection and try again.' 
              } : msg
            );
            
            this.updateState({
              messages: updatedMessages as ChatMessage[],
              isSending: false,
              isTyping: false,
              lastFailedMessageId: userMessage.id, // Set as last failed message
            });
          } else if (isServerError) {
            // Server error (5xx) - mark user message as failed with retry option
            const updatedMessages = this.getState().messages.map(msg => 
              msg.id === userMessage.id ? { 
                ...msg, 
                status: 'failed' as const, 
                error: 'Server error. Please try again.' 
              } : msg
            );
            
            this.updateState({
              messages: updatedMessages as ChatMessage[],
              isSending: false,
              isTyping: false,
              lastFailedMessageId: userMessage.id, // Set as last failed message
            });

            // Show error popup for server connectivity issues
            errorService.handleError(error, {
              type: 'error',
              duration: 5000,
            }, {
              component: 'ChatStore',
              action: 'send-message',
            });
          } else {
            // Other errors (4xx, validation, etc.) - handle inline with bot message, no popup
            const updatedMessages = this.getState().messages.map(msg => 
              msg.id === userMessage.id ? { ...msg, status: 'sent' } : msg
            );
            
            const errorMessage: ChatMessage = {
              role: 'assistant',
              parts: [`I encountered an issue: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again.`],
              timestamp: new Date().toISOString(),
              id: `error_${Date.now()}`,
              status: 'sent',
            };
            
            this.updateState({
              messages: [...updatedMessages, errorMessage],
              isSending: false,
              isTyping: false,
              lastMessageId: errorMessage.id,
              lastFailedMessageId: null, // Clear failed message ID since we handled the error gracefully
              error: null, // No popup for these errors
            });
          }
        }
      },

      sendConversation: async (messages: ChatMessage[]) => {
        try {
          this.updateState({ isSending: true, error: null });

          const currentSession = this.getState().currentSession;
          if (!currentSession?.sessionId) {
            throw new Error('No active chat session');
          }

          const response = await chatService.sendConversation(
            messages,
            currentSession.sessionId,
            currentSession.userId,
            currentSession.tenantCode
          );

          const assistantMessage: ChatMessage = {
            role: 'assistant',
            parts: [response.response],
            timestamp: new Date().toISOString(),
            id: response.messageId || `assistant_${Date.now()}`,
          };

          this.updateState({
            messages: [...this.getState().messages, assistantMessage],
            isSending: false,
            lastMessageId: assistantMessage.id,
            lastFailedMessageId: null, // Clear failed message ID on successful conversation send
          });
        } catch (error) {
          this.updateState({
            isSending: false,
            error: error instanceof Error ? error.message : 'Failed to send conversation',
          });

          errorService.handleError(error, {
            type: 'error',
            duration: 5000,
          }, {
            component: 'ChatStore',
            action: 'send-conversation',
          });

          throw error;
        }
      },

      addMessage: (message: ChatMessage) => {
        this.updateState({
          messages: [...this.getState().messages, message],
        });
      },

      updateMessage: (messageId: string, updates: Partial<ChatMessage>) => {
        const currentMessages = this.getState().messages;
        const updatedMessages = currentMessages.map(message =>
          message.id === messageId ? { ...message, ...updates } : message
        );

        this.updateState({ messages: updatedMessages });
      },

      clearMessages: () => {
        this.updateState({ messages: [] });
      },

      loadChatHistory: async (limit: number = 50, offset: number = 0) => {
        try {
          console.log('Loading chat history (not implemented in backend yet)...');
          this.updateState({ isHistoryLoading: true });

          const currentSession = this.getState().currentSession;
          if (!currentSession?.sessionId) {
            throw new Error('No active chat session');
          }

          // Chat history is not implemented in backend yet
          // For now, just set empty messages and mark as no more history
          console.log('Chat history not available - starting with empty conversation');
          
          this.updateState({
            messages: [],
            isHistoryLoading: false,
            hasMoreHistory: false,
          });
        } catch (error) {
          console.error('Error in loadChatHistory:', error);
          this.updateState({
            isHistoryLoading: false,
            error: error instanceof Error ? error.message : 'Failed to load chat history',
          });

          errorService.handleError(error, {
            type: 'error',
            duration: 5000,
          }, {
            component: 'ChatStore',
            action: 'load-history',
          });
        }
      },

      clearChatHistory: async () => {
        try {
          const currentSession = this.getState().currentSession;
          if (!currentSession?.sessionId) {
            throw new Error('No active chat session');
          }

          await chatService.clearChatHistory(
            currentSession.sessionId,
            currentSession.userId,
            currentSession.tenantCode
          );

          this.updateState({ messages: [] });
        } catch (error) {
          errorService.handleError(error, {
            type: 'error',
            duration: 5000,
          }, {
            component: 'ChatStore',
            action: 'clear-history',
          });

          throw error;
        }
      },

      loadSessions: async () => {
        try {
          this.updateState({ isLoading: true });

          // Get current credentials from auth store
          const credentials = authService.validateSessionLocally();
          
          if (!credentials) {
            throw new Error('No authentication credentials found');
          }

          // Initialize chat session with the backend
          const chatResponse = await authService.initiateChat(credentials);
          
          // Create a session based on the chat response
          const session: ChatSession = {
            sessionId: chatResponse.sessionId,
            userId: chatResponse.userId,
            tenantCode: credentials.tenantCode,
            createdAt: new Date().toISOString(),
            lastActivity: new Date().toISOString(),
          };

          this.updateState({
            sessions: [session],
            currentSession: session,
            isLoading: false,
          });
        } catch (error) {
          this.updateState({
            isLoading: false,
            error: error instanceof Error ? error.message : 'Failed to load sessions',
          });

          errorService.handleError(error, {
            type: 'error',
            duration: 5000,
          }, {
            component: 'ChatStore',
            action: 'load-sessions',
          });
        }
      },

      switchSession: async (sessionId: string) => {
        try {
          this.updateState({ isLoading: true });

          const session = this.getState().sessions.find(s => s.sessionId === sessionId);
          if (!session) {
            throw new Error('Session not found');
          }

          this.updateState({
            currentSession: session,
            messages: [], // Clear messages when switching sessions
            isLoading: false,
          });

          // Load history for the new session
          await this.actions.loadChatHistory();
        } catch (error) {
          this.updateState({
            isLoading: false,
            error: error instanceof Error ? error.message : 'Failed to switch session',
          });

          errorService.handleError(error, {
            type: 'error',
            duration: 5000,
          }, {
            component: 'ChatStore',
            action: 'switch-session',
          });
        }
      },

      endSession: async () => {
        try {
          const currentSession = this.getState().currentSession;
          if (!currentSession?.sessionId) {
            throw new Error('No active chat session');
          }

          await chatService.endSession(
            currentSession.sessionId,
            currentSession.userId,
            currentSession.tenantCode
          );

          this.updateState({
            currentSession: null,
            messages: [],
          });
        } catch (error) {
          errorService.handleError(error, {
            type: 'error',
            duration: 5000,
          }, {
            component: 'ChatStore',
            action: 'end-session',
          });

          throw error;
        }
      },

      setTyping: (isTyping: boolean) => {
        this.updateState({ isTyping });
      },

      setError: (error: string | null) => {
        this.updateState({ error });
      },

      setLoading: (loading: boolean) => {
        this.updateState({ isLoading: loading });
      },

      setSending: (sending: boolean) => {
        this.updateState({ isSending: sending });
      },
    };
  }

  /**
   * Get current session
   */
  getCurrentSession(): ChatSession | null {
    return this.getState().currentSession;
  }

  /**
   * Get messages for current session
   */
  getMessages(): ChatMessage[] {
    return this.getState().messages;
  }

  /**
   * Get user messages only
   */
  getUserMessages(): ChatMessage[] {
    return this.getState().messages.filter(message => message.role === 'user');
  }

  /**
   * Get assistant messages only
   */
  getAssistantMessages(): ChatMessage[] {
    return this.getState().messages.filter(message => message.role === 'assistant');
  }

  /**
   * Get last message
   */
  getLastMessage(): ChatMessage | null {
    const messages = this.getState().messages;
    return messages.length > 0 ? messages[messages.length - 1] : null;
  }

  /**
   * Check if there are any messages
   */
  hasMessages(): boolean {
    return this.getState().messages.length > 0;
  }

  /**
   * Get message by ID
   */
  getMessageById(messageId: string): ChatMessage | null {
    return this.getState().messages.find(message => message.id === messageId) || null;
  }
}

// Export singleton instance
export const chatStore = new ChatStore();
