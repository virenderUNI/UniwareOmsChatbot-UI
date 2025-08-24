import React, { useState, useRef, useEffect, useCallback } from 'react';

interface PullToRefreshProps {
  children: React.ReactNode;
  onRefresh: () => Promise<void>;
  threshold?: number;
  maxPullDistance?: number;
  isEnabled?: boolean;
}

const PullToRefresh: React.FC<PullToRefreshProps> = ({
  children,
  onRefresh,
  threshold = 120, // Increased from 80 to 120 for harder pull
  maxPullDistance = 150, // Increased from 120 to 150
  isEnabled = true,
}) => {
  const [isPulling, setIsPulling] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [startY, setStartY] = useState(0);
  const [isTouchActive, setIsTouchActive] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleRefresh = useCallback(async () => {
    if (isRefreshing) return;
    
    setIsRefreshing(true);
    try {
      await onRefresh();
    } catch (error) {
      console.error('Pull to refresh failed:', error);
    } finally {
      setIsRefreshing(false);
      setPullDistance(0);
      setIsPulling(false); // Ensure pulling state is reset
    }
  }, [onRefresh, isRefreshing]);

  const handleTouchStart = useCallback((e: TouchEvent) => {
    if (!isEnabled || isRefreshing) return;
    
    const scrollTop = containerRef.current?.scrollTop || 0;
    
    // Only allow pull-to-refresh when at the top of the scroll container
    // Add stricter scroll position check
    if (scrollTop <= 5) { // Allow small tolerance for iOS bounce
      setStartY(e.touches[0].clientY);
      setIsTouchActive(true);
      setPullDistance(0); // Reset pull distance
      setIsPulling(false); // Reset pulling state
    }
  }, [isEnabled, isRefreshing]);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (!isEnabled || !isTouchActive || isRefreshing) return;
    
    const currentY = e.touches[0].clientY;
    const deltaY = currentY - startY;
    
    // Only allow downward pull with minimum threshold to avoid accidental triggers
    if (deltaY > 25) { // Increased from 15 to 25px for harder initial trigger
      const scrollTop = containerRef.current?.scrollTop || 0;
      
      // Double-check we're still at the top
      if (scrollTop <= 5) {
        e.preventDefault();
        
        const newPullDistance = Math.min((deltaY - 25) * 0.3, maxPullDistance); // Reduced sensitivity from 0.4 to 0.3
        setPullDistance(newPullDistance);
        setIsPulling(newPullDistance > 0);
      } else {
        // If user scrolled down, cancel pull-to-refresh
        setIsTouchActive(false);
        setPullDistance(0);
        setIsPulling(false);
      }
    } else if (deltaY < -15) { // Increased from -10 to -15 for more deliberate cancellation
      // If user swipes up significantly, cancel pull-to-refresh
      setIsTouchActive(false);
      setPullDistance(0);
      setIsPulling(false);
    }
  }, [isEnabled, isTouchActive, isRefreshing, startY, maxPullDistance]);

  const handleTouchEnd = useCallback(() => {
    if (!isEnabled || !isTouchActive || isRefreshing) return;
    
    setIsTouchActive(false);
    
    if (pullDistance >= threshold) {
      handleRefresh();
    } else {
      // Reset if not pulled enough
      setPullDistance(0);
      setIsPulling(false);
    }
  }, [isEnabled, isTouchActive, isRefreshing, pullDistance, threshold, handleRefresh]);

  // Force reset when component unmounts or is disabled
  useEffect(() => {
    if (!isEnabled) {
      setPullDistance(0);
      setIsPulling(false);
      setIsRefreshing(false);
      setIsTouchActive(false);
    }
  }, [isEnabled]);

  // Add touch event listeners
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !isEnabled) return;

    container.addEventListener('touchstart', handleTouchStart, { passive: false });
    container.addEventListener('touchmove', handleTouchMove, { passive: false });
    container.addEventListener('touchend', handleTouchEnd, { passive: false });

    return () => {
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd, isEnabled]);

  // Animate pull distance back to 0 when not pulling
  useEffect(() => {
    if (!isPulling && !isRefreshing && pullDistance > 0) {
      const timer = setTimeout(() => {
        setPullDistance(0);
      }, 50); // Faster reset for better UX
      return () => clearTimeout(timer);
    }
  }, [isPulling, isRefreshing, pullDistance]);

  const progress = Math.min(pullDistance / threshold, 1);
  const shouldShowIndicator = (isPulling || isRefreshing) && pullDistance > 0;

  return (
    <div className="relative w-full h-full" ref={containerRef}>
      {/* Pull to Refresh Indicator - Clean Thin Line */}
      {shouldShowIndicator && (
        <div 
          className="absolute top-0 left-0 right-0 z-50 transition-all duration-200"
          style={{
            height: `${Math.max(pullDistance, 2)}px`,
            transform: `translateY(${Math.min(pullDistance, 2)}px)`,
          }}
        >
          <div 
            className="h-0.5 bg-gradient-to-r from-[#00547a] to-[#0066cc] transition-all duration-200"
            style={{
              width: `${Math.min(progress * 100, 100)}%`,
            }}
          />
        </div>
      )}

      {/* Content */}
      <div 
        className="w-full h-full transition-transform duration-200 ease-out"
        style={{
          transform: `translateY(${pullDistance > 0 ? Math.min(pullDistance, 2) : 0}px)`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

export default PullToRefresh;
