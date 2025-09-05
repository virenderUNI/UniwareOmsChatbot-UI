import { useEffect, useRef, useCallback } from 'react';

interface UseKeyboardScrollOptions {
  enabled?: boolean;
  scrollToBottom: (force?: boolean) => void;
  threshold?: number; // Height difference to consider as keyboard
}

export const useKeyboardScroll = ({
  enabled = true,
  scrollToBottom,
  threshold = 150,
}: UseKeyboardScrollOptions) => {
  const isKeyboardOpenRef = useRef(false);
  const lastViewportHeightRef = useRef<number>(0);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Handle keyboard open event
  const handleKeyboardOpen = useCallback(() => {
    if (!enabled || isKeyboardOpenRef.current) return;
    
    // Only scroll if textarea is focused
    if (document.activeElement?.tagName !== 'TEXTAREA') {
      console.log('Keyboard opened but textarea not focused - skipping scroll');
      return;
    }
    
    console.log('Keyboard opened - scrolling to bottom');
    isKeyboardOpenRef.current = true;
    
    // Clear any existing timeout
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    
    // Give keyboard time to fully open, then scroll
    scrollTimeoutRef.current = setTimeout(() => {
      scrollToBottom(true);
    }, 300);
  }, [enabled, scrollToBottom]);

  // Handle keyboard close event
  const handleKeyboardClose = useCallback(() => {
    if (!enabled || !isKeyboardOpenRef.current) return;
    
    console.log('Keyboard closed - scrolling to bottom');
    isKeyboardOpenRef.current = false;
    
    // Clear any existing timeout
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    
    // Give keyboard time to fully close, then scroll
    scrollTimeoutRef.current = setTimeout(() => {
      scrollToBottom(true);
    }, 300);
  }, [enabled, scrollToBottom]);

  // Enhanced viewport change handler
  const handleViewportChange = useCallback(() => {
    if (!window.visualViewport) return;
    
    const currentViewportHeight = window.visualViewport.height;
    const windowHeight = window.innerHeight;
    const keyboardHeight = Math.max(0, windowHeight - currentViewportHeight);
    
    // Detect if keyboard state changed
    const wasKeyboardOpen = isKeyboardOpenRef.current;
    const isKeyboardOpen = keyboardHeight > threshold;
    
    console.log('Viewport change:', {
      currentViewportHeight,
      windowHeight,
      keyboardHeight,
      threshold,
      wasKeyboardOpen,
      isKeyboardOpen,
      activeElement: document.activeElement?.tagName
    });
    
    if (isKeyboardOpen && !wasKeyboardOpen) {
      handleKeyboardOpen();
    } else if (!isKeyboardOpen && wasKeyboardOpen) {
      handleKeyboardClose();
    }
    
    lastViewportHeightRef.current = currentViewportHeight;
  }, [threshold, handleKeyboardOpen, handleKeyboardClose]);

  // Set up keyboard detection
  useEffect(() => {
    if (!enabled) return;

    // Initialize viewport height
    if (window.visualViewport) {
      lastViewportHeightRef.current = window.visualViewport.height;
    }

    // Listen for viewport changes (keyboard open/close)
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleViewportChange);
    }

    // Fallback for devices without visualViewport
    const handleResize = () => {
      if (!window.visualViewport) {
        // Use window resize as fallback
        const currentHeight = window.innerHeight;
        const heightDiff = Math.abs(currentHeight - lastViewportHeightRef.current);
        
        if (heightDiff > threshold) {
          // Likely keyboard state change
          if (currentHeight < lastViewportHeightRef.current) {
            handleKeyboardOpen();
          } else {
            handleKeyboardClose();
          }
          lastViewportHeightRef.current = currentHeight;
        }
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleViewportChange);
      }
      window.removeEventListener('resize', handleResize);
      
      // Cleanup timeout
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [enabled, handleViewportChange, handleKeyboardOpen, handleKeyboardClose, threshold]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  return {
    isKeyboardOpen: () => isKeyboardOpenRef.current,
  };
};
