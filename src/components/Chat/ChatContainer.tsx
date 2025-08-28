import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../AuthContext';
import ChatInput from './ChatInput';
import ChatMessage from './ChatMessage';
import ProcessingMessage from './ProcessingMessage';
import { PullToRefresh } from '../PullToRefresh';
import { Message } from '../../types/chat';
import { useAutoScroll } from '../../hooks/useAutoScroll';
import { useDeviceDetection } from '../../hooks/useDeviceDetection';
import { handleError } from '../../services/errorService';
import { useChatMessages, useChatLoading, useChatSending, useChatError, useLastMessageId, useChatActions } from '../../core/hooks/useChat';
import { chatStore } from '../../core/state/stores/ChatStore';
import { useFacility } from '../../hooks/useFacility';

// Type adapter to convert ChatMessage to Message
const convertChatMessageToMessage = (chatMessage: any): Message => {
  console.log('Converting ChatMessage to Message:', {
    original: chatMessage,
    text: chatMessage.text,
    listOfAttachment: chatMessage.listOfAttachment
  });
  
  return {
    id: chatMessage.id || `msg-${Date.now()}`,
    text: chatMessage.text || '',
    listOfAttachment: chatMessage.listOfAttachment || [],
    role: chatMessage.role,
    timestamp: new Date(chatMessage.timestamp || Date.now()),
    status: chatMessage.status || 'sent',
    error: chatMessage.error,
    hasBeenTyped: chatMessage.hasBeenTyped || false,
  };
};

interface ChatState {
  messages: Message[];
  isLoading: boolean;
}

