import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useAuth } from '../AuthContext';
import ChatInput from './ChatInput';
import ChatMessage from './ChatMessage';
import ProcessingMessage from './ProcessingMessage';
import { initiateChat, sendMessage } from '../../services/chatApi';
import { Message } from '../../types/chat';
import { useAutoScroll } from '../../hooks/useAutoScroll';


interface ChatState {
  messages: Message[];
  isLoading: boolean;
}

const ChatContainer: React.FC = () => {
  const { userId, tenantCode, sessionId, isAuthenticated } = useAuth();
  const [chatState, setChatState] = useState<ChatState>({
    messages: [],
    isLoading: false
  });
  const [userName, setUserName] = useState<string>('');
  const [typedMessageIds, setTypedMessageIds] = useState<Set<string>>(new Set());
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  
  // Enhanced autoscroll for typewriter effect
  const { scrollElementRef, scrollToBottom, startTypingScroll } = useAutoScroll({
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

  // Throttled scroll callback to reduce frequency during typing
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);
  
  const handleTypingScroll = useCallback(() => {
    // Throttle scroll calls to every 100ms during typing
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    
    scrollTimeoutRef.current = setTimeout(() => {
      scrollToBottom();
    }, 50); // Reduced frequency but still responsive
  }, [scrollToBottom]);

  // Callback when a message finishes typing
  const handleTypingComplete = useCallback((messageId: string) => {
    setTypedMessageIds(prev => new Set([...prev, messageId]));
  }, []);



  // Initialize chat
  useEffect(() => {
    if (isAuthenticated && userId && tenantCode && sessionId) {
      const initChat = async () => {
        try {
          const response = await initiateChat(tenantCode, sessionId, userId);
          setUserName(response.userName || 'Ankit');
        } catch (error) {
          console.error('Failed to initiate chat:', error);
        }
      };
      initChat();
    }
  }, [isAuthenticated, userId, tenantCode, sessionId]);

  // Event-driven keyboard detection using Visual Viewport API
  useEffect(() => {
    const handleKeyboardOpen = () => {
      // Keyboard has opened, ensure text area is visible
      const textarea = document.querySelector('textarea') as HTMLTextAreaElement;
      const chatContainer = messagesContainerRef.current;
      
      if (textarea && document.activeElement === textarea) {
        // Scroll the input area into view
        textarea.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'end',
          inline: 'nearest'
        });
        
        // Scroll chat container to bottom
        if (chatContainer) {
          chatContainer.scrollTop = chatContainer.scrollHeight;
        }
        
        // Also scroll window to ensure visibility
        window.scrollTo({
          top: document.body.scrollHeight,
          behavior: 'smooth'
        });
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

  // Enhanced auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (chatState.messages.length > 0) {
      // Initial scroll when message is added
      setTimeout(() => scrollToBottom(true), 100);

      // Start continuous scrolling for bot messages (typewriter effect)
      const lastMessage = chatState.messages[chatState.messages.length - 1];
      if (lastMessage?.sender === 'bot') {
        const cleanup = startTypingScroll();
        return cleanup;
      }
    }
  }, [chatState.messages, scrollToBottom, startTypingScroll]);

  const handleSendMessage = async (messageText: string) => {
    if (!messageText.trim() || !isAuthenticated || !sessionId || !userId || !tenantCode) return;

    const userMessage: Message = {
      id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      content: messageText,
      sender: 'user',
      timestamp: new Date()
    };

    setChatState(prev => {
      const newState = {
        ...prev,
        messages: [...prev.messages, userMessage],
        isLoading: true
      };
      console.log('User message added, total messages:', newState.messages.length);
      return newState;
    });

    try {
      console.log('Sending message to server...');
      const response = await sendMessage(messageText, sessionId, userId, tenantCode);
      console.log('Bot response received:', response);
      
      const botMessage: Message = {
        id: `bot-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        content: response.response,
        sender: 'bot',
        timestamp: new Date()
      };
      
      console.log('Bot message created:', botMessage);

      // This bot message should get typewriter effect (it's new and not yet typed)
      // Note: We don't add it to typedMessageIds yet - that happens when typing completes

      // Immediately add the bot message and stop loading
      setChatState(prev => {
        console.log('Previous messages:', prev.messages.length, prev.messages);
        const newState = {
          messages: [...prev.messages, botMessage],
          isLoading: false
        };
        console.log('New chat state:', newState.messages.length, newState.messages);
        return newState;
      });

    } catch (error) {
      console.error('Failed to send message:', error);
      
      // Add an error message to show the user
      const errorMessage: Message = {
        id: `error-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        content: 'Sorry, I encountered an error while processing your request. Please try again.',
        sender: 'bot',
        timestamp: new Date()
      };
      
      setChatState(prev => ({
        ...prev,
        messages: [...prev.messages, errorMessage],
        isLoading: false
      }));
    }
  };





  return (
    <div className="h-full w-full flex flex-col bg-gradient-to-br from-slate-50/80 via-white/90 to-blue-50/80 backdrop-blur-sm rounded-none sm:rounded-2xl shadow-2xl overflow-hidden border-0 sm:border sm:border-white/30 safe-area-inset touch-manipulation" style={{ height: '100dvh' }}>
      {/* Modern Header - Always visible */}
      <div className="flex-shrink-0 bg-white/80 backdrop-blur-xl px-4 sm:px-6 py-2 sm:py-2 landscape:py-1 landscape:px-4 relative overflow-hidden border-b border-white/60 shadow-xl safe-area-inset-top min-h-[60px] sm:min-h-[80px] touch-manipulation">
        {/* Glass overlay with brand tint */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#00547a]/20 via-[#0066cc]/15 to-[#00547a]/20 pointer-events-none"></div>
        
        <div className="relative flex items-center justify-between h-full w-full">
          {/* Mobile Layout */}
          <div className="flex items-center space-x-3 sm:hidden">
            <div className="sm:hidden landscape:hidden">
              <div className="flex items-center gap-2">
                <div className="relative">
                  <div className="absolute inset-0 bg-white/90 backdrop-blur-sm rounded-lg border border-[#00547a]/30 shadow-lg"></div>
                  <div className="relative p-2">
                    <img
                      src="/uniware.svg"
                      alt="Uniware"
                      className="w-16 h-16 object-contain drop-shadow-xl"
                      style={{ height: '100%', maxHeight: '100%' }}
                    />
                  </div>
                </div>
                <h1 className="text-[#00547a] font-semibold text-sm tracking-wide leading-tight">
                  Copilot
                </h1>
              </div>
            </div>
          </div>
          
          {/* Desktop Layout */}
          <div className="hidden sm:flex items-center justify-between w-full">
            <div className="flex flex-col items-center gap-2">
              <div className="relative">
                <div className="absolute inset-0 bg-white/90 backdrop-blur-sm rounded-2xl border border-[#00547a]/30 shadow-lg"></div>
                <div className="relative p-3">
                  <img
                    src="/uniware.svg"
                    alt="Uniware"
                    className="w-24 h-24 object-contain drop-shadow-lg"
                    style={{ height: '100%', maxHeight: '100%' }}
                  />
                </div>
              </div>
              <h1 className="text-[#00547a] font-semibold text-sm tracking-wide leading-tight">
                Copilot
              </h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-slate-600 text-sm font-normal">
                  {userName ? 'Welcome back' : 'Welcome'}
                </p>
                <p className="text-[#00547a] font-semibold text-base">
                  {userName || 'Guest User'}
                </p>
              </div>
            </div>
          </div>
          
          {/* Mobile User greeting on the right */}
          <div className="flex items-center sm:hidden">
            <div className="sm:hidden landscape:hidden text-right">
              <p className="text-slate-600 text-xs font-normal">
                {userName ? 'Welcome back' : 'Welcome'}
              </p>
              <p className="text-[#00547a] font-semibold text-sm">
                {userName || 'Guest'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Scrollable Messages Area */}
      <div 
        ref={messagesContainerRef}
        className="flex-1 min-h-0 bg-gradient-to-b from-slate-50/50 via-white/70 to-blue-50/40 backdrop-blur-sm chat-scroll-container"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >


        {/* Welcome Section - Always show but compact when messages exist */}
        <div className={`${chatState.messages.length === 0 ? 'py-6 sm:py-12 landscape:py-6' : 'py-3 sm:py-4 landscape:py-2'} transition-all duration-300`}>
          <div className="max-w-lg mx-auto text-center px-4">
            {/* Icon - Always show but smaller when messages exist */}
            <div className={`${chatState.messages.length === 0 ? 'w-12 h-12 sm:w-16 sm:h-16 landscape:w-14 landscape:h-14 mb-4 sm:mb-6 landscape:mb-4' : 'w-8 h-8 sm:w-10 sm:h-10 landscape:w-8 landscape:h-8 mb-2 sm:mb-3 landscape:mb-2'} mx-auto bg-gradient-to-br from-[#00547a] via-[#0066cc] to-[#0056b3] rounded-2xl flex items-center justify-center shadow-xl backdrop-blur-sm border border-white/20 transition-all duration-300`}>
              <svg className={`${chatState.messages.length === 0 ? 'w-6 h-6 sm:w-8 sm:h-8 landscape:w-7 landscape:h-7' : 'w-4 h-4 sm:w-5 sm:h-5 landscape:w-4 landscape:h-4'} text-white transition-all duration-300`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>

            {/* Main Title - Always show but smaller when messages exist */}
            <h3 className={`${chatState.messages.length === 0 ? 'text-lg sm:text-xl landscape:text-lg mb-3 sm:mb-4 landscape:mb-3' : 'text-base sm:text-lg landscape:text-base mb-2 sm:mb-3 landscape:mb-2'} font-bold text-slate-800 transition-all duration-300`}>
              Welcome to Uniware Copilot
            </h3>

            {/* Greeting Message - Always show but smaller when messages exist */}
            <p className={`text-slate-600 ${chatState.messages.length === 0 ? 'text-sm sm:text-base landscape:text-sm mb-4 sm:mb-6 landscape:mb-4' : 'text-xs sm:text-sm landscape:text-xs mb-3 sm:mb-4 landscape:mb-2'} leading-relaxed transition-all duration-300`}>
              {userName
                ? `Hi ${userName}! I'm here to help you with order processing tasks.`
                : 'I\'m here to help you with order processing tasks.'
              }
            </p>

            {/* Compact Action Sections - Only show when no messages */}
            {chatState.messages.length === 0 && (
              <div className="space-y-4 sm:space-y-6 landscape:space-y-4">
                <div className="bg-white/70 sm:bg-white/60 backdrop-blur-sm sm:backdrop-blur-md rounded-2xl p-3 sm:p-4 landscape:p-3 border border-white/50 sm:border-white/40 shadow-lg hover:shadow-xl active:shadow-2xl transition-all duration-300 hover:bg-white/75 active:bg-white/80 touch-manipulation">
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

                <div className="bg-white/70 sm:bg-white/60 backdrop-blur-sm sm:backdrop-blur-md rounded-2xl p-3 sm:p-4 landscape:p-3 border border-white/50 sm:border-white/40 shadow-lg hover:shadow-xl active:shadow-2xl transition-all duration-300 hover:bg-white/75 active:bg-white/80 touch-manipulation">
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
        {chatState.messages.length > 0 && (
          <>
            {/* Regular Message List */}
            <div className="pt-3">
              {chatState.messages.map((message, index) => {
                const isLastMessage = index === chatState.messages.length - 1;
                const isBotMessage = message.sender === 'bot';
                const hasBeenTyped = typedMessageIds.has(message.id);
                
                // Enable typewriter only for the newest bot message that hasn't been typed yet
                const shouldEnableTypewriter = isBotMessage && isLastMessage && !hasBeenTyped;
                
                // Debug: log typewriter state
                if (isBotMessage) {
                  console.log(`Message ${message.id.slice(-4)}: isLast=${isLastMessage}, typed=${hasBeenTyped}, typewriter=${shouldEnableTypewriter}`);
                }
                
                return (
                  <div key={message.id} className="px-3 sm:px-6 landscape:px-4">
                    <ChatMessage 
                      message={message} 
                      onTyping={shouldEnableTypewriter ? handleTypingScroll : undefined}
                      enableTypewriter={shouldEnableTypewriter}
                      onTypingComplete={() => handleTypingComplete(message.id)}
                    />
                  </div>
                );
              })}
              {/* Add space after last message */}
              <div className="h-4 sm:h-6"></div>
            </div>
            
            {/* Processing Message with Bot Icon */}
            <div className="px-3 sm:px-6 landscape:px-4">
              <ProcessingMessage isProcessing={chatState.isLoading} />
            </div>
          </>
        )}

        {/* Processing Message when no messages yet */}
        {chatState.messages.length === 0 && (
          <div className="px-3 sm:px-6 landscape:px-4">
            <ProcessingMessage isProcessing={chatState.isLoading} />
          </div>
        )}



        <div ref={messagesEndRef} />
      </div>

      {/* Fixed Input Area */}
      <div className={`flex-shrink-0 bg-white/70 backdrop-blur-md border-t border-white/40 chat-input-area safe-area-inset-bottom shadow-md touch-manipulation ${chatState.messages.length > 0 ? 'py-0 px-0.5 sm:py-0.5 sm:px-1 landscape:py-0 landscape:px-0.5' : 'py-0.5 px-1 sm:py-1 sm:px-1.5 landscape:py-0.5 landscape:px-0.5'}`}>
        {isAuthenticated ? (
          <ChatInput
            onSendMessage={handleSendMessage}
            disabled={chatState.isLoading || !isAuthenticated}
            hasMessages={chatState.messages.length > 0}
          />
        ) : (
          <div className="flex items-center justify-center h-8 sm:h-12 landscape:h-8 text-gray-500 text-xs sm:text-sm landscape:text-xs">
            Please log in to send messages
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatContainer;
