import React, { useState, useEffect, useCallback } from 'react';
import ErrorToast from './ErrorToast';
import { errorService, ErrorConfig, ErrorContext } from '../services/errorService';

interface ErrorToastItem {
  id: string;
  message: string;
  config: ErrorConfig;
  context: ErrorContext;
  isVisible: boolean;
}

const ErrorToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [errorToasts, setErrorToasts] = useState<ErrorToastItem[]>([]);

  const addErrorToast = useCallback((errorItem: {
    message: string;
    config: ErrorConfig;
    context: ErrorContext;
  }) => {
    const id = `error-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    setErrorToasts(prev => [...prev, {
      id,
      ...errorItem,
      isVisible: true
    }]);
  }, []);

  const removeErrorToast = useCallback((id: string) => {
    setErrorToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  const handleRetry = useCallback((id: string, onRetry?: () => void) => {
    if (onRetry) {
      onRetry();
    }
    removeErrorToast(id);
  }, [removeErrorToast]);

  // Listen for error events from the error service
  useEffect(() => {
    const handleAppError = (event: CustomEvent) => {
      addErrorToast(event.detail);
    };

    window.addEventListener('app-error', handleAppError as EventListener);

    return () => {
      window.removeEventListener('app-error', handleAppError as EventListener);
    };
  }, [addErrorToast]);

  // Monitor network status
  useEffect(() => {
    const handleOnline = () => {
      // Remove network error toasts when connection is restored
      setErrorToasts(prev => prev.filter(toast => toast.config.type !== 'network'));
    };

    const handleOffline = () => {
      errorService.handleNetworkChange(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Clean up toasts when component unmounts
  useEffect(() => {
    return () => {
      errorService.clearQueue();
    };
  }, []);

  return (
    <>
      {children}
      
      {/* Render error toasts */}
      {errorToasts.map((toast, index) => (
        <ErrorToast
          key={toast.id}
          message={toast.message}
          type={toast.config.type}
          duration={toast.config.duration}
          isVisible={toast.isVisible}
          onClose={() => removeErrorToast(toast.id)}
          onRetry={toast.config.onRetry ? () => handleRetry(toast.id, toast.config.onRetry) : undefined}
        />
      ))}
    </>
  );
};

export default ErrorToastProvider;
