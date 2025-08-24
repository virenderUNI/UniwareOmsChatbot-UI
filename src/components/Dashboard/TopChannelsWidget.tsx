import React from 'react';
import { ChannelPerformanceRow } from '../../types/dashboard';
import { formatCurrency } from '../../utils/dashboardUtils';
import { useDeviceDetection } from '../../hooks/useDeviceDetection';

interface TopChannelsWidgetProps {
  data: ChannelPerformanceRow[];
  isLoading?: boolean;
  timestamp?: string | null;
}

export const TopChannelsWidget: React.FC<TopChannelsWidgetProps> = ({
  data,
  isLoading = false,
  timestamp = null,
}) => {
  const deviceInfo = useDeviceDetection();

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 animate-pulse">
        <div className="h-4 bg-slate-300 rounded w-48 mb-3"></div>
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="h-3 bg-slate-300 rounded w-32"></div>
              <div className="h-3 bg-slate-300 rounded w-16"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4">
        <h3 className="text-base font-semibold text-slate-800 mb-3">Top Performing Channels</h3>
        <p className="text-slate-500 text-sm">No channel revenue data available for the last 7 days</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-semibold text-slate-800">Top Performing Channels</h3>
        <span className="text-xs text-slate-500 bg-slate-50 px-2 py-1 rounded-full">
          {timestamp ? 'Last updated: ' + (timestamp.includes('Generated at') ? timestamp : new Date(parseInt(timestamp)).toLocaleTimeString()) : 'Live'}
        </span>
      </div>
      
      <div className="space-y-2">
        {data.map((channel, index) => (
          <div key={channel.channelName} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 transition-colors group">
            <div className="flex items-center space-x-2">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-semibold ${
                index === 0 ? 'bg-yellow-500' : 
                index === 1 ? 'bg-slate-400' : 
                'bg-orange-500'
              }`}>
                {index + 1}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-slate-800 text-sm truncate">
                  {channel.channelName.replace(/_/g, ' ')}
                </p>
                <p className="text-xs text-slate-500">
                  {channel.percentage.toFixed(1)}%
                </p>
              </div>
            </div>
            <div className="text-right ml-2">
              <p className="font-semibold text-slate-800 text-sm">
                {formatCurrency(channel.revenue)}
              </p>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-3 pt-3 border-t border-slate-100">
        <div className="flex justify-between text-xs text-slate-500">
          <span>Total Revenue</span>
          <span className="font-medium text-slate-700">
            {formatCurrency(data.reduce((sum, channel) => sum + channel.revenue, 0))}
          </span>
        </div>
      </div>
    </div>
  );
};
