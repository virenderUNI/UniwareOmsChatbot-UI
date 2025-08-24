// PWA Utility Functions
import { handleError } from '../services/errorService';

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export interface PWAInstallPrompt {
  showInstallPrompt: () => void;
  hideInstallPrompt: () => void;
  isInstallPromptVisible: boolean;
}

class PWAManager {
  private deferredPrompt: BeforeInstallPromptEvent | null = null;
  private installPromptVisible = false;
  private listeners: ((visible: boolean) => void)[] = [];
  private isInitialized = false;

  constructor() {
    this.handleBeforeInstallPrompt = this.handleBeforeInstallPrompt.bind(this);
    this.handleAppInstalled = this.handleAppInstalled.bind(this);
  }

  // Initialize PWA functionality
  async init(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      console.log('PWA: Initializing...');
      
      // Small delay to ensure DOM is ready
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Register service worker
      if ('serviceWorker' in navigator) {
        try {
          const registration = await navigator.serviceWorker.register('/sw.js');
          console.log('PWA: Service Worker registered successfully:', registration);
          
          // Check for updates
          registration.addEventListener('updatefound', () => {
            const newWorker = registration.installing;
            if (newWorker) {
              newWorker.addEventListener('statechange', () => {
                if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                  this.showUpdateNotification();
                }
              });
            }
          });
          
          // Wait a bit for service worker to be ready
          await new Promise(resolve => setTimeout(resolve, 500));
        } catch (error) {
          handleError(error, {
            type: 'server',
            silent: true // Don't show toast for service worker registration
          }, {
            component: 'PWAManager',
            action: 'service-worker-registration'
          });
        }
      } else {
        console.log('PWA: Service Worker not supported');
      }

      // Listen for install prompt
      window.addEventListener('beforeinstallprompt', this.handleBeforeInstallPrompt as EventListener);
      window.addEventListener('appinstalled', this.handleAppInstalled);

      // Check if app is already installed
      this.checkIfInstalled();
      
      this.isInitialized = true;
      console.log('PWA: Initialization complete');
      
