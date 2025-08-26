import { ChatMessage, ChatSession as BaseChatSession } from '../api/services/ChatService';

// Extended ChatSession interface for IndexedDB storage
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

export interface ChatDatabaseSchema {
  messages: {
    id: string;
    sessionId: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: number;
    status: 'sending' | 'sent' | 'failed';
    metadata?: any;
  };
  sessions: {
    id: string;
    userId: string;
    tenantCode: string;
    createdAt: number;
    lastActivity: number;
    title?: string;
    metadata?: any;
  };
  sessionStates: {
    sessionId: string;
    isLoading: boolean;
    isSending: boolean;
    error: string | null;
    isTyping: boolean;
    lastMessageId: string | null;
    lastFailedMessageId: string | null;
    hasMoreHistory: boolean;
    isHistoryLoading: boolean;
  };
}

export class ChatDatabase {
  private db: IDBDatabase | null = null;
  private readonly dbName = 'OMSBotChatDB';
  private readonly version = 1;

  /**
   * Initialize the database
   */
  async initialize(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => {
        console.error('Failed to open IndexedDB:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        console.log('IndexedDB initialized successfully');
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        this.createObjectStores(db);
      };
    });
  }

  /**
   * Create object stores and indexes
   */
  private createObjectStores(db: IDBDatabase): void {
    // Messages store
    if (!db.objectStoreNames.contains('messages')) {
      const messagesStore = db.createObjectStore('messages', { keyPath: 'id' });
      messagesStore.createIndex('sessionId', 'sessionId', { unique: false });
      messagesStore.createIndex('timestamp', 'timestamp', { unique: false });
      messagesStore.createIndex('sessionId_timestamp', ['sessionId', 'timestamp'], { unique: false });
    }

    // Sessions store
    if (!db.objectStoreNames.contains('sessions')) {
      const sessionsStore = db.createObjectStore('sessions', { keyPath: 'id' });
      sessionsStore.createIndex('userId', 'userId', { unique: false });
      sessionsStore.createIndex('tenantCode', 'tenantCode', { unique: false });
      sessionsStore.createIndex('lastActivity', 'lastActivity', { unique: false });
    }

    // Session states store
    if (!db.objectStoreNames.contains('sessionStates')) {
      const sessionStatesStore = db.createObjectStore('sessionStates', { keyPath: 'sessionId' });
    }
  }

  /**
   * Get database instance
   */
  private getDB(): IDBDatabase {
    if (!this.db) {
      throw new Error('Database not initialized. Call initialize() first.');
    }
    return this.db;
  }

  // ===== MESSAGES OPERATIONS =====

  /**
   * Add or update a message
   */
  async addMessage(message: ChatMessage, sessionId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const transaction = this.getDB().transaction(['messages'], 'readwrite');
      const store = transaction.objectStore('messages');

      const dbMessage = {
        id: message.id || `msg_${Date.now()}_${Math.random()}`,
        sessionId: sessionId,
        role: message.role,
        content: message.text,
        timestamp: message.timestamp ? new Date(message.timestamp).getTime() : Date.now(),
        status: message.status || 'sent',
        metadata: { 
          text: message.text,
          listOfAttachment: message.listOfAttachment, 
          error: message.error, 
          hasBeenTyped: message.hasBeenTyped 
        },
      };

      console.log('Storing message in IndexedDB:', {
        original: message,
        stored: dbMessage
      });

      // Use put instead of add to handle both insert and update
      const request = store.put(dbMessage);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Update a message
   */
  async updateMessage(messageId: string, updates: Partial<ChatMessage>): Promise<void> {
    return new Promise((resolve, reject) => {
      const transaction = this.getDB().transaction(['messages'], 'readwrite');
      const store = transaction.objectStore('messages');

      const getRequest = store.get(messageId);
      getRequest.onsuccess = () => {
        const existingMessage = getRequest.result;
        if (existingMessage) {
          const updatedMessage = { ...existingMessage, ...updates };
          const putRequest = store.put(updatedMessage);
          putRequest.onsuccess = () => resolve();
          putRequest.onerror = () => reject(putRequest.error);
        } else {
          reject(new Error(`Message with id ${messageId} not found`));
        }
      };
      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  /**
   * Get messages for a session
   */
  async getMessagesForSession(sessionId: string, limit?: number, offset?: number): Promise<ChatMessage[]> {
    return new Promise((resolve, reject) => {
      const transaction = this.getDB().transaction(['messages'], 'readonly');
      const store = transaction.objectStore('messages');
      const index = store.index('sessionId_timestamp');

      const request = index.getAll(IDBKeyRange.bound([sessionId, 0], [sessionId, Date.now()]));

      request.onsuccess = () => {
        let dbMessages = request.result;
        
        // Convert IndexedDB format back to ChatMessage format
        const messages: ChatMessage[] = dbMessages.map(dbMsg => ({
          id: dbMsg.id,
          role: dbMsg.role,
          text: dbMsg.metadata?.text || dbMsg.content || '',
          listOfAttachment: dbMsg.metadata?.listOfAttachment || [],
          timestamp: new Date(dbMsg.timestamp).toISOString(),
          status: dbMsg.status,
          error: dbMsg.metadata?.error,
          hasBeenTyped: dbMsg.metadata?.hasBeenTyped,
        }));

        console.log('Retrieved messages from IndexedDB:', {
          dbMessages,
          convertedMessages: messages
        });
        
        // Apply offset and limit
        if (offset) {
          messages.splice(0, offset);
        }
        if (limit) {
          messages.splice(limit);
        }

        resolve(messages);
      };
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Delete messages for a session
   */
  async deleteMessagesForSession(sessionId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const transaction = this.getDB().transaction(['messages'], 'readwrite');
      const store = transaction.objectStore('messages');
      const index = store.index('sessionId');

      const request = index.openKeyCursor(IDBKeyRange.only(sessionId));

      request.onsuccess = () => {
        const cursor = request.result;
        if (cursor) {
          store.delete(cursor.primaryKey);
          cursor.continue();
        } else {
          resolve();
        }
      };
      request.onerror = () => reject(request.error);
    });
  }

  // ===== SESSIONS OPERATIONS =====

  /**
   * Add or update a session
   */
  async addSession(session: ChatSession): Promise<void> {
    return new Promise((resolve, reject) => {
      const transaction = this.getDB().transaction(['sessions'], 'readwrite');
      const store = transaction.objectStore('sessions');

      const dbSession = {
        id: session.sessionId,
        userId: session.userId,
        tenantCode: session.tenantCode,
        createdAt: new Date(session.createdAt).getTime(),
        lastActivity: new Date(session.lastActivity).getTime(),
        title: session.title,
        metadata: session.metadata,
      };

      // Use put instead of add to handle both insert and update
      const request = store.put(dbSession);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Update a session
   */
  async updateSession(sessionId: string, updates: Partial<ChatSession>): Promise<void> {
    return new Promise((resolve, reject) => {
      const transaction = this.getDB().transaction(['sessions'], 'readwrite');
      const store = transaction.objectStore('sessions');

      const getRequest = store.get(sessionId);
      getRequest.onsuccess = () => {
        const existingSession = getRequest.result;
        if (existingSession) {
          const updatedSession = { ...existingSession, ...updates };
          const putRequest = store.put(updatedSession);
          putRequest.onsuccess = () => resolve();
          putRequest.onerror = () => reject(putRequest.error);
        } else {
          reject(new Error(`Session with id ${sessionId} not found`));
        }
      };
      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  /**
   * Get all sessions for a user
   */
  async getSessionsForUser(userId: string): Promise<ChatSession[]> {
    return new Promise((resolve, reject) => {
      const transaction = this.getDB().transaction(['sessions'], 'readonly');
      const store = transaction.objectStore('sessions');
      const index = store.index('userId');

      const request = index.getAll(IDBKeyRange.only(userId));

      request.onsuccess = () => {
        const sessions = request.result.map(dbSession => ({
          sessionId: dbSession.id,
          userId: dbSession.userId,
          tenantCode: dbSession.tenantCode,
          createdAt: new Date(dbSession.createdAt).toISOString(),
          lastActivity: new Date(dbSession.lastActivity).toISOString(),
          title: dbSession.title,
          metadata: dbSession.metadata,
          messages: [], // Messages are loaded separately
          // Initialize session state properties
          isLoading: false,
          isSending: false,
          error: null,
          isTyping: false,
          lastMessageId: null,
          lastFailedMessageId: null,
          hasMoreHistory: true,
          isHistoryLoading: false,
        })) as ChatSession[];

        resolve(sessions);
      };
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Delete a session and all its messages
   */
  async deleteSession(sessionId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const transaction = this.getDB().transaction(['sessions', 'messages', 'sessionStates'], 'readwrite');
      
      // Delete session
      const sessionsStore = transaction.objectStore('sessions');
      const sessionRequest = sessionsStore.delete(sessionId);

      // Delete messages
      const messagesStore = transaction.objectStore('messages');
      const messagesIndex = messagesStore.index('sessionId');
      const messagesRequest = messagesIndex.openKeyCursor(IDBKeyRange.only(sessionId));

      // Delete session state
      const sessionStatesStore = transaction.objectStore('sessionStates');
      const sessionStateRequest = sessionStatesStore.delete(sessionId);

      let messagesDeleted = 0;
      let totalMessages = 0;

      messagesRequest.onsuccess = () => {
        const cursor = messagesRequest.result;
        if (cursor) {
          totalMessages++;
          messagesStore.delete(cursor.primaryKey);
          cursor.continue();
        } else {
          // All messages deleted, check if everything is done
          if (messagesDeleted === totalMessages) {
            resolve();
          }
        }
      };

      sessionRequest.onsuccess = () => {
        sessionStateRequest.onsuccess = () => {
          if (messagesDeleted === totalMessages) {
            resolve();
          }
        };
        sessionStateRequest.onerror = () => reject(sessionStateRequest.error);
      };

      sessionRequest.onerror = () => reject(sessionRequest.error);
      messagesRequest.onerror = () => reject(messagesRequest.error);
    });
  }

  // ===== SESSION STATES OPERATIONS =====

  /**
   * Save session state
   */
  async saveSessionState(sessionId: string, state: any): Promise<void> {
    return new Promise((resolve, reject) => {
      const transaction = this.getDB().transaction(['sessionStates'], 'readwrite');
      const store = transaction.objectStore('sessionStates');

      const request = store.put({
        sessionId,
        ...state,
      });

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get session state
   */
  async getSessionState(sessionId: string): Promise<any> {
    return new Promise((resolve, reject) => {
      const transaction = this.getDB().transaction(['sessionStates'], 'readonly');
      const store = transaction.objectStore('sessionStates');

      const request = store.get(sessionId);

      request.onsuccess = () => {
        resolve(request.result || null);
      };
      request.onerror = () => reject(request.error);
    });
  }



  /**
   * Clear all data
   */
  async clearAll(): Promise<void> {
    return new Promise((resolve, reject) => {
      const transaction = this.getDB().transaction(['messages', 'sessions', 'sessionStates'], 'readwrite');
      
      const messagesStore = transaction.objectStore('messages');
      const sessionsStore = transaction.objectStore('sessions');
      const sessionStatesStore = transaction.objectStore('sessionStates');

      const messagesRequest = messagesStore.clear();
      const sessionsRequest = sessionsStore.clear();
      const sessionStatesRequest = sessionStatesStore.clear();

      let completed = 0;
      const checkComplete = () => {
        completed++;
        if (completed === 3) {
          resolve();
        }
      };

      messagesRequest.onsuccess = checkComplete;
      sessionsRequest.onsuccess = checkComplete;
      sessionStatesRequest.onsuccess = checkComplete;

      messagesRequest.onerror = () => reject(messagesRequest.error);
      sessionsRequest.onerror = () => reject(sessionsRequest.error);
      sessionStatesRequest.onerror = () => reject(sessionStatesRequest.error);
    });
  }

  /**
   * Get database statistics
   */
  async getStats(): Promise<{
    messageCount: number;
    sessionCount: number;
    totalSize: number;
  }> {
    return new Promise((resolve, reject) => {
      const transaction = this.getDB().transaction(['messages', 'sessions'], 'readonly');
      
      const messagesStore = transaction.objectStore('messages');
      const sessionsStore = transaction.objectStore('sessions');

      const messagesRequest = messagesStore.count();
      const sessionsRequest = sessionsStore.count();

      let completed = 0;
      let messageCount = 0;
      let sessionCount = 0;

      const checkComplete = () => {
        completed++;
        if (completed === 2) {
          resolve({
            messageCount,
            sessionCount,
            totalSize: messageCount + sessionCount, // Simplified size calculation
          });
        }
      };

      messagesRequest.onsuccess = () => {
        messageCount = messagesRequest.result;
        checkComplete();
      };
      sessionsRequest.onsuccess = () => {
        sessionCount = sessionsRequest.result;
        checkComplete();
      };

      messagesRequest.onerror = () => reject(messagesRequest.error);
      sessionsRequest.onerror = () => reject(sessionsRequest.error);
    });
  }
}

// Export singleton instance
export const chatDatabase = new ChatDatabase();
