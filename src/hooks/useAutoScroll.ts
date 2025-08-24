import { useEffect, useRef, useCallback } from 'react';

interface UseAutoScrollOptions {
  enabled?: boolean;
  behavior?: ScrollBehavior;
  threshold?: number; // Distance from bottom to trigger auto-scroll
}

export const useAutoScroll = ({
  enabled = true,
  behavior = 'smooth',
  threshold = 100,
}: UseAutoScrollOptions = {}) => {
  const scrollElementRef = useRef<HTMLElement | null>(null);
  const isUserScrollingRef = useRef(false);
  const autoScrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastScrollTopRef = useRef(0);

  // Check if user is near the bottom
  const isNearBottom = useCallback(() => {
    const element = scrollElementRef.current;
    if (!element) return true;

    const { scrollTop, scrollHeight, clientHeight } = element;
    return scrollHeight - scrollTop - clientHeight <= threshold;
  }, [threshold]);

  // Scroll to bottom function
  const scrollToBottom = useCallback((force = false) => {
    if (!enabled) return;
    
    const element = scrollElementRef.current;
    if (!element) return;

    // Only auto-scroll if user is near bottom or if forced
    if (force || (!isUserScrollingRef.current && isNearBottom())) {
      // Use requestAnimationFrame for smoother scrolling
      requestAnimationFrame(() => {
        if (element && element.scrollTo) {
          element.scrollTo({
            top: element.scrollHeight,
            behavior: force ? 'instant' : behavior, // Force immediate scroll when explicitly requested
          });
        }
      });
    }
  }, [enabled, behavior, isNearBottom]);

  // Smooth scroll during typing (for typewriter effect)
  const startTypingScroll = useCallback(() => {
    if (!enabled || isUserScrollingRef.current) return;

    const smoothScrollDuringTyping = () => {
      if (isNearBottom()) {
        scrollToBottom();
      }
    };

    // Scroll more frequently during typing for smooth experience
    // But reduce frequency for better performance
    const interval = setInterval(smoothScrollDuringTyping, 300); // Increased from 200ms to 300ms
    
    return () => clearInterval(interval);
  }, [enabled, scrollToBottom, isNearBottom]);

  // Handle user scroll detection
  useEffect(() => {
    const element = scrollElementRef.current;
    if (!element) return;

    const handleScroll = () => {
      const currentScrollTop = element.scrollTop;
      
      // Detect if user is manually scrolling (more tolerant threshold)
      if (Math.abs(currentScrollTop - lastScrollTopRef.current) > 10) {
        isUserScrollingRef.current = true;
        
        // Clear any existing timeout
        if (autoScrollTimeoutRef.current) {
          clearTimeout(autoScrollTimeoutRef.current);
        }
        
        // Reset user scrolling flag after shorter inactivity for better responsiveness
        autoScrollTimeoutRef.current = setTimeout(() => {
          isUserScrollingRef.current = false;
        }, 800);
      }
      
      lastScrollTopRef.current = currentScrollTop;
    };

    element.addEventListener('scroll', handleScroll, { passive: true });
    return () => element.removeEventListener('scroll', handleScroll);
  }, []);

  // Cleanup timeouts
  useEffect(() => {
    return () => {
      if (autoScrollTimeoutRef.current) {
        clearTimeout(autoScrollTimeoutRef.current);
      }
    };
  }, []);

  return {
    scrollElementRef,
    scrollToBottom,
    startTypingScroll,
    isNearBottom,
    isUserScrolling: () => isUserScrollingRef.current,
  };
};