      // Force a status update after initialization
      setTimeout(() => {
        this.notifyListeners();
      }, 1000);
    } catch (error) {
      handleError(error, {
        type: 'error',
        silent: true // Don't show toast for PWA initialization
      }, {
        component: 'PWAManager',
        action: 'initialization'
      });
    }
  }

  // Handle before install prompt event
  private handleBeforeInstallPrompt(event: BeforeInstallPromptEvent): void {
    console.log('PWA: Install prompt triggered');
    event.preventDefault();
    this.deferredPrompt = event;
    
    // Show prompt after a short delay to improve user experience
    setTimeout(() => {
      this.showInstallPrompt();
    }, 2000); // Show after 2 seconds
  }

  // Handle app installed event
  private handleAppInstalled(): void {
    console.log('PWA: App was installed');
    this.hideInstallPrompt();
    this.deferredPrompt = null;
    
    // Track installation
    if ('gtag' in window) {
      (window as any).gtag('event', 'pwa_installed', {
        event_category: 'PWA',
        event_label: 'Installation'
      });
    }
  }

  // Show install prompt
  showInstallPrompt(): void {
    console.log('PWA: Showing install prompt');
    this.installPromptVisible = true;
    this.notifyListeners();
  }

  // Hide install prompt
  hideInstallPrompt(): void {
    console.log('PWA: Hiding install prompt');
    this.installPromptVisible = false;
    // Remember that user dismissed the prompt
    localStorage.setItem('pwa-install-dismissed', Date.now().toString());
    this.notifyListeners();
  }

  // Trigger install prompt
  async triggerInstall(): Promise<boolean> {
    console.log('PWA: Triggering install prompt, deferredPrompt:', !!this.deferredPrompt);
    
    if (!this.deferredPrompt) {
      console.log('PWA: No install prompt available - this is normal for iOS Safari');
      
      // Check if it's iOS Safari
      const isIOSSafari = this.isIOSSafari();
      if (isIOSSafari) {
        console.log('PWA: iOS Safari detected - manual install required');
        return false; // Return false to trigger manual instructions
      }
      
      // For other browsers, check if we can show a manual prompt
      const isMobile = this.isMobileDevice();
      if (isMobile) {
        console.log('PWA: Mobile device detected but no install prompt - manual install required');
        return false;
      }
      
      return false;
    }

    try {
      console.log('PWA: Triggering install prompt');
      this.deferredPrompt.prompt();
      const { outcome } = await this.deferredPrompt.userChoice;
      
      if (outcome === 'accepted') {
        console.log('PWA: User accepted the install prompt');
        this.hideInstallPrompt();
        return true;
      } else {
        console.log('PWA: User dismissed the install prompt');
        return false;
      }
    } catch (error) {
      handleError(error, {
        type: 'error',
        silent: true // Don't show toast for install prompt errors
      }, {
        component: 'PWAManager',
        action: 'trigger-install'
      });
      return false;
    } finally {
      this.deferredPrompt = null;
    }
  }

  // Check if app is already installed
  private checkIfInstalled(): void {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    console.log('PWA: Checking if installed - Standalone mode:', isStandalone);
    
    if (isStandalone) {
      console.log('PWA: App is running in standalone mode (installed)');
      this.hideInstallPrompt();
    } else {
      // Check if we should show install prompt for mobile users
      this.checkMobileInstallPrompt();
    }
  }

  // Check if we should show install prompt for mobile users
  private checkMobileInstallPrompt(): void {
    console.log('PWA: Checking mobile install prompt...');
    
    // Don't show if already dismissed recently
    const lastDismissed = localStorage.getItem('pwa-install-dismissed');
    if (lastDismissed) {
      const dismissedTime = parseInt(lastDismissed);
      const daysSinceDismissed = (Date.now() - dismissedTime) / (1000 * 60 * 60 * 24);
      console.log('PWA: Days since dismissed:', daysSinceDismissed);
      if (daysSinceDismissed < 3) { // Don't show again for 3 days
        console.log('PWA: Install prompt dismissed recently, not showing');
        return;
      }
    }

    // Check if it's a mobile device
    const isMobile = this.isMobileDevice();
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    const isIOSSafari = this.isIOSSafari();
    
    console.log('PWA: Device check - Mobile:', isMobile, 'Standalone:', isStandalone, 'IOSSafari:', isIOSSafari);
    
    if (isMobile && !isStandalone) {
      console.log('PWA: Mobile device detected, will show install prompt in 5 seconds');
      // Show install prompt after user interacts with the app
      setTimeout(() => {
        if (!this.installPromptVisible && !this.deferredPrompt) {
          console.log('PWA: Showing mobile install prompt');
          this.showInstallPrompt();
        }
      }, 5000); // Show after 5 seconds on mobile
    } else {
      console.log('PWA: Not showing mobile prompt - not mobile or already standalone');
    }
  }

  // Improved mobile device detection
  private isMobileDevice(): boolean {
    const userAgent = navigator.userAgent.toLowerCase();
    const isMobile = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent);
    
    // Additional checks for mobile
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const isSmallScreen = window.innerWidth <= 768;
    
    // iOS specific detection
    const isIOS = /iphone|ipad|ipod/i.test(userAgent);
    const isSafari = /safari/i.test(userAgent) && !/chrome/i.test(userAgent);
    const isIOSSafari = isIOS && isSafari;
    
    console.log('PWA: Mobile detection - UserAgent:', isMobile, 'Touch:', isTouchDevice, 'SmallScreen:', isSmallScreen, 'iOS:', isIOS, 'Safari:', isSafari, 'IOSSafari:', isIOSSafari);
    
    return isMobile || (isTouchDevice && isSmallScreen) || isIOSSafari;
  }

  // Check if it's iOS Safari
  private isIOSSafari(): boolean {
    const userAgent = navigator.userAgent.toLowerCase();
    const isIOS = /iphone|ipad|ipod/i.test(userAgent);
    const isSafari = /safari/i.test(userAgent) && !/chrome/i.test(userAgent);
    return isIOS && isSafari;
  }

  // Show update notification
  private showUpdateNotification(): void {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('OMS Assistant Update', {
        body: 'A new version is available. Refresh to update.',
        icon: '/icons/icon-192x192.svg',
        badge: '/icons/icon-192x192.svg',
        tag: 'update-notification'
      });
    }
  }

  // Get current install prompt visibility
  getInstallPromptVisible(): boolean {
    return this.installPromptVisible;
  }

  // Add listener for install prompt visibility changes
  addListener(listener: (visible: boolean) => void): void {
    this.listeners.push(listener);
  }

  // Remove listener
  removeListener(listener: (visible: boolean) => void): void {
    const index = this.listeners.indexOf(listener);
    if (index > -1) {
      this.listeners.splice(index, 1);
    }
  }

  // Notify all listeners
  private notifyListeners(): void {
    this.listeners.forEach(listener => listener(this.installPromptVisible));
  }

  // Request notification permission
  async requestNotificationPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.log('This browser does not support notifications');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission === 'denied') {
      console.log('Notification permission denied');
      return false;
    }

    try {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    } catch (error) {
      handleError(error, {
        type: 'error',
        silent: true // Don't show toast for notification permission errors
      }, {
        component: 'PWAManager',
        action: 'notification-permission'
      });
      return false;
    }
  }

  // Send notification
  sendNotification(title: string, options?: NotificationOptions): void {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        icon: '/icons/icon-192x192.svg',
        badge: '/icons/icon-192x192.svg',
        ...options
      });
    }
  }

  // Check if PWA is supported
  isSupported(): boolean {
    // Basic PWA support check - service worker is the main requirement
    const hasServiceWorker = 'serviceWorker' in navigator;
    const hasManifest = !!document.querySelector('link[rel="manifest"]');
    const manifestHref = document.querySelector('link[rel="manifest"]')?.getAttribute('href');
    
    console.log('PWA Support Check:', {
      serviceWorker: hasServiceWorker,
      manifest: hasManifest,
      manifestHref,
      userAgent: navigator.userAgent,
      readyState: document.readyState,
      location: window.location.href
    });
    
    return hasServiceWorker && hasManifest;
  }

  // Get PWA status
  getStatus(): {
    isSupported: boolean;
    isInstalled: boolean;
    canInstall: boolean;
    hasNotifications: boolean;
  } {
    const isSupported = this.isSupported();
    const isInstalled = window.matchMedia('(display-mode: standalone)').matches;
    const isIOSSafari = this.isIOSSafari();
    
    // iOS Safari can install PWAs even without beforeinstallprompt event
    const canInstall = this.deferredPrompt !== null || (isIOSSafari && !isInstalled);
    const hasNotifications = 'Notification' in window && Notification.permission === 'granted';
    
    console.log('PWA Status:', {
      isSupported,
      isInstalled,
      canInstall,
      hasNotifications,
      deferredPrompt: !!this.deferredPrompt,
      displayMode: window.matchMedia('(display-mode: standalone)').matches,
      isIOSSafari
    });
    
    return {
      isSupported,
      isInstalled,
      canInstall,
      hasNotifications
    };
  }

  // Cleanup
  destroy(): void {
    window.removeEventListener('beforeinstallprompt', this.handleBeforeInstallPrompt as EventListener);
    window.removeEventListener('appinstalled', this.handleAppInstalled);
    this.listeners = [];
  }
}

// Create singleton instance
export const pwaManager = new PWAManager();

// Export utility functions
export const initPWA = () => pwaManager.init();
export const showInstallPrompt = () => pwaManager.showInstallPrompt();
export const hideInstallPrompt = () => pwaManager.hideInstallPrompt();
export const triggerInstall = () => pwaManager.triggerInstall();
export const getInstallPromptVisible = () => pwaManager.getInstallPromptVisible();
export const addInstallPromptListener = (listener: (visible: boolean) => void) => 
  pwaManager.addListener(listener);
export const removeInstallPromptListener = (listener: (visible: boolean) => void) => 
  pwaManager.removeListener(listener);
export const requestNotificationPermission = () => pwaManager.requestNotificationPermission();
export const sendNotification = (title: string, options?: NotificationOptions) => 
  pwaManager.sendNotification(title, options);
export const isPWASupported = () => pwaManager.isSupported();
export const getPWAStatus = () => pwaManager.getStatus();
