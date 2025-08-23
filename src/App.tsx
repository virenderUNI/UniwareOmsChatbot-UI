const urlParams = new URLSearchParams(window.location.search);

const urlTenantCode = urlParams.get('tenantCode');
const urlChatSessionId = urlParams.get('chatSessionId');
const urlUserId = urlParams.get('userId');

if (urlTenantCode && urlChatSessionId && urlUserId) {
    localStorage.setItem('chatSessionId', urlChatSessionId);
    localStorage.setItem('tenantCode', urlTenantCode);
    localStorage.setItem('userId', urlUserId);
    localStorage.setItem('webViewHeader','true');
}

import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import ChatContainer from './components/Chat/ChatContainer';
import LoginPage from './components/Login';
import { AuthProvider, useAuth } from './components/AuthContext';
import { Toaster } from 'react-hot-toast';
import PWAInstallPrompt from './components/PWAInstallPrompt';
import OfflineIndicator from './components/OfflineIndicator';

const AppContent: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [isPWA, setIsPWA] = useState<boolean>(false);

  // Detect PWA mode
  useEffect(() => {
    const checkPWAMode = () => {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
      const isIOSStandalone = (window.navigator as any).standalone === true;
      setIsPWA(isStandalone || isIOSStandalone);
    };
    
    checkPWAMode();
    
    // Listen for display mode changes
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    mediaQuery.addListener(checkPWAMode);
    
    return () => mediaQuery.removeListener(checkPWAMode);
  }, []);

  return (
    <div className="h-screen w-full p-0 sm:p-4 safe-area-inset bg-gradient-to-br from-slate-50/30 via-white/90 to-blue-50/20 backdrop-blur-sm" style={{ height: '100dvh', minHeight: '100dvh' }}>
      <div className="flex flex-col h-full w-full max-w-4xl sm:max-w-5xl mx-auto">
        <Routes>
          <Route
            path="/"
            element={isAuthenticated ? <ChatContainer /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/login"
            element={!isAuthenticated ? <LoginPage /> : <Navigate to="/" replace />}
          />
        </Routes>
      </div>
      <PWAInstallPrompt />
      <OfflineIndicator />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#dc2626',
              color: '#fff',
              borderRadius: '12px',
              fontSize: '14px',
              padding: '12px 16px',
              maxWidth: '90vw',
              wordBreak: 'break-word',
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            },
          }}
        />
      </AuthProvider>
    </Router>
  );
};

export default App;