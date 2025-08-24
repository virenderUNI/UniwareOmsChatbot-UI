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
import { RevenueByDaysWidgetResponse } from '../../types/dashboard';
import { formatCurrency } from '../../utils/dashboardUtils';
import { useDeviceDetection } from '../../hooks/useDeviceDetection';

interface RevenueByDaysWidgetProps {
  data: RevenueByDaysWidgetResponse | null;
  isLoading?: boolean;
}

export const RevenueByDaysWidget: React.FC<RevenueByDaysWidgetProps> = ({
  data,
  isLoading = false,
}) => {
  const deviceInfo = useDeviceDetection();
  // State to track which channel is highlighted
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

  if (!data || !data.categories || !data.datasets) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Revenue by Days</h3>
        <p className="text-slate-500 text-sm">No revenue data available</p>
      </div>
    );
  }

  // Transform data for Recharts
  const chartData = data.categories.map((date, dayIndex) => {
    const dataPoint: any = { date };
    
    // Add each channel's revenue
    data.datasets.forEach(dataset => {
      dataPoint[dataset.name] = dataset.values[dayIndex];
    });
    
    return dataPoint;
  });

  // Debug logging
  console.log('RevenueByDaysWidget - Original data:', data);
  console.log('RevenueByDaysWidget - Transformed chartData:', chartData);
  console.log('RevenueByDaysWidget - Datasets:', data.datasets);
  console.log('RevenueByDaysWidget - Categories:', data.categories);
  console.log('RevenueByDaysWidget - Sample data point:', chartData[0]);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-slate-800">{data.name}</h3>
        <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">
          {data.generatedTime}
        </span>
      </div>
      
      {/* Recharts Stacked Bar Chart */}
      <div className={`${deviceInfo.isMobile ? 'h-96' : 'h-80'} bg-gradient-to-br from-slate-50 to-white rounded-lg p-4 border border-slate-200 shadow-sm`}>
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
              dataKey="date"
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
              tickFormatter={(value) => formatCurrency(value)}
            />
            
            {/* Tooltip */}
            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  const totalRevenue = payload.reduce((sum, entry) => sum + (entry.value || 0), 0);
                  
                  return (
                    <div className={`bg-slate-800 text-white ${deviceInfo.isMobile ? 'p-2' : 'p-3'} rounded-lg shadow-lg border-0`}>
                      <p className={`font-medium ${deviceInfo.isMobile ? 'text-xs' : 'text-sm'} mb-2`}>{label}</p>
                      <p className={`font-semibold ${deviceInfo.isMobile ? 'text-xs' : 'text-sm'} mb-3`}>
                        Total: {formatCurrency(totalRevenue)}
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
                                  ? `${entry.name?.replace(/_/g, ' ').substring(0, 8)}: ${formatCurrency(entry.value)}`
                                  : `${entry.name?.replace(/_/g, ' ')}: ${formatCurrency(entry.value)}`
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
            {data.datasets.map((dataset, index) => (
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
