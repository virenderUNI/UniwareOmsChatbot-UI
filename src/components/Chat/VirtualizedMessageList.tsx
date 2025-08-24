import React, { useRef, useEffect, useCallback, useState } from 'react';
import { VariableSizeList as List } from 'react-window';
import { Message } from '../../types/chat';
import ChatMessage from './ChatMessage';
import ProcessingMessage from './ProcessingMessage';

interface VirtualizedMessageListProps {
  messages: Message[];
  isLoading: boolean;
  onLoadMore?: () => void;
  hasMoreMessages?: boolean;
  onMessageRetry?: (messageId: string, messageText: string) => void;
}

interface RowProps {
  index: number;
  style: React.CSSProperties;
  data: {
    messages: Message[];
    isLoading: boolean;
  };
}

const VirtualizedMessageList: React.FC<VirtualizedMessageListProps> = ({
  messages,
  isLoading,
  onLoadMore,
  hasMoreMessages = false,
  onMessageRetry
}) => {
  const listRef = useRef<List>(null);
  const [listHeight, setListHeight] = useState(400);
  const sizeMap = useRef<{ [key: number]: number }>({});
  const isScrollingRef = useRef(false);

  // Estimate item height based on screen size
  useEffect(() => {
    const updateDimensions = () => {
      const isMobile = window.innerWidth <= 640;
      const isLandscape = window.innerHeight < window.innerWidth;
      
      // Set list height to available space
      const headerHeight = isMobile ? 60 : 80;
      const inputHeight = isMobile ? 120 : 140;
      const availableHeight = window.innerHeight - headerHeight - inputHeight;
      setListHeight(Math.max(200, availableHeight));
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

    // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messages.length > 0 && listRef.current && !isScrollingRef.current) {
      // Reset cache when messages change
      sizeMap.current = {};
      listRef.current.resetAfterIndex(0);
      
      // Scroll to bottom with smooth behavior
      isScrollingRef.current = true;
      setTimeout(() => {
        if (listRef.current) {
          listRef.current.scrollToItem(messages.length - 1, 'end');
        }
        // Keep the flag true for a bit longer to prevent interference
        setTimeout(() => {
          isScrollingRef.current = false;
        }, 100);
      }, 50);
    }
  }, [messages.length]);

  // Get item size function for variable height
  const getItemSize = useCallback((index: number) => {
    // If we have a cached size, use it
    if (sizeMap.current[index] !== undefined) {
      return sizeMap.current[index];
    }
    
    // Handle processing message at the bottom
    const processingMessageIndex = messages.length + (hasMoreMessages && isLoading ? 1 : 0);
    if (index === processingMessageIndex && isLoading) {
      return 80; // Standard height for processing message
    }
    
    // Default size estimation based on content
    const messageIndex = hasMoreMessages && isLoading ? index - 1 : index;
    const message = messages[messageIndex];
    
    if (!message) return 60;
    
    // Simple height estimation
    const baseHeight = 80;
    const contentLength = message.content.length;
    const lines = message.content.split('\n').length;
    
    // Calculate height based on content
    let height = baseHeight + (lines - 1) * 20 + Math.min(contentLength * 0.5, 100);
    
    // Add extra space for PDFs
    if (message.type === 'pdf' || message.content.startsWith('JVBER')) {
      height += 20;
    }
    
    return height;
  }, [messages, hasMoreMessages, isLoading]);

  // Set item size after render
  const setItemSize = useCallback((index: number, size: number) => {
    sizeMap.current[index] = size;
    if (listRef.current) {
      listRef.current.resetAfterIndex(index);
    }
  }, []);

  // Row renderer for virtualized list
  const Row = useCallback(({ index, style, data }: RowProps) => {
    const { messages, isLoading } = data;
    
    // Show loading indicator at the top when loading more messages
    if (index === 0 && isLoading && hasMoreMessages) {
      return (
        <div style={style} className="flex items-center justify-center py-2">
          <div className="flex items-center space-x-2 bg-white/40 backdrop-blur-sm rounded-full px-3 py-1.5">
            <div className="flex space-x-1">
              <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-pulse"></div>
              <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
            </div>
            <span className="text-xs text-slate-600">Loading...</span>
          </div>
        </div>
      );
    }

    // Show processing message at the bottom when loading
    const processingMessageIndex = messages.length + (hasMoreMessages && isLoading ? 1 : 0);
    if (index === processingMessageIndex && isLoading) {
      return (
        <div 
          style={style} 
          className="px-3 sm:px-6 landscape:px-4"
          ref={(el) => {
            if (el) {
              const height = el.getBoundingClientRect().height;
              if (height > 0 && height !== sizeMap.current[index]) {
                setItemSize(index, height);
              }
            }
          }}
        >
          <ProcessingMessage isProcessing={isLoading} />
        </div>
      );
    }

    // Adjust index for loading indicator
    const messageIndex = hasMoreMessages && isLoading ? index - 1 : index;
    const message = messages[messageIndex];

    if (!message) {
      return <div style={style} />;
    }

        return (
      <div 
        style={style} 
        className="px-3 sm:px-6 landscape:px-4"
        ref={(el) => {
          if (el) {
            const height = el.getBoundingClientRect().height;
            if (height > 0 && height !== sizeMap.current[index]) {
              setItemSize(index, height);
            }
          }
        }}
              >
          <ChatMessage 
            message={message} 
            onRetry={onMessageRetry ? () => onMessageRetry(message.id, message.content) : undefined}
          />
        </div>
    );
  }, [hasMoreMessages, setItemSize]);

  // Handle scroll to load more messages
  const handleScroll = useCallback(({ scrollOffset, scrollUpdateWasRequested }: any) => {
    // Only trigger load more if:
    // 1. It's a user scroll (not programmatic)
    // 2. We're near the top (scrollOffset < 100)
    // 3. We have more messages to load
    // 4. We're not currently auto-scrolling
    // 5. We're not at the bottom (prevent infinite scroll)
    if (!scrollUpdateWasRequested && 
        scrollOffset < 100 && 
        hasMoreMessages && 
        onLoadMore && 
        !isScrollingRef.current) {
      
      // Additional check: make sure we're not at the bottom
      const listElement = listRef.current;
      if (listElement) {
        const { scrollTop, scrollHeight, clientHeight } = listElement as any;
        const isAtBottom = scrollHeight - scrollTop - clientHeight < 50;
        
        if (!isAtBottom) {
          onLoadMore();
        }
      }
    }
  }, [hasMoreMessages, onLoadMore]);

  // If no messages and not loading, don't render the virtualized list
  if (messages.length === 0 && !isLoading) {
    return null;
  }

  const itemCount = messages.length + (hasMoreMessages && isLoading ? 1 : 0) + (isLoading ? 1 : 0);

  return (
    <div className="pt-3 sm:pt-6 landscape:pt-4">
      <List
        ref={listRef}
        height={listHeight}
        width="100%"
        itemCount={itemCount}
        itemSize={getItemSize}
        itemData={{ messages, isLoading }}
        onScroll={handleScroll}
        overscanCount={5}
        className="scrollbar-hide"
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          WebkitOverflowScrolling: 'touch'
        }}
      >
        {Row}
      </List>
    </div>
  );
};

export default VirtualizedMessageList;
