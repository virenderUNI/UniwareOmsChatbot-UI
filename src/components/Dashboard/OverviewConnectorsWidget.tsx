import React from 'react';
import { OverviewConnectorsWidgetResponse, ConnectorDataset } from '../../types/dashboard';
import { useDeviceDetection } from '../../hooks/useDeviceDetection';

interface OverviewConnectorsWidgetProps {
  data: OverviewConnectorsWidgetResponse | null;
  isLoading?: boolean;
}

export const OverviewConnectorsWidget: React.FC<OverviewConnectorsWidgetProps> = ({
  data,
  isLoading = false,
}) => {
  const deviceInfo = useDeviceDetection();

  // Function to generate icon text from channel name
  const getIconText = (channelName: string) => {
    return channelName
      .split('_')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 animate-pulse">
        <div className="h-4 bg-slate-300 rounded w-48 mb-3"></div>
        <div className="space-y-2">
          {[1, 2].map((i) => (
            <div key={i}>
              <div className="h-3 bg-slate-300 rounded w-32 mb-2"></div>
              <div className="flex flex-wrap gap-1">
                {[1, 2, 3, 4].map((j) => (
                  <div key={j} className="h-6 bg-slate-300 rounded-full w-16"></div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!data || !data.dataset || data.dataset.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4">
        <p className="text-slate-500 text-sm">No connector data available</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 hover:shadow-md transition-shadow duration-200">
      
      <div className="space-y-3">
        {data.dataset.map((section: ConnectorDataset, sectionIndex: number) => (
          <div key={sectionIndex}>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-medium text-slate-700">
                {section.title}
              </h4>
              <span className="text-xs text-slate-500 bg-slate-50 px-2 py-1 rounded-full">
                {section.dataset.length} {section.title.includes('BROKEN') ? 'channels' : 'pending'}
              </span>
            </div>
            
            <div className="flex flex-wrap gap-1">
              {section.dataset.map((connector, connectorIndex) => (
                <div 
                  key={connectorIndex} 
                  className="inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium hover:scale-105 transition-transform cursor-pointer"
                  style={{ 
                    backgroundColor: connector.colorCode ? `${connector.colorCode}20` : '#f3f4f6',
                    color: connector.colorCode || '#6b7280',
                    border: connector.colorCode ? `1px solid ${connector.colorCode}40` : '1px solid #e5e7eb'
                  }}
                  title={`${connector.channel}${connector.sourceCode ? ` (${connector.sourceCode})` : ''}`}
                >
                  <span className="w-3 h-3 rounded-full flex items-center justify-center text-white text-xs font-bold"
                        style={{ backgroundColor: connector.colorCode || '#9ca3af' }}>
                    {getIconText(connector.channel)}
                  </span>
                  <span className="truncate max-w-20">
                    {connector.channel.replace(/_/g, ' ')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
