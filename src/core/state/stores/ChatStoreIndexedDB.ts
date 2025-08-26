import { Store } from '../Store';
import { authStore } from './AuthStore';
import { chatService, ChatMessage, ChatResponse, ChatSession as BaseChatSession } from '../../api/services/ChatService';
import { chatDatabase } from '../../storage/ChatDatabase';
import { errorService } from '../../../services/errorService';

// Session interface matching ChatDatabase
export interface ChatSession extends BaseChatSession {
  messages: ChatMessage[];
  isLoading: boolean;
  isSending: boolean;
  error: string | null;
  isTyping: boolean;
  lastMessageId: string | null;
  lastFailedMessageId: string | null;
  hasMoreHistory: boolean;
  isHistoryLoading: boolean;
  title?: string;
  metadata?: any;
}

// Simplified state interface with single source of truth
export interface ChatState {
  // Single source of truth for current session
  currentSession: ChatSession | null;
  
  // All sessions for switching (without messages to save memory)
  sessionIds: string[];
  
  // Global state
  isInitializing: boolean;
  globalError: string | null;
  isUsingIndexedDB: boolean;
}

// Simplified actions interface
export interface ChatActions {
  // Core chat operations
  sendMessage: (message: string) => Promise<void>;
  addMessage: (message: ChatMessage) => void;
  updateMessage: (messageId: string, updates: Partial<ChatMessage>) => void;
  clearMessages: () => void;
  
  // Session management
  loadSessions: () => Promise<void>;
  switchSession: (sessionId: string) => Promise<void>;
  endSession: () => Promise<void>;
  
  // State management
  setTyping: (isTyping: boolean) => void;
  setError: (error: string | null) => void;
  setLoading: (loading: boolean) => void;
  
  // Getters
  getCurrentSession: () => ChatSession | null;
  getMessages: () => ChatMessage[];
  getAllSessionIds: () => string[];
  
  // Utility methods
  refreshCurrentSessionMessages: () => Promise<void>;
  checkForStaleState: () => void;
}

export class ChatStoreIndexedDB extends Store<ChatState> {
  private actions: ChatActions;
  private isIndexedDBInitialized = false;

  constructor() {
    super({
      name: 'chat',
      initialState: {
        currentSession: null,
        sessionIds: [],
        isInitializing: false,
        globalError: null,
        isUsingIndexedDB: false,
      },
      persist: false, // Disable localStorage persistence - using IndexedDB instead
      storageKey: 'chat_store',
    });

    this.actions = this.createActions();
  }

  getActions(): ChatActions {
    return this.actions;
  }

  // Helper methods - Single source of truth
  getCurrentSession(): ChatSession | null {
    return this.getState().currentSession;
  }

  private updateCurrentSession(updates: Partial<ChatSession>): void {
    const currentSession = this.getCurrentSession();
    if (!currentSession) return;

    const updatedSession = { ...currentSession, ...updates };
    this.updateState({ currentSession: updatedSession });
  }

  private async saveSessionToIndexedDB(session: ChatSession): Promise<void> {
    await chatDatabase.addSession(session);
  }

  private async saveMessageToIndexedDB(message: ChatMessage, sessionId: string): Promise<void> {
    await chatDatabase.addMessage(message, sessionId);
  }

  private async loadMessagesFromIndexedDB(sessionId: string): Promise<ChatMessage[]> {
    return await chatDatabase.getMessagesForSession(sessionId);
  }

  private async loadSessionFromIndexedDB(sessionId: string): Promise<ChatSession | null> {
    const sessions = await chatDatabase.getSessionsForUser(authStore.getCredentials()?.userId || '');
    const session = sessions.find(s => s.sessionId === sessionId);
    
    if (!session) return null;
    
    const messages = await this.loadMessagesFromIndexedDB(sessionId);
    return { ...session, messages };
  }

  private createNewSession(sessionId: string, userId: string, tenantCode: string): ChatSession {
    return {
      sessionId,
      userId,
      tenantCode,
      createdAt: new Date().toISOString(),
      lastActivity: new Date().toISOString(),
      isLoading: false,
      isSending: false,
      error: null,
      isTyping: false,
      lastMessageId: null,
      lastFailedMessageId: null,
      hasMoreHistory: true,
      isHistoryLoading: false,
      messages: [],
    };
  }

