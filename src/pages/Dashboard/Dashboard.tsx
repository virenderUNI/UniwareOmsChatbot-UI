import React, { useState } from 'react';
import { useDashboard } from '../../hooks/useDashboard';
import { 
  DashboardTabs,
  OverviewTab,
  AnalyticsTab,
  OperationsTab
} from '../../components/Dashboard';
import { useDeviceDetection } from '../../hooks/useDeviceDetection';
import { TimeRange, DashboardTab } from '../../types/dashboard';

const Dashboard: React.FC = () => {
  const deviceInfo = useDeviceDetection();
  const [selectedTimeRange, setSelectedTimeRange] = useState<TimeRange>('TODAY');
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  
  const {
    completedToday,
    revenue,
    revenueChange,
    ordersChange,
    thisMonthRevenue,
    thisMonthOrders,
    thisMonthRevenueChange,
    thisMonthOrdersChange,
    widgetData,
    topChannelsData,
    revenueByDaysData,
    overviewConnectorsData,
    dashboardDataTimestamp,
    widgetDataTimestamp,
    topChannelsTimestamp,
    revenueByDaysTimestamp,
    overviewConnectorsTimestamp,
    isLoading,
    error,
  } = useDashboard(selectedTimeRange);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <OverviewTab
            completedToday={completedToday}
            revenue={revenue}
            revenueChange={revenueChange}
            ordersChange={ordersChange}
            thisMonthRevenue={thisMonthRevenue}
            thisMonthOrders={thisMonthOrders}
            thisMonthRevenueChange={thisMonthRevenueChange}
            thisMonthOrdersChange={thisMonthOrdersChange}
            dashboardDataTimestamp={dashboardDataTimestamp}
            isLoading={isLoading}
          />
        );
      case 'analytics':
        return (
          <AnalyticsTab
            topChannelsData={topChannelsData}
            revenueByDaysData={revenueByDaysData}
            topChannelsTimestamp={topChannelsTimestamp}
            revenueByDaysTimestamp={revenueByDaysTimestamp}
            selectedTimeRange={selectedTimeRange}
            onTimeRangeChange={setSelectedTimeRange}
            isLoading={isLoading}
          />
        );
      case 'operations':
        return (
          <OperationsTab
            widgetData={widgetData}
            overviewConnectorsData={overviewConnectorsData}
            widgetDataTimestamp={widgetDataTimestamp}
            overviewConnectorsTimestamp={overviewConnectorsTimestamp}
            isLoading={isLoading}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="h-full w-full p-4 sm:p-6 overflow-y-auto">
      <div className={`${deviceInfo.isDesktop ? 'w-full' : 'max-w-4xl mx-auto'} pb-8`}>
        {/* Error Display */}
        {error && (
          <div className="mb-8">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800 text-sm">
                <strong>Error:</strong> {error}
              </p>
            </div>
          </div>
        )}

        {/* Dashboard Tabs */}
        <DashboardTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
          isLoading={isLoading}
        />

        {/* Tab Content */}
        {renderTabContent()}
      </div>
    </div>
  );
};

export default Dashboard;
