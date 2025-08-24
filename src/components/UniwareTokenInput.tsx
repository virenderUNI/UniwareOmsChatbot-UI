import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { authStore } from '../core/state/stores/AuthStore';

// Custom event to trigger dashboard refresh
const triggerDashboardRefresh = () => {
  window.dispatchEvent(new CustomEvent('dashboard-refresh'));
};

const UniwareTokenInput: React.FC = () => {
  const [token, setToken] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { uniwareAccessToken } = useAuth();

  useEffect(() => {
    // Pre-fill with existing token if available
    if (uniwareAccessToken) {
      setToken(uniwareAccessToken);
    }
  }, [uniwareAccessToken]);

  const handleSaveToken = async () => {
    if (!token.trim()) {
      alert('Please enter a valid Uniware access token');
      return;
    }

    setIsLoading(true);
    try {
      // Update the auth store with the new token
      const currentState = authStore.getState();
      if (currentState.isAuthenticated) {
        const trimmedToken = token.trim();
        
        console.log('Saving Uniware token:', { 
          hasToken: !!trimmedToken, 
          tokenLength: trimmedToken.length,
          isAuthenticated: currentState.isAuthenticated 
        });
        
        authStore.getActions().setCredentials({
          userId: currentState.userId!,
          tenantCode: currentState.tenantCode!,
          sessionId: currentState.authSessionId!,
          uniwareAccessToken: trimmedToken
        });
        
        // Also save to localStorage directly
        localStorage.setItem('uniwareAccessToken', trimmedToken);
        
        // Verify it was saved
        const savedToken = localStorage.getItem('uniwareAccessToken');
        console.log('Token saved verification:', { 
          saved: !!savedToken, 
          savedLength: savedToken?.length 
        });
        
        alert('Uniware access token saved successfully!');
        setIsVisible(false);
        
        // Trigger dashboard refresh
        triggerDashboardRefresh();
      } else {
        alert('Please login first before setting the Uniware token');
      }
    } catch (error) {
      console.error('Error saving token:', error);
      alert('Failed to save token. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearToken = () => {
    if (confirm('Are you sure you want to clear the Uniware access token?')) {
      localStorage.removeItem('uniwareAccessToken');
      setToken('');
      
      // Update the auth store
      const currentState = authStore.getState();
      if (currentState.isAuthenticated) {
        authStore.getActions().setCredentials({
          userId: currentState.userId!,
          tenantCode: currentState.tenantCode!,
          sessionId: currentState.authSessionId!,
          uniwareAccessToken: undefined
        });
      }
      
      alert('Uniware access token cleared successfully!');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 max-w-md mx-auto">
      <h3 className="text-lg font-semibold text-slate-800 mb-4">
        Uniware Access Token
      </h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Access Token
          </label>
          <div className="relative">
            <input
              type={isVisible ? "text" : "password"}
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Enter your Uniware access token"
              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              type="button"
              onClick={() => setIsVisible(!isVisible)}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              {isVisible ? "🙈" : "👁️"}
            </button>
          </div>
        </div>

        <div className="flex space-x-2">
          <button
            onClick={handleSaveToken}
            disabled={isLoading || !token.trim()}
            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-2 rounded-md transition-colors duration-200"
          >
            {isLoading ? 'Saving...' : 'Save Token'}
          </button>
          
          {uniwareAccessToken && (
            <button
              onClick={handleClearToken}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md transition-colors duration-200"
            >
              Clear
            </button>
          )}
        </div>

        {uniwareAccessToken && (
          <div className="bg-green-50 border border-green-200 rounded-md p-3">
            <p className="text-green-800 text-sm">
              ✅ Token is set and ready to use. Dashboard data will now load automatically.
            </p>
          </div>
        )}

        <div className="text-xs text-slate-500">
          <p>This token is required to access Uniware API data for the dashboard.</p>
          <p>You can get this token from your Uniware admin panel.</p>
        </div>

        {/* Debug info - remove in production */}
        <details className="mt-4">
          <summary className="text-xs text-slate-400 cursor-pointer">Debug Info</summary>
          <div className="mt-2 p-2 bg-slate-50 rounded text-xs">
            <p>Auth Store Token: {uniwareAccessToken ? 'Set' : 'Not set'}</p>
            <p>LocalStorage Token: {localStorage.getItem('uniwareAccessToken') ? 'Set' : 'Not set'}</p>
            <p>Input Token Length: {token.length}</p>
          </div>
        </details>
      </div>
    </div>
  );
};

export default UniwareTokenInput;
