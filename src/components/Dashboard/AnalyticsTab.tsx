import React from 'react';
import { TopChannelsWidget, BarChartWidget, TimeRangeSelector } from './';
import { parseApiTimestamp } from '../../utils/dateUtils';
import { TimeRange } from '../../types/dashboard';
import { useDeviceDetection } from '../../hooks/useDeviceDetection';

interface AnalyticsTabProps {
  // Data
  topChannelsData: any[];
  revenueByDaysData: any;
  
  // Timestamps
  topChannelsTimestamp: string | null;
  revenueByDaysTimestamp: string | null;
  
  // Time range
  selectedTimeRange: TimeRange;
  onTimeRangeChange: (timeRange: TimeRange) => void;
  
  // State
  isLoading: boolean;
}

export const AnalyticsTab: React.FC<AnalyticsTabProps> = ({
  topChannelsData,
  revenueByDaysData,
  topChannelsTimestamp,
  revenueByDaysTimestamp,
  selectedTimeRange,
  onTimeRangeChange,
  isLoading,
}) => {
  const deviceInfo = useDeviceDetection();

  return (
    <div className={`space-y-6 ${deviceInfo.isMobile ? 'px-2' : 'space-y-8'}`}>
      {/* Time Range Selector */}
      <div className="flex justify-end">
        <TimeRangeSelector
          selectedTimeRange={selectedTimeRange}
          onTimeRangeChange={onTimeRangeChange}
          isLoading={isLoading}
        />
      </div>

      {/* Top Performing Channels Widget */}
      <div>
        <TopChannelsWidget 
          data={topChannelsData} 
          isLoading={isLoading}
          timestamp={topChannelsTimestamp}
        />
      </div>

      {/* Revenue by Days Widget */}
      <div>
        <BarChartWidget
          title="Revenue Stacked by Channel"
          categories={revenueByDaysData?.categories || []}
          datasets={revenueByDaysData?.datasets || []}
          generatedTime={revenueByDaysData?.generatedTime}
          isLoading={isLoading}
          height={deviceInfo.isMobile ? "h-64" : "h-80"}
          formatValue={(value) => `₹${value.toLocaleString()}`}
          timestamp={revenueByDaysTimestamp}
        />
      </div>
    </div>
  );
};