  private async initializeIndexedDB(): Promise<void> {
    if (this.isIndexedDBInitialized) return;

    try {
      await chatDatabase.initialize();
      this.isIndexedDBInitialized = true;
      this.updateState({ isUsingIndexedDB: true });
      console.log('IndexedDB initialized for ChatStore');
    } catch (error) {
      console.error('Failed to initialize IndexedDB:', error);
      this.updateState({ isUsingIndexedDB: false });
      throw error;
    }
  }

  private createActions(): ChatActions {
    return {
      sendMessage: async (message: string) => {
        const currentSession = this.getCurrentSession();
        if (!currentSession) {
          throw new Error('No active chat session');
        }

        // Create user message
        const userMessage: ChatMessage = {
          id: `msg_${Date.now()}_${Math.random()}`,
          role: 'user',
          text: message,
          listOfAttachment: [],
          timestamp: new Date().toISOString(),
          status: 'sending',
        };

        try {
          // FLOW STEP 1: Update UI state immediately (optimistic update)
          const optimisticMessages = [...currentSession.messages, userMessage];
          console.log('Optimistic update:', {
            totalMessages: optimisticMessages.length,
            userMessageId: userMessage.id,
            lastMessageId: userMessage.id
          });

          this.updateCurrentSession({
            messages: optimisticMessages,
            isSending: true,
            error: null,
            lastMessageId: userMessage.id,
          });

          // FLOW STEP 2: Save to IndexedDB
          if (this.isIndexedDBInitialized) {
            await this.saveMessageToIndexedDB(userMessage, currentSession.sessionId);
            // Save session metadata to IndexedDB
            const fullSession: ChatSession = {
              ...currentSession,
              messages: [userMessage]
            };
            await this.saveSessionToIndexedDB(fullSession);
          }

          // FLOW STEP 3: Make network call
          const response = await chatService.sendMessage(
            message,
            currentSession.sessionId,
            currentSession.userId,
            currentSession.tenantCode
          );

          // FLOW STEP 4: Get current session state (single source of truth)
          const currentSessionAfterUpdate = this.getCurrentSession();
          if (!currentSessionAfterUpdate) {
            throw new Error('Session lost during message sending');
          }

          // Update user message status in the current messages array
          const updatedMessages = currentSessionAfterUpdate.messages.map(msg =>
            msg.id === userMessage.id ? { ...msg, status: 'sent' as const } : msg
          );

          // Create assistant message
          const assistantMessage: ChatMessage = {
            id: response.message.id || `msg_${Date.now()}_${Math.random()}`,
            role: response.message.role,
            text: response.message.text,
            listOfAttachment: response.message.listOfAttachment,
            timestamp: new Date().toISOString(),
            status: 'sent',
          };

          // FLOW STEP 5: Update state with both messages (single source of truth)
          const finalMessages = [...updatedMessages, assistantMessage];
          console.log('Final messages state:', {
            totalMessages: finalMessages.length,
            userMessages: finalMessages.filter(m => m.role === 'user').length,
            assistantMessages: finalMessages.filter(m => m.role === 'assistant').length,
            lastMessageId: assistantMessage.id
          });

          this.updateCurrentSession({
            messages: finalMessages,
            isSending: false,
            isTyping: true,
            lastMessageId: assistantMessage.id,
            lastActivity: new Date().toISOString(),
          });

          // FLOW STEP 6: Save assistant message to IndexedDB
          if (this.isIndexedDBInitialized) {
            await this.saveMessageToIndexedDB(assistantMessage, currentSession.sessionId);
          }

        } catch (error) {
          // Handle error - mark user message as failed
          const currentSessionAfterUpdate = this.getCurrentSession();
          if (currentSessionAfterUpdate) {
            const failedMessage = {
              ...userMessage,
              status: 'failed' as const,
              error: error instanceof Error ? error.message : 'Failed to send message'
            };

            const updatedMessages = currentSessionAfterUpdate.messages.map(msg =>
              msg.id === userMessage.id ? failedMessage : msg
            );

            this.updateCurrentSession({
              messages: updatedMessages,
              isSending: false,
              error: error instanceof Error ? error.message : 'Failed to send message',
            });

            // Save failed message to IndexedDB so it persists on refresh
            if (this.isIndexedDBInitialized) {
              this.saveMessageToIndexedDB(failedMessage, currentSession.sessionId).catch(dbError => {
                console.error('Failed to save failed message to IndexedDB:', dbError);
              });
            }
          }

          errorService.handleError(error, {
            type: 'error',
            duration: 5000,
          }, {
            component: 'ChatStore',
            action: 'send-message',
          });
        }
      },

      addMessage: (message: ChatMessage) => {
        const currentSession = this.getCurrentSession();
        if (currentSession) {
          this.updateCurrentSession({
            messages: [...currentSession.messages, message],
            lastMessageId: message.id,
          });

          // Save to IndexedDB
          if (this.isIndexedDBInitialized) {
            this.saveMessageToIndexedDB(message, currentSession.sessionId).catch(error => {
              console.error('Failed to save message to IndexedDB:', error);
            });
          }
        }
      },

      updateMessage: (messageId: string, updates: Partial<ChatMessage>) => {
        const currentSession = this.getCurrentSession();
        if (currentSession) {
          const updatedMessages = currentSession.messages.map(msg =>
            msg.id === messageId ? { ...msg, ...updates } : msg
          );
          this.updateCurrentSession({ messages: updatedMessages });

          // Update in IndexedDB
          if (this.isIndexedDBInitialized) {
            chatDatabase.updateMessage(messageId, updates).catch(error => {
              console.error('Failed to update message in IndexedDB:', error);
            });
          }
        }
      },

      clearMessages: () => {
        const currentSession = this.getCurrentSession();
        if (currentSession) {
          this.updateCurrentSession({
            messages: [],
            lastMessageId: null,
          });

          // Clear from IndexedDB
          if (this.isIndexedDBInitialized) {
            chatDatabase.deleteMessagesForSession(currentSession.sessionId).catch(error => {
              console.error('Failed to clear messages from IndexedDB:', error);
            });
          }
        }
      },

      loadSessions: async () => {
        try {
          this.updateState({ isInitializing: true, globalError: null });

          const credentials = authStore.getCredentials();
          if (!credentials) {
            throw new Error('No authentication credentials found');
          }

          // FLOW STEP 1: Initialize IndexedDB
          await this.initializeIndexedDB();

          // FLOW STEP 2: Load sessions from IndexedDB
          const sessions = await chatDatabase.getSessionsForUser(credentials.userId);
          
          if (sessions.length === 0) {
            // No sessions in IndexedDB, create a new one
            const chatResponse = await chatService.initiateChat(credentials);
            
            // Use the header session ID (auth session ID) as the chat session ID
            const session = this.createNewSession(
              credentials.sessionId, // Use auth session ID as chat session ID
              chatResponse.userId,
              credentials.tenantCode
            );

            // FLOW STEP 3: Save to IndexedDB
            await this.saveSessionToIndexedDB(session);

            // FLOW STEP 4: Set as current session (single source of truth)
            this.updateState({
              currentSession: session,
              sessionIds: [session.sessionId],
              isInitializing: false,
            });
          } else {
            // FLOW STEP 3: Load first session with messages from IndexedDB
            const firstSession = sessions[0];
            const messages = await this.loadMessagesFromIndexedDB(firstSession.sessionId);
            
            // Mark existing messages as already typed to prevent typewriter replay on refresh
            // This is independent of message status (sent/failed/sending)
            const processedMessages = messages.map(message => ({
              ...message,
              hasBeenTyped: true, // Mark as already typed regardless of status
            }));
            
            const currentSession = {
              ...firstSession,
              messages: processedMessages,
              isTyping: false, // Reset typing state on page refresh
            };

            // FLOW STEP 4: Set as current session and store session IDs
            this.updateState({
              currentSession,
              sessionIds: sessions.map(s => s.sessionId),
              isInitializing: false,
            });
          }

        } catch (error) {
          this.updateState({
            isInitializing: false,
            globalError: error instanceof Error ? error.message : 'Failed to load sessions',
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
        const { sessionIds } = this.getState();
        
        if (!sessionIds.includes(sessionId)) {
          throw new Error('Session not found');
        }

        // FLOW: Load session with messages from IndexedDB (single source of truth)
        if (this.isIndexedDBInitialized) {
          try {
            const session = await this.loadSessionFromIndexedDB(sessionId);
            if (session) {
              // Mark existing messages as already typed to prevent typewriter replay
              // This is independent of message status (sent/failed/sending)
              const processedMessages = session.messages.map(message => ({
                ...message,
                hasBeenTyped: true, // Mark as already typed regardless of status
              }));
              
              const processedSession = {
                ...session,
                messages: processedMessages,
                isTyping: false, // Reset typing state when switching sessions
              };
              
              this.updateState({ currentSession: processedSession });
            }
          } catch (error) {
            console.error('Failed to load session from IndexedDB:', error);
            throw error;
          }
        }
      },

      endSession: async () => {
        const currentSession = this.getCurrentSession();
        if (!currentSession) {
          throw new Error('No active chat session');
        }

        try {
          await chatService.endSession(
            currentSession.sessionId,
            currentSession.userId,
            currentSession.tenantCode
          );

          // Remove from session IDs
          const { sessionIds } = this.getState();
          const updatedSessionIds = sessionIds.filter(id => id !== currentSession.sessionId);
          
          // Set next session as current or null
          const nextSessionId = updatedSessionIds[0] || null;
          let nextSession = null;
          
          if (nextSessionId && this.isIndexedDBInitialized) {
            nextSession = await this.loadSessionFromIndexedDB(nextSessionId);
          }
          
          this.updateState({
            currentSession: nextSession,
            sessionIds: updatedSessionIds,
          });

          // Remove from IndexedDB
          if (this.isIndexedDBInitialized) {
            await chatDatabase.deleteSession(currentSession.sessionId);
          }

        } catch (error) {
          errorService.handleError(error, {
            type: 'error',
            duration: 5000,
          }, {
            component: 'ChatStore',
            action: 'end-session',
          });
        }
      },

      setTyping: (isTyping: boolean) => {
        this.updateCurrentSession({ isTyping });
      },

      setError: (error: string | null) => {
        this.updateCurrentSession({ error });
      },

      setLoading: (loading: boolean) => {
        this.updateCurrentSession({ isLoading: loading });
      },

      getCurrentSession: () => this.getCurrentSession(),

      getMessages: () => {
        const currentSession = this.getCurrentSession();
        return currentSession?.messages || [];
      },

      getAllSessionIds: () => {
        return this.getState().sessionIds;
      },

      // Utility method to refresh current session messages from IndexedDB
      refreshCurrentSessionMessages: async () => {
        const currentSession = this.getCurrentSession();
        if (!currentSession || !this.isIndexedDBInitialized) return;

        try {
          const messages = await this.loadMessagesFromIndexedDB(currentSession.sessionId);
          
          // Mark existing messages as already typed to prevent typewriter replay
          // This is independent of message status (sent/failed/sending)
          const processedMessages = messages.map(message => ({
            ...message,
            hasBeenTyped: true, // Mark as already typed regardless of status
          }));
          
          this.updateCurrentSession({ 
            messages: processedMessages,
            isTyping: false, // Reset typing state when refreshing
          });
        } catch (error) {
          console.error('Failed to refresh messages from IndexedDB:', error);
        }
      },

      // Check for stale state and refresh if needed
      checkForStaleState: () => {
        if (this.isStateStale()) {
          console.log('Chat store has stale state, refreshing from localStorage...');
          this.refreshFromStorage();
        }
      },
    };
  }

  // Public getter methods for backward compatibility
  getMessages(): ChatMessage[] {
    return this.actions.getMessages();
  }

  getUserMessages(): ChatMessage[] {
    return this.getMessages().filter(message => message.role === 'user');
  }

  getAssistantMessages(): ChatMessage[] {
    return this.getMessages().filter(message => message.role === 'assistant');
  }

  getLastMessage(): ChatMessage | null {
    const messages = this.getMessages();
    return messages.length > 0 ? messages[messages.length - 1] : null;
  }

  hasMessages(): boolean {
    return this.getMessages().length > 0;
  }

  getMessageById(messageId: string): ChatMessage | null {
    return this.getMessages().find(message => message.id === messageId) || null;
  }

  getSessionById(sessionId: string): ChatSession | null {
    const currentSession = this.getCurrentSession();
    if (currentSession?.sessionId === sessionId) {
      return currentSession;
    }
    return null; // For other sessions, we'd need to load from IndexedDB
  }

  async clearAllChatData(): Promise<void> {
    try {
      // Clear IndexedDB
      if (this.isIndexedDBInitialized) {
        await chatDatabase.clearAll();
      }

      // Reset state
      this.updateState({
        currentSession: null,
        sessionIds: [],
        globalError: null,
        isInitializing: false,
      });

      console.log('All chat data cleared');
    } catch (error) {
      console.error('Failed to clear chat data:', error);
    }
  }
}

// Export singleton instance
export const chatStoreIndexedDB = new ChatStoreIndexedDB();
