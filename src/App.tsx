// Handle URL parameters for authentication
const urlParams = new URLSearchParams(window.location.search);
const urlTenantCode = urlParams.get('tenantCode');
const urlChatSessionId = urlParams.get('chatSessionId');
const urlUserId = urlParams.get('userId');

if (urlTenantCode && urlChatSessionId && urlUserId) {
    localStorage.setItem('authSessionId', urlChatSessionId); // This is the auth session ID from URL
    localStorage.setItem('tenantCode', urlTenantCode);
    localStorage.setItem('userId', urlUserId);
    localStorage.setItem('webViewHeader','true');
}

import React, { useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './components/AuthContext';
import { AppLayout, AuthenticatedLayout } from './components/Layout';
import { Dashboard, ChatContainer, LoginPage } from './pages';
import ErrorToastProvider from './components/ErrorToastProvider';
import { authStore } from './core/state/stores/AuthStore';

const AppContent: React.FC = () => {
  const { isAuthenticated, isInitialized } = useAuth();

  // Debug routing
  useEffect(() => {
    console.log('AppContent: Current pathname:', window.location.pathname);
    console.log('AppContent: Auth state:', { isAuthenticated, isInitialized });
  }, [isAuthenticated, isInitialized]);

  // Handle URL parameters for authentication
  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      const urlParams = new URLSearchParams(window.location.search);
      const urlTenantCode = urlParams.get('tenantCode');
      const urlChatSessionId = urlParams.get('chatSessionId');
      const urlUserId = urlParams.get('userId');

      if (urlTenantCode && urlChatSessionId && urlUserId) {
        // Set credentials from URL parameters
        const authActions = authStore.getActions();
        authActions.setCredentials({
          userId: urlUserId,
          tenantCode: urlTenantCode,
          sessionId: urlChatSessionId, // This is the auth session ID from URL
        });
      }
    }
  }, [isInitialized, isAuthenticated]);

  // Show loading while auth is initializing
  if (!isInitialized) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-50/30 via-white/90 to-blue-50/20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00547a] mx-auto mb-4"></div>
          <p className="text-slate-600">Initializing...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={!isAuthenticated ? <LoginPage /> : <Navigate to="/" replace />}
      />
      <Route
        path="/"
        element={
          isAuthenticated ? (
            <AuthenticatedLayout>
              <ChatContainer />
            </AuthenticatedLayout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      <Route
        path="/dashboard"
        element={
          isAuthenticated ? (
            <AuthenticatedLayout>
              <Dashboard />
            </AuthenticatedLayout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <ErrorToastProvider>
          <AppContent />
        </ErrorToastProvider>
      </AuthProvider>
    </Router>
  );
};

export default App;