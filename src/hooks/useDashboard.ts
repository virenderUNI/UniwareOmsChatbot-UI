import { useState, useEffect, useCallback } from 'react';
import { uniwareApi } from '../services/uniwareApi';
import { DashboardData, UniwareDashboardResponse, WidgetResponse, WidgetDatasetItem, TopChannelsWidgetResponse, RevenueByDaysWidgetResponse, OverviewConnectorsWidgetResponse, TimeRange } from '../types/dashboard';
import { authStore } from '../core/state/stores/AuthStore';

export const useDashboard = (timeRange: TimeRange = 'TODAY') => {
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
    
    // Widget data
    widgetData: [],
    topChannelsData: [],
    revenueByDaysData: null,
    overviewConnectorsData: null,
    
    // API timestamps
    dashboardDataTimestamp: null,
    widgetDataTimestamp: null,
    topChannelsTimestamp: null,
    revenueByDaysTimestamp: null,
    overviewConnectorsTimestamp: null,
    
    // Time range selection
    selectedTimeRange: timeRange,
    
    // State
    isLoading: true,
    error: null,
    lastUpdated: null,
  });

  // Refetch data when time range changes
  useEffect(() => {
    fetchDashboardData();
  }, [timeRange]);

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
      
      const [response, widgetResponse, channelsResponse, revenueByDaysResponse, connectorsResponse] = await Promise.allSettled([
        uniwareApi.getDashboardData(timeRange) as Promise<UniwareDashboardResponse>,
        uniwareApi.getOverviewOrdersWidget() as Promise<WidgetResponse>,
        uniwareApi.getTopChannelsWidget(timeRange) as Promise<TopChannelsWidgetResponse>,
        uniwareApi.getRevenueByDaysWidget(timeRange) as Promise<RevenueByDaysWidgetResponse>,
        uniwareApi.getOverviewConnectorsWidget() as Promise<OverviewConnectorsWidgetResponse>
      ]);
      
      // Handle dashboard data
      if (response.status === 'rejected') {
        throw response.reason;
      }
      
      // Handle widget data - don't fail if widget fails
      let widgetData: WidgetDatasetItem[] = [];
      let widgetDataTimestamp: string | null = null;
      if (widgetResponse.status === 'fulfilled') {
        widgetData = widgetResponse.value.dataset;
        widgetDataTimestamp = widgetResponse.value.generatedTime;
      } else {
        console.warn('Widget data fetch failed:', widgetResponse.reason);
      }
      
      // Handle channels data - don't fail if channels fails
      let topChannelsData: any[] = [];
      let topChannelsTimestamp: string | null = null;
      if (channelsResponse.status === 'fulfilled') {
        topChannelsData = channelsResponse.value.rows;
        topChannelsTimestamp = channelsResponse.value.generatedTime;
      } else {
        console.warn('Channels data fetch failed:', channelsResponse.reason);
      }
      
      // Handle revenue by days data - don't fail if it fails
      let revenueByDaysData: RevenueByDaysWidgetResponse | null = null;
      let revenueByDaysTimestamp: string | null = null;
      if (revenueByDaysResponse.status === 'fulfilled') {
        revenueByDaysData = revenueByDaysResponse.value;
        revenueByDaysTimestamp = revenueByDaysResponse.value.generatedTime;
      } else {
        console.warn('Revenue by days data fetch failed:', revenueByDaysResponse.reason);
      }
      
      // Handle connectors data - don't fail if it fails
      let overviewConnectorsData: OverviewConnectorsWidgetResponse | null = null;
      let overviewConnectorsTimestamp: string | null = null;
      if (connectorsResponse.status === 'fulfilled') {
        overviewConnectorsData = connectorsResponse.value;
        overviewConnectorsTimestamp = connectorsResponse.value.generatedTime;
      } else {
        console.warn('Connectors data fetch failed:', connectorsResponse.reason);
      }
      
      const dashboardData = response.value;
      const dashboardDataTimestamp = dashboardData.createdAt || new Date().toISOString();
      
      // Calculate today's changes
      const revenueChange = dashboardData.today.revenue - dashboardData.yesterday.revenue;
      const ordersChange = dashboardData.today.noOfItems - dashboardData.yesterday.noOfItems;
      
      // Calculate monthly changes
      const thisMonthRevenueChange = dashboardData.thisMonth.revenue - dashboardData.lastMonth.revenue;
      const thisMonthOrdersChange = dashboardData.thisMonth.noOfItems - dashboardData.lastMonth.noOfItems;
      
      setData({
        // Today's data
        completedToday: dashboardData.today.noOfItems,
        revenue: dashboardData.today.revenue,
        revenueChange,
        ordersChange,
        
        // Monthly data
        thisMonthRevenue: dashboardData.thisMonth.revenue,
        thisMonthOrders: dashboardData.thisMonth.noOfItems,
        thisMonthRevenueChange,
        thisMonthOrdersChange,
        
        // Widget data
        widgetData,
        topChannelsData,
        revenueByDaysData,
        overviewConnectorsData,
        
        // API timestamps
        dashboardDataTimestamp,
        widgetDataTimestamp,
        topChannelsTimestamp,
        revenueByDaysTimestamp,
        overviewConnectorsTimestamp,
        
        // Time range selection
        selectedTimeRange: timeRange,
        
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
  }, [timeRange]);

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
