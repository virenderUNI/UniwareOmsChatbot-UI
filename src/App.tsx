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

import React, { useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import ChatContainer from './components/Chat/ChatContainer';
import LoginPage from './components/Login';
import { AuthProvider, useAuth } from './components/AuthContext';
import { Toaster } from 'react-hot-toast';
import PWAInstallPrompt from './components/PWAInstallPrompt';
import OfflineIndicator from './components/OfflineIndicator';

const AppContent: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="h-screen w-full bg-gradient-to-br from-slate-50 to-white p-0 sm:p-4 safe-area-inset" style={{ height: '100dvh', minHeight: '100dvh' }}>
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