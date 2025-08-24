import React from 'react';
import { SingleMetricWidget, OverviewConnectorsWidget } from './';
import { parseApiTimestamp } from '../../utils/dateUtils';
import { WidgetDatasetItem } from '../../types/dashboard';
import { useDeviceDetection } from '../../hooks/useDeviceDetection';

interface OperationsTabProps {
  // Data
  widgetData: WidgetDatasetItem[];
  overviewConnectorsData: any;
  
  // Timestamps
  widgetDataTimestamp: string | null;
  overviewConnectorsTimestamp: string | null;
  
  // State
  isLoading: boolean;
}

export const OperationsTab: React.FC<OperationsTabProps> = ({
  widgetData,
  overviewConnectorsData,
  widgetDataTimestamp,
  overviewConnectorsTimestamp,
  isLoading,
}) => {
  const deviceInfo = useDeviceDetection();

  return (
    <div className={`space-y-6 ${deviceInfo.isMobile ? 'px-2' : 'space-y-8'}`}>
      {/* Order Overview Widget */}
      <div>
        <div className={`flex items-center justify-between ${deviceInfo.isMobile ? 'mb-2' : 'mb-3'}`}>
          <h2 className={`font-semibold text-slate-800 ${deviceInfo.isMobile ? 'text-lg' : 'text-xl'}`}>
            Order Overview
          </h2>
          <span className="text-xs text-slate-500 bg-slate-50 px-2 py-1 rounded-full">
            {widgetDataTimestamp && 'Last updated: ' + parseApiTimestamp(widgetDataTimestamp)}
          </span>
        </div>
        <div className={`grid gap-3 ${deviceInfo.isMobile ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6'}`}>
          {widgetData.map((item: WidgetDatasetItem, index: number) => {
            // Determine icon and colors based on title
            let icon = '📊';
            let iconBgColor = 'bg-blue-100';
            let iconColor = 'text-blue-600';
            
            if (item.title.includes('FAILED')) {
              icon = '❌';
              iconBgColor = 'bg-red-100';
              iconColor = 'text-red-600';
            } else if (item.title.includes('PENDING')) {
              icon = '⏳';
              iconBgColor = 'bg-yellow-100';
              iconColor = 'text-yellow-600';
            } else if (item.title.includes('SLA')) {
              icon = '⚠️';
              iconBgColor = 'bg-orange-100';
              iconColor = 'text-orange-600';
            } else if (item.title.includes('UNVERIFIED')) {
              icon = '🔍';
              iconBgColor = 'bg-purple-100';
              iconColor = 'text-purple-600';
            } else if (item.title.includes('SHIPMENT')) {
              icon = '🚚';
              iconBgColor = 'bg-indigo-100';
              iconColor = 'text-indigo-600';
            } else if (item.title.includes('NOTIFICATION')) {
              icon = '🔔';
              iconBgColor = 'bg-pink-100';
              iconColor = 'text-pink-600';
            } else if (item.title.includes('CHANNEL')) {
              icon = '🌐';
              iconBgColor = 'bg-teal-100';
              iconColor = 'text-teal-600';
            }

            // Get the value from the appropriate property
            const value = item.failedOrderCount || 
                         item.unverifiedOrderCount || 
                         item.pendingOrderCount || 
                         item.SlaBreachCount || 
                         item.nearSlaBreachCount || 
                         item.shipmentErrorCount || 
                         item.failedNotificationCount || 
                         item.channelPendencyCount || 
                         '0';

                          return (
                <SingleMetricWidget
                  key={index}
                  title={item.title}
                  value={value}
                  icon={icon}
                  iconBgColor={iconBgColor}
                  iconColor={iconColor}
                  isLoading={isLoading}
                  size={deviceInfo.isMobile ? "sm" : "md"}
                />
              );
          })}
        </div>
      </div>

      {/* Overview Connectors Widget */}
      <div>
        <div className={`flex items-center justify-between ${deviceInfo.isMobile ? 'mb-2' : 'mb-3'}`}>
          <h2 className={`font-semibold text-slate-800 ${deviceInfo.isMobile ? 'text-lg' : 'text-xl'}`}>
            Overview Connectors
          </h2>
          <span className="text-xs text-slate-500 bg-slate-50 px-2 py-1 rounded-full">
            {overviewConnectorsTimestamp && 'Last updated: ' + parseApiTimestamp(overviewConnectorsTimestamp)}
          </span>
        </div>
        <OverviewConnectorsWidget 
          data={overviewConnectorsData} 
          isLoading={isLoading} 
        />
      </div>
    </div>
  );
};
