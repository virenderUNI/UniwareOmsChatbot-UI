import React, { useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './components/AuthContext';
import { AppLayout, AuthenticatedLayout } from './components/Layout';
import { Dashboard, ChatContainer, LoginPage } from './pages';
import ErrorToastProvider from './components/ErrorToastProvider';
import { authStore } from './core/state/stores/AuthStore';

const AppContent: React.FC = () => {
  const { isAuthenticated, isInitialized } = useAuth();

  // Debug routing and handle unauthenticated access
  useEffect(() => {
    console.log('AppContent: Current pathname:', window.location.pathname);
    console.log('AppContent: Auth state:', { isAuthenticated, isInitialized });
    
    // Clear data when user is not authenticated but tries to access protected routes
    if (isInitialized && !isAuthenticated && window.location.pathname !== '/login') {
      console.log('AppContent: User not authenticated on protected route, clearing data...');
      
      // Use the auth store's logout method to clear all data
      const authActions = authStore.getActions();
      authActions.logout().catch(error => {
        console.warn('AppContent: Failed to clear data on unauthenticated access:', error);
      });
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
        element={
          !isAuthenticated ? (
            <LoginPage />
          ) : (
            <Navigate to="/" replace />
          )
        }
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
