import { useState, useEffect } from 'react';

export const useWebViewMode = () => {
  const [isWebViewMode, setIsWebViewMode] = useState(false);

  useEffect(() => {
    // Check if webViewHeader is set to 'true' in localStorage
    const webViewHeader = localStorage.getItem('webViewHeader');
    const isWebView = webViewHeader === 'true';
    setIsWebViewMode(isWebView);
    
    // Debug logging
    console.log('WebView Mode Detection:', {
      webViewHeader,
      isWebViewMode: isWebView
    });
  }, []);

  return isWebViewMode;
};
