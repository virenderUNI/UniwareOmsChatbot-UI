import React, { useEffect, useState } from 'react';
import { X, AlertCircle, Wifi, WifiOff, RefreshCw } from 'lucide-react';

interface ErrorToastProps {
  message: string;
  type?: 'error' | 'network' | 'validation' | 'server';
  duration?: number;
  onClose?: () => void;
  onRetry?: () => void;
  isVisible: boolean;
}

const ErrorToast: React.FC<ErrorToastProps> = ({
  message,
  type = 'error',
  duration = 5000,
  onClose,
  onRetry,
  isVisible
}) => {
  const [isDismissed, setIsDismissed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Detect mobile device
    const checkMobile = () => {
      const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
        window.innerWidth <= 768;
      setIsMobile(isMobileDevice);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (isVisible && !isDismissed && duration > 0) {
      const timer = setTimeout(() => {
        handleClose();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [isVisible, isDismissed, duration]);

  const handleClose = () => {
    setIsDismissed(true);
    onClose?.();
  };

  const handleRetry = () => {
    onRetry?.();
    handleClose();
  };

  const getIcon = () => {
    const iconColor = type === 'network' ? 'text-[#1f87c2]' : 
                     type === 'validation' ? 'text-[#0066cc]' : 
                     'text-[#00547a]';
    
    switch (type) {
      case 'network':
        return navigator.onLine ? 
          <Wifi className={`w-5 h-5 ${iconColor}`} /> : 
          <WifiOff className={`w-5 h-5 ${iconColor}`} />;
      case 'server':
        return <RefreshCw className={`w-5 h-5 ${iconColor}`} />;
      default:
        return <AlertCircle className={`w-5 h-5 ${iconColor}`} />;
    }
  };

  const getToastStyles = () => {
    const baseStyles = `
      fixed z-50 flex items-start gap-3 p-4 rounded-xl shadow-2xl border
      transform transition-all duration-300 ease-out backdrop-blur-sm pointer-events-auto
      ${isMobile ? 'mx-4 max-w-[calc(100vw-2rem)]' : 'max-w-md'}
    `;

    const typeStyles = {
      error: 'bg-white/95 border-[#00547a]/20 text-[#00547a] shadow-lg shadow-[#00547a]/10',
      network: 'bg-white/95 border-[#1f87c2]/20 text-[#1f87c2] shadow-lg shadow-[#1f87c2]/10',
      validation: 'bg-white/95 border-[#0066cc]/20 text-[#0066cc] shadow-lg shadow-[#0066cc]/10',
      server: 'bg-white/95 border-[#00547a]/20 text-[#00547a] shadow-lg shadow-[#00547a]/10'
    };

    const positionStyles = isMobile
      ? 'top-4 left-0 right-0 mx-auto'
      : 'top-4 right-4';

    const animationStyles = isVisible && !isDismissed
      ? 'translate-y-0 opacity-100 scale-100'
      : 'translate-y-2 opacity-0 scale-95';

    return `${baseStyles} ${typeStyles[type]} ${positionStyles} ${animationStyles}`;
  };

  if (!isVisible || isDismissed) return null;

  return (
    <div
      className={getToastStyles()}
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      {/* Icon */}
      <div className="flex-shrink-0 mt-0.5">
        {getIcon()}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium leading-relaxed">
          {message}
        </p>
        
        {/* Action buttons */}
        <div className="flex items-center gap-2 mt-3">
          {onRetry && (
            <button
              onClick={handleRetry}
              className="text-xs font-medium px-3 py-1.5 rounded-lg bg-[#00547a]/10 hover:bg-[#00547a]/20 text-[#00547a] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#00547a]/40 focus:ring-offset-1"
              aria-label="Retry action"
            >
              Retry
            </button>
          )}
          <button
            onClick={handleClose}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-100/80 hover:bg-slate-200/80 text-slate-600 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-slate-400/40 focus:ring-offset-1"
            aria-label="Dismiss error message"
          >
            Dismiss
          </button>
        </div>
      </div>

      {/* Close button */}
      <button
        onClick={handleClose}
        className={`flex-shrink-0 rounded-lg hover:bg-slate-100/80 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-slate-400/40 focus:ring-offset-1 cursor-pointer z-10 relative ${
          isMobile ? 'p-3 min-w-[44px] min-h-[44px]' : 'p-2'
        }`}
        aria-label="Close error message"
        type="button"
      >
        <X className="w-4 h-4 text-slate-500 pointer-events-none" />
      </button>
    </div>
  );
};

export default ErrorToast;
