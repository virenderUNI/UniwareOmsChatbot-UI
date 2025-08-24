import React, { useState, useEffect } from 'react';
import { Download, X, CheckCircle, Smartphone } from 'lucide-react';
import { 
  addInstallPromptListener, 
  removeInstallPromptListener, 
  triggerInstall,
  getPWAStatus 
} from '../utils/pwa';
import { handleError } from '../services/errorService';

interface InstallPopupProps {
  onClose?: () => void;
}

const InstallPopup: React.FC<InstallPopupProps> = ({ onClose }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);
  const [pwaStatus, setPwaStatus] = useState(getPWAStatus());

  useEffect(() => {
    // Listen for install prompt visibility changes
    const handleVisibilityChange = (visible: boolean) => {
      setIsVisible(visible);
    };

    addInstallPromptListener(handleVisibilityChange);
    
    // Check initial status
    setPwaStatus(getPWAStatus());

    return () => {
      removeInstallPromptListener(handleVisibilityChange);
    };
  }, []);

  const handleInstall = async () => {
    setIsInstalling(true);
    try {
      const success = await triggerInstall();
      if (success) {
        console.log('PWA installation successful');
        setIsVisible(false);
        onClose?.();
      }
    } catch (error) {
      handleError(error, {
        type: 'error',
        retryable: true,
        onRetry: () => handleInstall()
      }, {
        component: 'InstallPopup',
        action: 'installation'
      });
    } finally {
      setIsInstalling(false);
    }
  };

  const handleDismiss = () => {
    setIsVisible(false);
    onClose?.();
  };

  // Don't show if already installed or not supported
  if (!pwaStatus.isSupported || pwaStatus.isInstalled || !isVisible) {
    return null;
  }

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        {/* Popup Modal */}
        <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full mx-4 overflow-hidden">
          {/* Header with Uniware branding */}
          <div className="bg-gradient-to-r from-[#00547a] to-[#1f87c2] px-6 py-4 text-center relative">
            <button
              onClick={handleDismiss}
              className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center p-2 mb-3">
                <img 
                  src="/uniware.svg" 
                  alt="Uniware" 
                  className="w-12 h-12 object-contain"
                />
              </div>
              <h2 className="text-white font-bold text-lg">
                Install Uniware Assistant
              </h2>
              <p className="text-white/90 text-sm mt-1">
                Add to Home Screen
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            <p className="text-gray-600 text-sm mb-4 text-center">
              Get quick access to your Uniware Assistant and enjoy a better experience with faster loading and offline capabilities.
            </p>

            {/* Benefits */}
            <div className="space-y-3 mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                </div>
                <span className="text-sm text-gray-700">Quick access from home screen</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <Smartphone className="w-4 h-4 text-blue-600" />
                </div>
                <span className="text-sm text-gray-700">Native app-like experience</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <Download className="w-4 h-4 text-purple-600" />
                </div>
                <span className="text-sm text-gray-700">Works offline & loads faster</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button
                onClick={handleInstall}
                disabled={isInstalling}
                className="w-full bg-gradient-to-r from-[#00547a] to-[#1f87c2] hover:from-[#004068] hover:to-[#1a75a8] disabled:opacity-50 text-white font-semibold py-3 px-4 rounded-xl transition-all flex items-center justify-center space-x-2"
              >
                {isInstalling ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Installing...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-5 h-5" />
                    <span>Add to Home Screen</span>
                  </>
                )}
              </button>
              
              <button
                onClick={handleDismiss}
                className="w-full text-gray-500 hover:text-gray-700 font-medium py-2 transition-colors"
              >
                Maybe Later
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default InstallPopup;
