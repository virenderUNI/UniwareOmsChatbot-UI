import React, { useState } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';
import { useDeviceDetection } from '../../hooks/useDeviceDetection';

interface ChartDataset {
  name: string;
  colorCode: string;
  values: number[];
}

interface BarChartWidgetProps {
  title: string;
  categories: string[];
  datasets: ChartDataset[];
  yTitle?: string;
  generatedTime?: string;
  isLoading?: boolean;
  height?: string;
  formatValue?: (value: number) => string;
  timestamp?: string | null;
}

export const BarChartWidget: React.FC<BarChartWidgetProps> = ({
  title,
  categories,
  datasets,
  yTitle = "Value",
  generatedTime,
  isLoading = false,
  height = "h-80",
  formatValue = (value) => value.toString(),
  timestamp = null,
}) => {
  const deviceInfo = useDeviceDetection();
  const [highlightedChannel, setHighlightedChannel] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 animate-pulse">
        <div className="h-4 bg-slate-300 rounded w-48 mb-4"></div>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="h-4 bg-slate-300 rounded w-16"></div>
              <div className="h-4 bg-slate-300 rounded w-24"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!categories || !datasets || categories.length === 0 || datasets.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
        <p className="text-slate-500 text-sm">No data available</p>
      </div>
    );
  }

  // Transform data for Recharts
  const chartData = categories.map((category, index) => {
    const dataPoint: any = { category };
    
    // Add each dataset's values
    datasets.forEach(dataset => {
      dataPoint[dataset.name] = dataset.values[index];
    });
    
    return dataPoint;
  });

  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-slate-800">{title}</h3>
        <span className="text-xs text-slate-500 bg-slate-50 px-2 py-1 rounded-full">
          {timestamp ? 'Last updated: ' + (timestamp.includes('Generated at') ? timestamp : new Date(parseInt(timestamp)).toLocaleTimeString()) : 'Live'}
        </span>
      </div>
      
      {/* Recharts Stacked Bar Chart */}
      <div className={`${height} bg-gradient-to-br from-slate-50 to-white rounded-lg p-4 border border-slate-200 shadow-sm`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{
              top: deviceInfo.isMobile ? 15 : 20,
              right: deviceInfo.isMobile ? 20 : 30,
              left: deviceInfo.isMobile ? 15 : 20,
              bottom: deviceInfo.isMobile ? 15 : 20,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.5} />
            
            {/* X-Axis */}
            <XAxis 
              dataKey="category"
              type="category"
              tick={{ 
                fontSize: deviceInfo.isMobile ? 10 : 11, 
                fill: '#475569', 
                fontWeight: 500 
              }}
              axisLine={{ stroke: '#cbd5e1', strokeWidth: 1 }}
              tickLine={{ stroke: '#cbd5e1' }}
            />
            
            {/* Y-Axis */}
            <YAxis 
              type="number"
              tick={{ 
                fontSize: deviceInfo.isMobile ? 10 : 11, 
                fill: '#475569', 
                fontWeight: 500 
              }}
              axisLine={{ stroke: '#cbd5e1', strokeWidth: 1 }}
              tickLine={{ stroke: '#cbd5e1' }}
              tickFormatter={(value) => formatValue(value)}
            />
            
            {/* Tooltip */}
            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  const totalValue = payload.reduce((sum, entry) => sum + (entry.value || 0), 0);
                  
                  return (
                    <div className={`bg-slate-800 text-white ${deviceInfo.isMobile ? 'p-2' : 'p-3'} rounded-lg shadow-lg border-0`}>
                      <p className={`font-medium ${deviceInfo.isMobile ? 'text-xs' : 'text-sm'} mb-2`}>{label}</p>
                      <p className={`font-semibold ${deviceInfo.isMobile ? 'text-xs' : 'text-sm'} mb-3`}>
                        Total: {formatValue(totalValue)}
                      </p>
                      {payload.map((entry, index) => {
                        if (entry.value && entry.value > 0) {
                          const isHighlighted = highlightedChannel === entry.dataKey;
                          return (
                            <div 
                              key={index} 
                              className={`flex items-center space-x-2 mb-1 ${
                                isHighlighted ? 'font-semibold' : ''
                              }`}
                            >
                              <div 
                                className={`w-3 h-3 rounded ${
                                  isHighlighted ? 'ring-2 ring-white' : ''
                                }`}
                                style={{ backgroundColor: entry.color }}
                              ></div>
                              <span className="text-xs">
                                {deviceInfo.isMobile 
                                  ? `${entry.name?.replace(/_/g, ' ').substring(0, 8)}: ${formatValue(entry.value)}`
                                  : `${entry.name?.replace(/_/g, ' ')}: ${formatValue(entry.value)}`
                                }
                              </span>
                            </div>
                          );
                        }
                        return null;
                      })}
                    </div>
                  );
                }
                return null;
              }}
            />
            
            {/* Legend */}
            <Legend 
              wrapperStyle={{ 
                paddingTop: deviceInfo.isMobile ? '10px' : '15px',
                fontSize: deviceInfo.isMobile ? '10px' : '12px'
              }}
              formatter={(value) => (
                <span 
                  className="text-xs font-medium cursor-pointer transition-all text-slate-600 hover:text-slate-800"
                >
                  {deviceInfo.isMobile ? value.replace(/_/g, ' ').substring(0, 8) : value.replace(/_/g, ' ')}
                </span>
              )}
              onClick={(entry) => {
                const channelName = entry.dataKey as string;
                setHighlightedChannel(prev => 
                  prev === channelName ? null : channelName
                );
              }}
            />
            
            {/* Bars */}
            {datasets.map((dataset, index) => (
              <Bar
                key={dataset.name}
                dataKey={dataset.name}
                stackId="1"
                fill={dataset.colorCode}
                fillOpacity={highlightedChannel === null || highlightedChannel === dataset.name ? 0.9 : 0.4}
                stroke={dataset.colorCode}
                strokeWidth={highlightedChannel === null || highlightedChannel === dataset.name ? 1 : 0}
                radius={[0, 0, 2, 2]}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
