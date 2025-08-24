import { useState, useEffect, useCallback } from 'react';
import { uniwareApi } from '../services/uniwareApi';
import { DashboardData, UniwareDashboardResponse } from '../types/dashboard';
import { authStore } from '../core/state/stores/AuthStore';

export const useDashboard = () => {
  const [data, setData] = useState<DashboardData>({
    // Today's data
    completedToday: 0,
    revenue: 0,
    revenueChange: 0,
    ordersChange: 0,
    
    // Monthly data
    thisMonthRevenue: 0,
    thisMonthOrders: 0,
    thisMonthRevenueChange: 0,
    thisMonthOrdersChange: 0,
    
    // State
    isLoading: true,
    error: null,
    lastUpdated: null,
  });

  const fetchDashboardData = useCallback(async () => {
    try {
      setData(prev => ({ ...prev, isLoading: true, error: null }));
      
      // Check if Uniware access token is available
      const authState = authStore.getState();
      if (!authState.uniwareAccessToken) {
        setData(prev => ({
          ...prev,
          isLoading: false,
          error: 'Uniware access token not available. Please set your access token to view dashboard data.',
        }));
        return;
      }
      
      const response = await uniwareApi.getDashboardData() as UniwareDashboardResponse;
      
      // Calculate today's changes
      const revenueChange = response.today.revenue - response.yesterday.revenue;
      const ordersChange = response.today.noOfItems - response.yesterday.noOfItems;
      
      // Calculate monthly changes
      const thisMonthRevenueChange = response.thisMonth.revenue - response.lastMonth.revenue;
      const thisMonthOrdersChange = response.thisMonth.noOfItems - response.lastMonth.noOfItems;
      
      setData({
        // Today's data
        completedToday: response.today.noOfItems,
        revenue: response.today.revenue,
        revenueChange,
        ordersChange,
        
        // Monthly data
        thisMonthRevenue: response.thisMonth.revenue,
        thisMonthOrders: response.thisMonth.noOfItems,
        thisMonthRevenueChange,
        thisMonthOrdersChange,
        
        // State
        isLoading: false,
        error: null,
        lastUpdated: new Date(),
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      
      // Handle specific error cases
      let errorMessage = 'Failed to fetch dashboard data';
      if (error instanceof Error) {
        if (error.message.includes('401') || error.message.includes('Unauthorized')) {
          errorMessage = 'Authentication failed. Please login again.';
        } else if (error.message.includes('403') || error.message.includes('Forbidden')) {
          errorMessage = 'Access denied. Please check your permissions.';
        } else if (error.message.includes('404') || error.message.includes('Not Found')) {
          errorMessage = 'Dashboard data not available.';
        } else if (error.message.includes('NetworkError') || error.message.includes('Failed to fetch')) {
          errorMessage = 'Network error. Please check your connection and try again.';
        } else {
          errorMessage = error.message;
        }
      }
      
      setData(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
    
    // Refresh data every 5 minutes
    const interval = setInterval(fetchDashboardData, 5 * 60 * 1000);
    
    // Listen for manual refresh events
    const handleRefresh = () => {
      console.log('Dashboard refresh triggered');
      fetchDashboardData();
    };
    
    window.addEventListener('dashboard-refresh', handleRefresh);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('dashboard-refresh', handleRefresh);
    };
  }, [fetchDashboardData]);

  const refreshData = () => {
    fetchDashboardData();
  };

  return {
    ...data,
    refreshData,
  };
};
