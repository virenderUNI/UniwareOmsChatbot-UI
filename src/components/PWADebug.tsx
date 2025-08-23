import React, { useState, useEffect } from 'react';
import { 
  getPWAStatus, 
  showInstallPrompt, 
  hideInstallPrompt,
  triggerInstall,
  isPWASupported 
} from '../utils/pwa';

const PWADebug: React.FC = () => {
  const [pwaStatus, setPwaStatus] = useState(getPWAStatus());
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const updateStatus = () => {
      setPwaStatus(getPWAStatus());
    };

    // Update status every 2 seconds
    const interval = setInterval(updateStatus, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleShowPrompt = () => {
    showInstallPrompt();
    setIsVisible(true);
  };

  const handleHidePrompt = () => {
    hideInstallPrompt();
    setIsVisible(false);
  };

  const handleTriggerInstall = async () => {
    const success = await triggerInstall();
    console.log('Manual install trigger result:', success);
  };

  const handleManualCheck = () => {
    console.log('=== Manual PWA Check ===');
    console.log('Service Worker support:', 'serviceWorker' in navigator);
    console.log('Manifest link:', document.querySelector('link[rel="manifest"]'));
    console.log('Manifest href:', document.querySelector('link[rel="manifest"]')?.getAttribute('href'));
    console.log('User Agent:', navigator.userAgent);
    console.log('Ready State:', document.readyState);
    console.log('Location:', window.location.href);
    console.log('Display Mode:', window.matchMedia('(display-mode: standalone)').matches);
    console.log('Touch Support:', 'ontouchstart' in window);
    console.log('Max Touch Points:', navigator.maxTouchPoints);
    console.log('=======================');
  };

  const handleForceRefresh = () => {
    console.log('Force refreshing PWA status...');
    setPwaStatus(getPWAStatus());
  };

  const handlePWATest = async () => {
    console.log('=== PWA Test ===');
    
    // Test 1: Basic support
    const hasServiceWorker = 'serviceWorker' in navigator;
    const hasManifest = !!document.querySelector('link[rel="manifest"]');
    console.log('Test 1 - Basic Support:', { hasServiceWorker, hasManifest });
    
    // Test 2: Service Worker registration
    if (hasServiceWorker) {
      try {
        const registration = await navigator.serviceWorker.getRegistration();
        console.log('Test 2 - Service Worker Registration:', registration);
      } catch (error) {
        console.error('Test 2 - Service Worker Error:', error);
      }
    }
    
    // Test 3: Manifest fetch
    if (hasManifest) {
      try {
        const manifestHref = document.querySelector('link[rel="manifest"]')?.getAttribute('href');
        const response = await fetch(manifestHref || '/manifest.json');
        const manifest = await response.json();
        console.log('Test 3 - Manifest:', manifest);
      } catch (error) {
        console.error('Test 3 - Manifest Error:', error);
      }
    }
    
    // Test 4: Display mode
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    console.log('Test 4 - Display Mode:', { isStandalone });
    
    console.log('=== End PWA Test ===');
  };

  const handleTestInstall = async () => {
    console.log('=== Testing Install Process ===');
    try {
      const success = await triggerInstall();
      console.log('Install test result:', success);
      if (!success) {
        console.log('Install failed - this is normal for iOS Safari or when no install prompt is available');
      }
    } catch (error) {
      console.error('Install test error:', error);
    }
    console.log('=== End Install Test ===');
  };

  // Check if it's iOS Safari
  const isIOSSafari = () => {
    const userAgent = navigator.userAgent.toLowerCase();
    const isIOS = /iphone|ipad|ipod/i.test(userAgent);
    const isSafari = /safari/i.test(userAgent) && !/chrome/i.test(userAgent);
    return isIOS && isSafari;
  };

  // Only show in development mode
  if (import.meta.env.PROD) {
    return null;
  }

  return (
    <div className="fixed top-4 right-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-4 max-w-sm z-50">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
        PWA Debug Panel
      </h3>
      
      <div className="space-y-2 text-xs">
        <div className="flex justify-between">
          <span className="text-gray-600 dark:text-gray-400">Supported:</span>
          <span className={pwaStatus.isSupported ? 'text-green-600' : 'text-red-600'}>
            {pwaStatus.isSupported ? 'Yes' : 'No'}
          </span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-gray-600 dark:text-gray-400">Installed:</span>
          <span className={pwaStatus.isInstalled ? 'text-green-600' : 'text-red-600'}>
            {pwaStatus.isInstalled ? 'Yes' : 'No'}
          </span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-gray-600 dark:text-gray-400">Can Install:</span>
          <span className={pwaStatus.canInstall ? 'text-green-600' : 'text-red-600'}>
            {pwaStatus.canInstall ? 'Yes' : 'No'}
          </span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-gray-600 dark:text-gray-400">Notifications:</span>
          <span className={pwaStatus.hasNotifications ? 'text-green-600' : 'text-red-600'}>
            {pwaStatus.hasNotifications ? 'Yes' : 'No'}
          </span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-gray-600 dark:text-gray-400">iOS Safari:</span>
          <span className={isIOSSafari() ? 'text-blue-600' : 'text-gray-600'}>
            {isIOSSafari() ? 'Yes' : 'No'}
          </span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-gray-600 dark:text-gray-400">Display Mode:</span>
          <span className="text-gray-600 dark:text-gray-400">
            {window.matchMedia('(display-mode: standalone)').matches ? 'Standalone' : 'Browser'}
          </span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-gray-600 dark:text-gray-400">Service Worker:</span>
          <span className={'serviceWorker' in navigator ? 'text-green-600' : 'text-red-600'}>
            {'serviceWorker' in navigator ? 'Yes' : 'No'}
          </span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-gray-600 dark:text-gray-400">Manifest:</span>
          <span className={!!document.querySelector('link[rel="manifest"]') ? 'text-green-600' : 'text-red-600'}>
            {!!document.querySelector('link[rel="manifest"]') ? 'Yes' : 'No'}
          </span>
        </div>
      </div>
      
      <div className="mt-3 space-y-2">
        <button
          onClick={handleShowPrompt}
          className="w-full bg-blue-500 hover:bg-blue-600 text-white text-xs py-1 px-2 rounded"
        >
          Show Install Prompt
        </button>
        
        <button
          onClick={handleHidePrompt}
          className="w-full bg-gray-500 hover:bg-gray-600 text-white text-xs py-1 px-2 rounded"
        >
          Hide Install Prompt
        </button>
        
        <button
          onClick={handleTriggerInstall}
          className="w-full bg-green-500 hover:bg-green-600 text-white text-xs py-1 px-2 rounded"
        >
          Trigger Install
        </button>

        <button
          onClick={handleManualCheck}
          className="w-full bg-purple-500 hover:bg-purple-600 text-white text-xs py-1 px-2 rounded"
        >
          Manual PWA Check
        </button>

        <button
          onClick={handleForceRefresh}
          className="w-full bg-red-500 hover:bg-red-600 text-white text-xs py-1 px-2 rounded"
        >
          Force Refresh PWA Status
        </button>

        <button
          onClick={handlePWATest}
          className="w-full bg-yellow-500 hover:bg-yellow-600 text-white text-xs py-1 px-2 rounded"
        >
          Run PWA Test
        </button>

        <button
          onClick={handleTestInstall}
          className="w-full bg-orange-500 hover:bg-orange-600 text-white text-xs py-1 px-2 rounded"
        >
          Test Install
        </button>
      </div>
    </div>
  );
};

export default PWADebug;
