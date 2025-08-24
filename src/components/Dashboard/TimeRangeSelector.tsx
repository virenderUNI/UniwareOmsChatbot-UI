import React from 'react';
import { TimeRange } from '../../types/dashboard';

interface TimeRangeSelectorProps {
  selectedTimeRange: TimeRange;
  onTimeRangeChange: (timeRange: TimeRange) => void;
  isLoading?: boolean;
}

export const TimeRangeSelector: React.FC<TimeRangeSelectorProps> = ({
  selectedTimeRange,
  onTimeRangeChange,
  isLoading = false,
}) => {
  const timeRangeOptions: { value: TimeRange; label: string }[] = [
    { value: 'TODAY', label: 'Today' },
    { value: 'LAST_7_DAYS', label: 'Last 7 Days' },
    { value: 'LAST_30_DAYS', label: 'Last 30 Days' },
  ];

  return (
    <div className="flex items-center space-x-2">
      <div className="flex bg-slate-100 rounded-lg p-0.5">
        {timeRangeOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => onTimeRangeChange(option.value)}
            disabled={isLoading}
            className={`px-2 py-1 text-xs font-medium rounded-md transition-all duration-200 ${
              selectedTimeRange === option.value
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            } ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
};
