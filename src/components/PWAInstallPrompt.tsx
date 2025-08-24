import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone, CheckCircle } from 'lucide-react';
import { 
  addInstallPromptListener, 
  removeInstallPromptListener, 
  triggerInstall,
  getPWAStatus 
} from '../utils/pwa';
import { handleError } from '../services/errorService';

interface PWAInstallPromptProps {
  className?: string;
}

const PWAInstallPrompt: React.FC<PWAInstallPromptProps> = ({ className = '' }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);
  const [pwaStatus, setPwaStatus] = useState(getPWAStatus());

  useEffect(() => {
    // Listen for install prompt visibility changes
    const handleVisibilityChange = (visible: boolean) => {
      console.log('PWA Install Prompt: Visibility changed to:', visible);
      setIsVisible(visible);
    };

    addInstallPromptListener(handleVisibilityChange);
    
    // Check initial status
    const status = getPWAStatus();
    console.log('PWA Install Prompt: Initial status:', status);
    setPwaStatus(status);

    return () => {
      removeInstallPromptListener(handleVisibilityChange);
    };
  }, []);

  const handleInstall = async () => {
    console.log('PWA Install Prompt: Install button clicked');
    setIsInstalling(true);
    try {
      // Check if we have a deferred prompt (Android Chrome)
      const success = await triggerInstall();
      if (success) {
        // Installation was successful
        console.log('PWA installation successful');
      } else {
        // Check if it's iOS Safari
        const userAgent = navigator.userAgent.toLowerCase();
        const isIOSSafari = /iphone|ipad|ipod/i.test(userAgent) && 
                           /safari/i.test(userAgent) && 
                           !/chrome/i.test(userAgent);
        
        if (isIOSSafari) {
          // Show iOS Safari instructions
          alert('To install this app:\n\n1. Tap the Share button (square with arrow)\n2. Scroll down and tap "Add to Home Screen"\n3. Tap "Add" to confirm\n\nThis will add the app to your home screen for quick access.');
        } else {
          // For other browsers, show general instructions
          alert('To install this app:\n\n1. Look for the install icon in your browser\'s address bar\n2. Or use the browser menu to "Add to Home Screen"\n3. Follow the browser\'s installation prompts');
        }
      }
    } catch (error) {
      handleError(error, {
        type: 'error',
        retryable: true,
        onRetry: () => handleInstall()
      }, {
        component: 'PWAInstallPrompt',
        action: 'installation'
      });
      // Show fallback instructions
      alert('Installation failed. Please try using your browser\'s "Add to Home Screen" option manually.');
    } finally {
      setIsInstalling(false);
    }
  };

  const handleDismiss = () => {
    console.log('PWA Install Prompt: Dismissed');
    setIsVisible(false);
  };

  // Don't show if already installed or not supported
  if (!pwaStatus.isSupported || pwaStatus.isInstalled || !isVisible) {
    console.log('PWA Install Prompt: Not showing - Supported:', pwaStatus.isSupported, 'Installed:', pwaStatus.isInstalled, 'Visible:', isVisible);
    return null;
  }

  console.log('PWA Install Prompt: Rendering install prompt');

  return (
    <div className={`fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 z-50 ${className}`}>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-start space-x-3">
          {/* Uniware Logo */}
          <div className="flex-shrink-0">
            <div className="w-12 h-12 bg-gradient-to-br from-[#00547a] to-[#1f87c2] rounded-lg flex items-center justify-center p-1">
              <img 
                src="/uniware.svg" 
                alt="Uniware" 
                className="w-8 h-8 object-contain"
              />
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                Install Uniware Assistant
              </h3>
              <button
                onClick={handleDismiss}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
              Add Uniware Assistant to your home screen for quick access and better performance.
            </p>

            {/* Features */}
            <div className="mt-3 space-y-1">
              <div className="flex items-center text-xs text-gray-600 dark:text-gray-400">
                <CheckCircle className="w-3 h-3 mr-2 text-green-500" />
                Quick access from home screen
              </div>
              <div className="flex items-center text-xs text-gray-600 dark:text-gray-400">
                <CheckCircle className="w-3 h-3 mr-2 text-green-500" />
                Works offline
              </div>
              <div className="flex items-center text-xs text-gray-600 dark:text-gray-400">
                <CheckCircle className="w-3 h-3 mr-2 text-green-500" />
                Faster loading
              </div>
            </div>

            {/* Install Button */}
            <div className="mt-4">
              <button
                onClick={handleInstall}
                disabled={isInstalling}
                className="w-full bg-gradient-to-r from-[#00547a] to-[#1f87c2] hover:from-[#004068] hover:to-[#1a75a8] disabled:opacity-50 text-white text-sm font-medium py-2 px-4 rounded-lg transition-all flex items-center justify-center space-x-2"
              >
                {isInstalling ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Installing...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Install App</span>
                  </>
                )}
              </button>
              
              {/* iOS Safari Manual Install Instructions */}
              {(() => {
                const userAgent = navigator.userAgent.toLowerCase();
                const isIOSSafari = /iphone|ipad|ipod/i.test(userAgent) && 
                                   /safari/i.test(userAgent) && 
                                   !/chrome/i.test(userAgent);
                const isAndroidChrome = /android/i.test(userAgent) && /chrome/i.test(userAgent);
                
                if (isIOSSafari) {
                  return (
                    <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
                      <div className="flex items-center mb-2">
                        <Smartphone className="w-4 h-4 text-blue-600 mr-2" />
                        <p className="font-medium text-blue-800 dark:text-blue-200 text-sm">
                          📱 iOS Safari Installation
                        </p>
                      </div>
                      <div className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
                        <div className="flex items-start">
                          <span className="font-bold mr-2">1.</span>
                          <span>Tap the <strong>Share button</strong> (square with arrow) in Safari</span>
                        </div>
                        <div className="flex items-start">
                          <span className="font-bold mr-2">2.</span>
                          <span>Scroll down and tap <strong>"Add to Home Screen"</strong></span>
                        </div>
                        <div className="flex items-start">
                          <span className="font-bold mr-2">3.</span>
                          <span>Tap <strong>"Add"</strong> to confirm</span>
                        </div>
                      </div>
                    </div>
                  );
                } else if (isAndroidChrome) {
                  return (
                    <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-700">
                      <div className="flex items-center mb-2">
                        <Smartphone className="w-4 h-4 text-green-600 mr-2" />
                        <p className="font-medium text-green-800 dark:text-green-200 text-sm">
                          🤖 Android Chrome Installation
                        </p>
                      </div>
                      <div className="text-xs text-green-700 dark:text-green-300 space-y-1">
                        <div className="flex items-start">
                          <span className="font-bold mr-2">1.</span>
                          <span>Look for the <strong>install icon</strong> in the address bar</span>
                        </div>
                        <div className="flex items-start">
                          <span className="font-bold mr-2">2.</span>
                          <span>Or tap the <strong>menu button</strong> (3 dots) → "Add to Home screen"</span>
                        </div>
                        <div className="flex items-start">
                          <span className="font-bold mr-2">3.</span>
                          <span>Tap <strong>"Add"</strong> to confirm</span>
                        </div>
                      </div>
                    </div>
                  );
                }
                return null;
              })()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PWAInstallPrompt;
