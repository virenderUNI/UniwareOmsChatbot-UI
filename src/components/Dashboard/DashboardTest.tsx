import React, { useState } from 'react';
import { uniwareApi } from '../../services/uniwareApi';

const DashboardTest: React.FC = () => {
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const testApi = async () => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await uniwareApi.getDashboardData();
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 bg-white rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">Dashboard API Test</h3>
      
      <button
        onClick={testApi}
        disabled={isLoading}
        className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-2 rounded mb-4"
      >
        {isLoading ? 'Testing...' : 'Test API'}
      </button>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded p-3 mb-4">
          <p className="text-red-800 text-sm">
            <strong>Error:</strong> {error}
          </p>
        </div>
      )}

      {result && (
        <div className="bg-green-50 border border-green-200 rounded p-3">
          <p className="text-green-800 text-sm mb-2">
            <strong>Success!</strong> API Response:
          </p>
          <pre className="text-xs bg-white p-2 rounded border overflow-auto max-h-64">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};

export default DashboardTest;
