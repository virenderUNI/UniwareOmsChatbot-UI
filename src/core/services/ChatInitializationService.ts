import { authService } from '../api/services/AuthService';
import { authStore } from '../state/stores/AuthStore';
import { chatService } from '../api/services/ChatService';
import { errorService } from '../../services/errorService';

export interface ChatInitConfig {
  autoInit?: boolean;
  loadHistory?: boolean;
  createSession?: boolean;
}

export class ChatInitializationService {
  private static instance: ChatInitializationService;
  private isInitialized = false;

  private constructor() {}

  static getInstance(): ChatInitializationService {
    if (!ChatInitializationService.instance) {
      ChatInitializationService.instance = new ChatInitializationService();
    }
    return ChatInitializationService.instance;
  }

  /**
   * Initialize chat with current authentication
   */
  async initializeChat(config: ChatInitConfig = {}): Promise<boolean> {
    try {
      // Get current credentials from AuthStore
      const credentials = authStore.getCredentials();
      if (!credentials) {
        throw new Error('No authentication credentials found');
      }

      // Verify session is still valid
      const sessionData = await authService.verifySession(credentials);
      if (!sessionData.isValid) {
        throw new Error('Session is no longer valid');
      }

      // Initialize chat session
      if (config.createSession !== false) {
        await chatService.initiateChat(credentials);
      }

      // Load chat history if requested (not implemented in backend yet)
      if (config.loadHistory !== false) {
        console.log('Skipping chat history loading - not implemented in backend yet');
        // await chatService.loadChatHistory(
        //   credentials.sessionId,
        //   credentials.userId,
        //   credentials.tenantCode
        // );
      }

      this.isInitialized = true;
      return true;
    } catch (error) {
      errorService.handleError(error, {
        type: 'error',
        duration: 5000,
      }, {
        component: 'ChatInitializationService',
        action: 'initialize-chat',
      });
      return false;
    }
  }

  /**
   * Check if chat is initialized
   */
  isChatInitialized(): boolean {
    return this.isInitialized;
  }

  /**
   * Reset initialization state
   */
  reset(): void {
    this.isInitialized = false;
  }

  /**
   * Auto-initialize chat when authentication changes
   */
  async autoInitialize(): Promise<void> {
    // This would be called when auth state changes
      const credentials = authStore.getCredentials();
    if (credentials && !this.isInitialized) {
      await this.initializeChat({
        autoInit: true,
        loadHistory: true,
        createSession: true,
      });
    }
  }
}

// Export singleton instance
export const chatInitializationService = ChatInitializationService.getInstance();