const ChatContainer: React.FC = () => {
  const { userId, tenantCode, isAuthenticated, displayName, handleAuthError, isAuthError } = useAuth();
  const { currentFacility, isLoadingFacilities } = useFacility();
  const messages = useChatMessages();
  const isLoading = useChatLoading();
  const isSending = useChatSending();
  const error = useChatError();
  const lastFailedMessageId = useLastMessageId();
  const { sendMessage, loadSessions, updateMessage } = useChatActions();
  const deviceInfo = useDeviceDetection();
  
  // Debug: Log current chat state and PWA mode
  console.log('Current chat state:', { 
    messages: messages.length, 
    isLoading, 
    isSending, 
    error,
    isPWA: deviceInfo.isPWA,
    viewportHeight: window.innerHeight,
    documentHeight: document.documentElement.clientHeight
  });

  // Debug: Log individual messages
  console.log('Messages in ChatContainer:', messages);
  
  // Debug: Log authentication and disabled state
  console.log('ChatContainer state:', {
    isAuthenticated,
    isSending,
    isLoadingFacilities,
    hasCurrentFacility: !!currentFacility,
    hasMessages: messages.length > 0
  });

  // Debug: Log detailed auth state
  console.log('Detailed auth state:', {
    isAuthenticated,
    userId,
    tenantCode,
    displayName,
    isAuthError: !!error
  });

  // Debug: Log detailed loading state
  console.log('Detailed loading state:', {
    isLoading,
    isSending,
    isInitializing: chatStore.getState().isInitializing,
    currentSession: chatStore.getActions().getCurrentSession()
  });

  // Check if chat is ready (session initialized and not loading)
  const isChatReady = !isLoading && !chatStore.getState().isInitializing && chatStore.getActions().getCurrentSession() !== null;
  
  // Debug: Log final disabled state
  console.log('Chat disabled state:', {
    isChatReady,
    disabled: isSending || !isAuthenticated || !isChatReady || isLoadingFacilities || !currentFacility,
    reasons: {
      isSending,
      notAuthenticated: !isAuthenticated,
      notChatReady: !isChatReady,
      isLoadingFacilities,
      noCurrentFacility: !currentFacility
    }
  });
  
  // Debug: Log chat readiness state
  console.log('Chat readiness state:', {
    isChatReady,
    isLoading,
    isInitializing: chatStore.getState().isInitializing,
    hasCurrentSession: chatStore.getActions().getCurrentSession() !== null,
    isLoadingFacilities,
    hasCurrentFacility: !!currentFacility,
    currentFacilityCode: currentFacility?.code
  });
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  
  // Enhanced autoscroll for typewriter effect
  const { scrollElementRef, scrollToBottom } = useAutoScroll({
    enabled: true,
    behavior: 'smooth',
    threshold: 100,
  });

  // Set up the scroll container ref after mount
  useEffect(() => {
    if (messagesContainerRef.current && scrollElementRef.current !== messagesContainerRef.current) {
      (scrollElementRef as React.MutableRefObject<HTMLElement | null>).current = messagesContainerRef.current;
    }
  }, [scrollElementRef]);

  // Simple scroll callback for typewriter effect
  const handleTypingScroll = useCallback(() => {
    scrollToBottom();
  }, [scrollToBottom]);

  // Callback when a message finishes typing
  const handleTypingComplete = useCallback((messageId: string) => {
    updateMessage(messageId, { hasBeenTyped: true });
  }, [updateMessage]);

  // Initialize chat
  useEffect(() => {
    if (isAuthenticated && userId && tenantCode && currentFacility) {
      console.log('Chat initialization triggered with:', { 
        isAuthenticated, 
        userId, 
        tenantCode, 
        currentFacility: currentFacility.code 
      });
      const initChat = async () => {
        try {
          console.log('Starting chat initialization...');
          
          // Load chat sessions first
          console.log('Loading chat sessions...');
          await loadSessions();
          
          // Note: Chat history is not implemented in backend yet
          console.log('Skipping chat history loading (not implemented in backend)');
          
          // Get user name from the current session
          const currentSession = chatStore.getCurrentSession();
          console.log('Current chat session:', currentSession);
          
          console.log('Chat initialization completed successfully');
        } catch (error) {
          // Use centralized auth error handling
          if (isAuthError(error)) {
            handleAuthError(error instanceof Error ? error : new Error('Chat initialization failed'), true);
          } else {
            // Other server errors - show retry option
            handleError(new Error('Failed to initialize chat. Please try again.'), {
              type: 'server',
              retryable: true,
              onRetry: () => initChat(),
              duration: 0 // Persistent until user dismisses or retries
            }, {
              component: 'ChatContainer',
              action: 'initiate-chat'
            });
          }
        }
      };
      initChat();
    }
  }, [isAuthenticated, userId, tenantCode, currentFacility, loadSessions, handleAuthError, isAuthError]);

  // Event-driven keyboard detection using Visual Viewport API
  useEffect(() => {
    const handleKeyboardOpen = () => {
      // Keyboard has opened, use the centralized scroll system
      if (document.activeElement?.tagName === 'TEXTAREA') {
        // Give slight delay for keyboard to open then scroll
        setTimeout(() => {
          scrollToBottom(true);
        }, 300);
      }
    };

    const handleViewportChange = () => {
      if (window.visualViewport) {
        const viewportHeight = window.visualViewport.height;
        const windowHeight = window.innerHeight;
        const keyboardHeight = Math.max(0, windowHeight - viewportHeight);
        
        // If keyboard is open (height difference > 150px)
        if (keyboardHeight > 150) {
          handleKeyboardOpen();
        }
      }
    };

    // Listen for viewport changes (keyboard open/close)
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleViewportChange);
    }

    return () => {
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleViewportChange);
      }
    };
  }, []);

  // Auto-scroll to bottom when new messages arrive or when bot starts thinking
  useEffect(() => {
    if (messages.length > 0) {
      // Force scroll to bottom for new messages
      scrollToBottom(true);
    }
  }, [messages.length, scrollToBottom]);

  // Auto-scroll when session is loaded from IndexedDB (page refresh)
  useEffect(() => {
    const isInitializing = chatStore.getState().isInitializing;
    if (messages.length > 0 && !isInitializing) {
      // Small delay to ensure DOM is rendered
      const timer = setTimeout(() => {
        scrollToBottom(true);
      }, 100);
      
      return () => clearTimeout(timer);
    }
  }, [messages.length, scrollToBottom]);

  // Auto-scroll when navigating back to chat (component mount)
  useEffect(() => {
    if (messages.length > 0) {
      // Small delay to ensure DOM is rendered after navigation
      const timer = setTimeout(() => {
        scrollToBottom(true);
      }, 150);
      
      return () => clearTimeout(timer);
    }
  }, []); // Empty dependency array = runs only on mount

  // Auto-scroll when bot starts thinking (processing message appears)
  useEffect(() => {
    if (isSending) {
      // Small delay to ensure the processing message is rendered
      const timer = setTimeout(() => {
        scrollToBottom(true);
      }, 100);
      
      return () => clearTimeout(timer);
    }
  }, [isSending, scrollToBottom]);

  const handleSendMessage = async (messageText: string) => {
    if (!messageText.trim() || !isAuthenticated || !userId || !tenantCode) return;

    // Additional check to ensure chat session is ready
    if (!isChatReady) {
      console.warn('Attempted to send message before chat session was ready');
      return;
    }

    try {
      await sendMessage(messageText);
    } catch (error) {
      // Use centralized auth error handling
      if (isAuthError(error)) {
        handleAuthError(error instanceof Error ? error : new Error('Failed to send message'), true);
      } else {
        console.error('Failed to send message:', error);
        handleError(new Error(formatChatErrorMessage(error)), {
          type: 'error',
          retryable: true,
          onRetry: () => handleSendMessage(messageText),
          duration: 5000
        }, {
          component: 'ChatContainer',
          action: 'send-message'
        });
      }
    }
  };

  const handleMessageRetry = async (messageId: string, messageText: string) => {
    try {
      // Find the failed message and retry it
      const failedMessage = messages.find(msg => msg.id === messageId);
      if (failedMessage && failedMessage.role === 'user') {
        const messageText = failedMessage.text;
        await sendMessage(messageText);
      }
    } catch (error) {
      // Use centralized auth error handling
      if (isAuthError(error)) {
        handleAuthError(error instanceof Error ? error : new Error('Failed to retry message'), true);
      } else {
        console.error('Failed to retry message:', error);
      }
    }
  };

  // Helper function to format chat error messages
  const formatChatErrorMessage = (error: unknown): string => {
    if (error instanceof Error) {
      const message = error.message;
      
      // Handle common chat error patterns
      if (message.includes('Failed to send message: 401')) {
        return 'Your session has expired. Please refresh the page and try again.';
      }
      
      if (message.includes('Failed to send message: 403')) {
        return 'You don\'t have permission to send messages. Please contact support.';
      }
      
      if (message.includes('Failed to send message: 404')) {
        return 'Chat service not found. Please try again later.';
      }
      
      if (message.includes('Failed to send message: 500')) {
        return 'Our servers are experiencing issues. Please try again in a few moments.';
      }
      
      if (message.includes('Failed to send message: 503')) {
        return 'Chat service is temporarily unavailable. Please try again later.';
      }
      
      if (message.includes('Failed to send message: 429')) {
        return 'Too many messages sent. Please wait a moment before trying again.';
      }
      
      // Generic server error
      if (message.includes('Failed to send message:')) {
        return 'Unable to process your message. Please try again.';
      }
      
      // Return original message if no pattern matches
      return message;
    }
    
    return 'Something went wrong. Please try again.';
  };

  // Helper function to format chat initiation error messages
  const formatChatInitError = (error: unknown): string => {
    if (error instanceof Error) {
      const message = error.message;
      
      if (message.includes('Failed to initiate chat: 401')) {
        return 'Your session has expired. Please sign in again.';
      }
      
      if (message.includes('Failed to initiate chat: 403')) {
        return 'You don\'t have permission to access chat. Please contact support.';
      }
      
      if (message.includes('Failed to initiate chat: 404')) {
        return 'Chat service not found. Please try again later.';
      }
      
      if (message.includes('Failed to initiate chat: 500')) {
        return 'Chat service is experiencing issues. Please try again in a few moments.';
      }
      
      if (message.includes('Failed to initiate chat: 503')) {
        return 'Chat service is temporarily unavailable. Please try again later.';
      }
      
      if (message.includes('Failed to initiate chat:')) {
        return 'Unable to initialize chat. Please try again.';
      }
      
      return message;
    }
    
    return 'Unable to initialize chat. Please try again.';
  };

  // Pull to refresh handler
  const handleRefresh = async () => {
    try {
      await loadSessions();
      // Could also reload chat history when implemented
    } catch (error) {
      if (isAuthError(error)) {
        handleAuthError(error instanceof Error ? error : new Error('Refresh failed'), true);
      } else {
        console.error('Refresh failed:', error);
      }
    }
  };

  return (
    <div className="h-full w-full bg-white flex flex-col">
      
      {/* Messages Area */}
      <div className="flex-1 min-h-0 overflow-hidden">
        <PullToRefresh onRefresh={handleRefresh} isEnabled={deviceInfo.supportsPullToRefresh}>
          <div 
            ref={messagesContainerRef}
            className="h-full w-full chat-scroll-container flex flex-col overflow-y-auto"
            style={{ 
              WebkitOverflowScrolling: 'touch'
            }}
          >
          {/* Welcome Section - Always show but compact when messages exist */}
          <div className={`${messages.length === 0 ? 'py-6 sm:py-12 landscape:py-6' : 'py-3 sm:py-4 landscape:py-2'} transition-all duration-300`}>
            <div className="max-w-lg mx-auto text-center px-4">
              {/* Icon - Always show but smaller when messages exist */}
              <div className={`${messages.length === 0 ? 'w-12 h-12 sm:w-16 sm:h-16 landscape:w-14 landscape:h-14 mb-4 sm:mb-6 landscape:mb-4' : 'w-8 h-8 sm:w-10 sm:h-10 landscape:w-8 landscape:h-8 mb-2 sm:mb-3 landscape:mb-2'} mx-auto bg-gradient-to-br from-[#1f87c2] via-[#0066cc] to-[#004d9f] rounded-2xl flex items-center justify-center shadow-xl border border-slate-200 transition-all duration-300`}>
                <svg className={`${messages.length === 0 ? 'w-6 h-6 sm:w-8 sm:h-8 landscape:w-7 landscape:h-7' : 'w-4 h-4 sm:w-5 sm:h-5 landscape:w-4 landscape:h-4'} text-white transition-all duration-300`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>

              {/* Main Title - Always show but smaller when messages exist */}
              <h3 className={`${messages.length === 0 ? 'text-lg sm:text-xl landscape:text-lg mb-3 sm:mb-4 landscape:mb-3' : 'text-base sm:text-lg landscape:text-base mb-2 sm:mb-3 landscape:mb-2'} font-bold text-slate-800 transition-all duration-300`}>
                Welcome to Uniware AI Assistant
              </h3>

              {/* Greeting Message - Always show but smaller when messages exist */}
              <p className={`text-slate-600 ${messages.length === 0 ? 'text-sm sm:text-base landscape:text-sm mb-4 sm:mb-6 landscape:mb-4' : 'text-xs sm:text-sm landscape:text-xs mb-3 sm:mb-4 landscape:mb-2'} leading-relaxed transition-all duration-300`}>
                {displayName
                  ? `Hi ${displayName}! I'm here to help you with order processing tasks.`
                : 'I\'m here to help you with order processing tasks.'
              }
              </p>

              {/* Compact Action Sections - Only show when no messages */}
              {messages.length === 0 && (
                <div className="space-y-4 sm:space-y-6 landscape:space-y-4">
                  <div className="bg-white/90 backdrop-blur-xl rounded-2xl p-3 sm:p-4 landscape:p-3 border border-white/60 shadow-lg hover:shadow-xl active:shadow-2xl transition-all duration-300 hover:bg-white/90 active:bg-white/90 touch-manipulation">
                    <h4 className="text-sm sm:text-base landscape:text-sm font-semibold text-[#00547a] mb-2 sm:mb-3 landscape:mb-2 flex items-center justify-center gap-2">
                      <span>💡</span> Quick Actions
                    </h4>
                    <ul className="text-xs sm:text-sm landscape:text-xs text-slate-700 space-y-1 sm:space-y-2 landscape:space-y-1 text-left max-w-sm mx-auto">
                      <li className="flex items-start gap-2">
                        <span className="text-[#00547a] font-medium">•</span>
                        <span>Generate invoice for order #12345</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-[#00547a] font-medium">•</span>
                        <span>Create shipping label for pending orders</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-[#00547a] font-medium">•</span>
                        <span>Check pending orders for Amazon channel</span>
                      </li>
                    </ul>
                  </div>

                  <div className="bg-white/90 backdrop-blur-xl rounded-2xl p-3 sm:p-4 landscape:p-3 border border-white/60 shadow-lg hover:shadow-xl active:shadow-2xl transition-all duration-300 hover:bg-white/90 active:bg-white/90 touch-manipulation">
                    <h4 className="text-sm sm:text-base landscape:text-sm font-semibold text-[#00547a] mb-2 sm:mb-3 landscape:mb-2 flex items-center justify-center gap-2">
                      <span>🚀</span> Order Processing Tasks
                    </h4>
                    <ul className="text-xs sm:text-sm landscape:text-xs text-slate-700 space-y-1 sm:space-y-2 landscape:space-y-1 text-left max-w-sm mx-auto">
                      <li className="flex items-start gap-2">
                        <span className="text-[#00547a] font-medium">•</span>
                        <span>Invoice generation & management</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-[#00547a] font-medium">•</span>
                        <span>Shipping label creation</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-[#00547a] font-medium">•</span>
                        <span>Order status tracking</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-[#00547a] font-medium">•</span>
                        <span>Channel-wise order reports</span>
                      </li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Message List */}
          {messages.length > 0 && (
            <>
              {/* Regular Message List */}
              <div className="pt-3">
                {messages.map((chatMessage, index) => {
                  const message = convertChatMessageToMessage(chatMessage);
                  const isLastMessage = index === messages.length - 1;
                  const isBotMessage = message.role === 'assistant';
                  const hasBeenTyped = message.hasBeenTyped || false;
                  
                  // Enable typewriter only for the newest bot message that hasn't been typed yet
                  const shouldEnableTypewriter = isBotMessage && isLastMessage && !hasBeenTyped;
                  
                  const isLastFailedMessage = message.id === lastFailedMessageId;
                  
                  return (
                    <div key={message.id} className="px-3 sm:px-6 landscape:px-4">
                      <ChatMessage 
                        message={message} 
                        onTyping={shouldEnableTypewriter ? handleTypingScroll : undefined}
                        enableTypewriter={shouldEnableTypewriter}
                        onTypingComplete={() => handleTypingComplete(message.id)}
                        onRetry={message.role === 'user' && message.status === 'failed' ? 
                          () => handleMessageRetry(message.id, message.text) : undefined}
                        isLastFailedMessage={isLastFailedMessage}
                      />
                    </div>
                  );
                })}
                {/* Add space after last message */}
                <div className="h-4 sm:h-6"></div>
              </div>
              
              {/* Processing Message with Bot Icon */}
              <div className="px-3 sm:px-6 landscape:px-4">
                <ProcessingMessage isProcessing={isSending} />
              </div>
            </>
          )}

          {/* Processing Message when no messages yet */}
          {messages.length === 0 && (
            <div className="px-3 sm:px-6 landscape:px-4">
              <ProcessingMessage isProcessing={isLoading} />
            </div>
          )}

          <div ref={messagesEndRef} />
          {/* Add padding at bottom for floating input area */}
          <div className="h-24 sm:h-20"></div>
        </div>
        </PullToRefresh>
      </div>

      {/* Input Area */}
      <div className="flex-shrink-0 bg-white border-t border-slate-200 shadow-lg">
        <div className="px-4 py-4 sm:px-6 sm:py-4">
          
          {isAuthenticated ? (
            <ChatInput
              onSendMessage={handleSendMessage}
              disabled={isSending || !isAuthenticated || !isChatReady || isLoadingFacilities || !currentFacility}
              disabledReason={
                !isAuthenticated ? 'auth' :
                isLoadingFacilities || !currentFacility ? 'facility' :
                !isChatReady ? 'chat' :
                isSending ? 'sending' :
                undefined
              }
              hasMessages={messages.length > 0}
            />
          ) : (
            <div className="relative flex items-center justify-center h-12 bg-white rounded-2xl border border-slate-200 text-gray-500 text-sm shadow-xl shadow-slate-900/10">
              <span className="relative">Please log in to send messages</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatContainer;
