import { useState, useEffect } from 'react';

interface DeviceInfo {
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isPWA: boolean;
  isIOS: boolean;
  isAndroid: boolean;
  hasTouch: boolean;
  supportsPullToRefresh: boolean;
  isLandscape: boolean;
  isPortrait: boolean;
}

export const useDeviceDetection = (): DeviceInfo => {
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>({
    isMobile: false,
    isTablet: false,
    isDesktop: false,
    isPWA: false,
    isIOS: false,
    isAndroid: false,
    hasTouch: false,
    supportsPullToRefresh: false,
    isLandscape: false,
    isPortrait: false,
  });

  useEffect(() => {
    const detectDevice = () => {
      const userAgent = navigator.userAgent.toLowerCase();
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
      const isIOSStandalone = (window.navigator as any).standalone === true;
      
      // Detect device type
      const isIOS = /iphone|ipad|ipod/.test(userAgent);
      const isAndroid = /android/.test(userAgent);
      const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      
      // Detect screen size and orientation
      const width = window.innerWidth;
      const height = window.innerHeight;
      const isLandscape = width > height;
      const isPortrait = height > width;
      
      // More accurate breakpoints
      const isMobile = width < 640; // sm breakpoint
      const isTablet = width >= 640 && width < 1024; // sm to lg
      const isDesktop = width >= 1024; // lg and above
      
      // PWA detection - more comprehensive
      const isPWA = isStandalone || isIOSStandalone || 
                   (isIOS && hasTouch && !window.navigator.userAgent.includes('Safari')) ||
                   (isAndroid && hasTouch && window.navigator.userAgent.includes('Chrome'));
      
      // Pull to refresh support (mainly for mobile devices with touch)
      const supportsPullToRefresh = isMobile && hasTouch && (isIOS || isAndroid);

      setDeviceInfo({
        isMobile,
        isTablet,
        isDesktop,
        isPWA,
        isIOS,
        isAndroid,
        hasTouch,
        supportsPullToRefresh,
        isLandscape,
        isPortrait,
      });
    };

    detectDevice();

    // Listen for resize events
    const handleResize = () => {
      detectDevice();
    };

    // Listen for orientation changes
    const handleOrientationChange = () => {
      setTimeout(detectDevice, 100); // Small delay for orientation change
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleOrientationChange);
    
    // Listen for display mode changes (PWA)
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    mediaQuery.addListener(detectDevice);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleOrientationChange);
      mediaQuery.removeListener(detectDevice);
    };
  }, []);

  return deviceInfo;
};
