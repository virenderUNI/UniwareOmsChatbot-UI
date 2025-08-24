import React from 'react';
import { MetricWithDeltaWidget } from './MetricWithDeltaWidget';
import { formatCurrencyChange } from '../../utils/dashboardUtils';
import { parseApiTimestamp } from '../../utils/dateUtils';
import { useDeviceDetection } from '../../hooks/useDeviceDetection';

interface OverviewTabProps {
  // Today's data
  completedToday: number;
  revenue: number;
  revenueChange: number;
  ordersChange: number;
  
  // Monthly data
  thisMonthRevenue: number;
  thisMonthOrders: number;
  thisMonthRevenueChange: number;
  thisMonthOrdersChange: number;
  
  // Timestamps
  dashboardDataTimestamp: string | null;
  
  // State
  isLoading: boolean;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  completedToday,
  revenue,
  revenueChange,
  ordersChange,
  thisMonthRevenue,
  thisMonthOrders,
  thisMonthRevenueChange,
  thisMonthOrdersChange,
  dashboardDataTimestamp,
  isLoading,
}) => {
  const deviceInfo = useDeviceDetection();

  return (
    <div className={`space-y-4 ${deviceInfo.isMobile ? 'px-2' : 'space-y-6'}`}>
      {/* Today's Metrics */}
      <div>
        <div className={`flex items-center justify-between ${deviceInfo.isMobile ? 'mb-2' : 'mb-3'}`}>
          <h2 className={`font-semibold text-slate-800 ${deviceInfo.isMobile ? 'text-base' : 'text-lg'}`}>
            Today's Metrics
          </h2>
          <span className="text-xs text-slate-500 bg-slate-50 px-2 py-1 rounded-full">
            {dashboardDataTimestamp && 'Last updated: ' + parseApiTimestamp(dashboardDataTimestamp)}
          </span>
        </div>
        <div className={`grid gap-3 ${deviceInfo.isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 gap-4'}`}>
          <MetricWithDeltaWidget
            title="Today's Revenue"
            value={revenue}
            change={`${formatCurrencyChange(revenueChange)} from yesterday`}
            icon="💰"
            iconBgColor="bg-green-100"
            iconColor="text-green-600"
            isLoading={isLoading}
            size={deviceInfo.isMobile ? "sm" : "md"}
          />

          <MetricWithDeltaWidget
            title="Today's Orders"
            value={completedToday}
            change={`${ordersChange >= 0 ? '+' : ''}${ordersChange} from yesterday`}
            icon="📦"
            iconBgColor="bg-blue-100"
            iconColor="text-blue-600"
            isLoading={isLoading}
            size={deviceInfo.isMobile ? "sm" : "md"}
          />
        </div>
      </div>

      {/* This Month vs Last Month */}
      <div>
        <h2 className={`font-semibold text-slate-800 ${deviceInfo.isMobile ? 'text-base mb-2' : 'text-lg mb-3'}`}>
          This Month vs Last Month
        </h2>
        <div className={`grid gap-3 ${deviceInfo.isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 gap-4'}`}>
          <MetricWithDeltaWidget
            title="This Month Revenue"
            value={thisMonthRevenue}
            change={`${formatCurrencyChange(thisMonthRevenueChange)} from last month`}
            icon="📈"
            iconBgColor="bg-purple-100"
            iconColor="text-purple-600"
            isLoading={isLoading}
            size={deviceInfo.isMobile ? "sm" : "md"}
          />

          <MetricWithDeltaWidget
            title="This Month Orders"
            value={thisMonthOrders}
            change={`${thisMonthOrdersChange >= 0 ? '+' : ''}${thisMonthOrdersChange} from last month`}
            icon="📊"
            iconBgColor="bg-orange-100"
            iconColor="text-orange-600"
            isLoading={isLoading}
            size={deviceInfo.isMobile ? "sm" : "md"}
          />
        </div>
      </div>
    </div>
  );
};
