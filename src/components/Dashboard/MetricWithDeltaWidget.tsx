import React from 'react';
import { formatCurrency, formatNumber, getChangeColor } from '../../utils/dashboardUtils';

interface MetricWithDeltaWidgetProps {
  title: string;
  value: string | number;
  change: string;
  icon: string;
  iconBgColor: string;
  iconColor: string;
  isLoading?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const MetricWithDeltaWidget: React.FC<MetricWithDeltaWidgetProps> = ({
  title,
  value,
  change,
  icon,
  iconBgColor,
  iconColor,
  isLoading = false,
  size = 'lg',
}) => {
  const sizeClasses = {
    sm: {
      container: 'p-4',
      icon: 'w-8 h-8',
      iconText: 'text-sm',
      title: 'text-sm',
      value: 'text-xl',
      change: 'text-xs',
    },
    md: {
      container: 'p-5',
      icon: 'w-10 h-10',
      iconText: 'text-lg',
      title: 'text-base',
      value: 'text-2xl',
      change: 'text-sm',
    },
    lg: {
      container: 'p-6',
      icon: 'w-12 h-12',
      iconText: 'text-xl',
      title: 'text-lg',
      value: 'text-3xl',
      change: 'text-sm',
    },
  };

  const classes = sizeClasses[size];

  const formatValue = (val: string | number) => {
    if (typeof val === 'number') {
      // Check if this is a revenue value (contains currency formatting)
      if (val >= 1000) {
        return formatCurrency(val);
      } else {
        return formatNumber(val);
      }
    }
    return val;
  };

  const formatChange = (changeStr: string) => {
    // Extract numeric change from the string for color determination
    const changeMatch = changeStr.match(/[+-]?\d+/);
    const change = changeMatch ? parseInt(changeMatch[0]) : 0;
    const colorClass = getChangeColor(change);
    return <span className={colorClass}>{changeStr}</span>;
  };

  if (isLoading) {
    return (
      <div className={`bg-white rounded-2xl ${classes.container} shadow-lg border border-slate-200 animate-pulse`}>
        <div className="flex items-center justify-between mb-4">
          <div className="h-5 bg-slate-200 rounded w-24"></div>
          <div className={`${classes.icon} bg-slate-200 rounded-lg`}></div>
        </div>
        <div className="h-8 bg-slate-200 rounded w-20 mb-2"></div>
        <div className="h-4 bg-slate-200 rounded w-32"></div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-2xl ${classes.container} shadow-lg border border-slate-200 hover:shadow-xl transition-shadow duration-200`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className={`${classes.title} font-semibold text-slate-800`}>{title}</h3>
        <div className={`${classes.icon} ${iconBgColor} rounded-lg flex items-center justify-center`}>
          <span className={`${iconColor} ${classes.iconText} font-medium`}>{icon}</span>
        </div>
      </div>
      <p className={`${classes.value} font-bold text-slate-800 mb-2`}>{formatValue(value)}</p>
      <p className={`${classes.change} text-slate-500`}>{formatChange(change)}</p>
    </div>
  );
};
