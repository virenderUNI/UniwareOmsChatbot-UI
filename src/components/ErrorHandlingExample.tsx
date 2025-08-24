import React, { useState } from 'react';
import { handleError, retryOperation, validateForm } from '../services/errorService';

/**
 * Example component demonstrating various error handling scenarios
 * This serves as a reference for developers on how to implement error handling
 */
const ErrorHandlingExample: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Example 1: Form validation with error handling
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form inputs
    const validationErrors = validateForm(
      { email, password },
      {
        email: ['required', 'email'],
        password: ['required', 'min:8']
      }
    );

    if (validationErrors.length > 0) {
      validationErrors.forEach(error => {
        handleError(error, { type: 'validation' }, {
          component: 'ErrorHandlingExample',
          action: 'form-validation'
        });
      });
      return;
    }

    // Proceed with form submission
    handleApiCall();
  };

  // Example 2: API call with retry mechanism
  const handleApiCall = async () => {
    setIsLoading(true);
    
    try {
      await retryOperation(
        async () => {
          const response = await fetch('/api/example', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
          });

          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }

          return response.json();
        },
        3, // max retries
        {
          component: 'ErrorHandlingExample',
          action: 'api-call'
        }
      );

      // Success handling
      console.log('API call successful');
    } catch (error) {
      // Error is already handled by retryOperation
      console.log('API call failed after retries');
    } finally {
      setIsLoading(false);
    }
  };

  // Example 3: Manual error handling with retry
  const handleManualErrorWithRetry = async () => {
    try {
      await fetch('/api/unreliable-endpoint');
    } catch (error) {
      handleError(error, {
        type: 'server',
        retryable: true,
        onRetry: () => handleManualErrorWithRetry(),
        duration: 0 // Persistent until user dismisses or retries
      }, {
        component: 'ErrorHandlingExample',
        action: 'manual-retry'
      });
    }
  };

  // Example 4: Network error simulation
  const simulateNetworkError = () => {
    handleError(
      new Error('Failed to fetch'),
      { type: 'network' },
      {
        component: 'ErrorHandlingExample',
        action: 'network-simulation'
      }
    );
  };

  // Example 5: Silent error logging (no toast)
  const handleSilentError = () => {
    try {
      // Some operation that might fail but shouldn't show toast
      throw new Error('Non-critical error');
    } catch (error) {
      handleError(error, {
        silent: true // Don't show toast, just log
      }, {
        component: 'ErrorHandlingExample',
        action: 'silent-error'
      });
    }
  };

  // Example 6: Custom error with specific duration
  const handleCustomError = () => {
    handleError(
      new Error('This is a custom error message'),
      {
        type: 'error',
        duration: 10000 // 10 seconds
      },
      {
        component: 'ErrorHandlingExample',
        action: 'custom-error'
      }
    );
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Error Handling Examples</h2>
      
      {/* Form Validation Example */}
      <div className="mb-8 p-4 border rounded-lg">
        <h3 className="text-lg font-semibold mb-4">1. Form Validation</h3>
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              placeholder="Enter email"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              placeholder="Enter password (min 8 chars)"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 bg-blue-500 text-white rounded-md disabled:opacity-50"
          >
            {isLoading ? 'Submitting...' : 'Submit Form'}
          </button>
        </form>
      </div>

      {/* Error Simulation Examples */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">2. Error Simulation Examples</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={handleManualErrorWithRetry}
            className="px-4 py-2 bg-orange-500 text-white rounded-md hover:bg-orange-600"
          >
            Simulate Server Error (with Retry)
          </button>
          
          <button
            onClick={simulateNetworkError}
            className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
          >
            Simulate Network Error
          </button>
          
          <button
            onClick={handleSilentError}
            className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600"
          >
            Silent Error (No Toast)
          </button>
          
          <button
            onClick={handleCustomError}
            className="px-4 py-2 bg-purple-500 text-white rounded-md hover:bg-purple-600"
          >
            Custom Error (10s Duration)
          </button>
        </div>
      </div>

      {/* Best Practices */}
      <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="text-lg font-semibold mb-4">Best Practices</h3>
        <ul className="space-y-2 text-sm">
          <li>• Always provide context (component, action) for better debugging</li>
          <li>• Use appropriate error types (network, validation, server, error)</li>
          <li>• Implement retry mechanisms for transient failures</li>
          <li>• Keep error messages user-friendly and actionable</li>
          <li>• Use silent errors for non-critical failures</li>
          <li>• Test error scenarios on both mobile and desktop</li>
        </ul>
      </div>
    </div>
  );
};

export default ErrorHandlingExample;
