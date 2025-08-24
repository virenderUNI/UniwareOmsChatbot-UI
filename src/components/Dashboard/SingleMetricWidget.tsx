import React from 'react';
import { useDeviceDetection } from '../../hooks/useDeviceDetection';

interface SingleMetricWidgetProps {
  title: string;
  value: string | number;
  icon: string;
  iconBgColor: string;
  iconColor: string;
  isLoading?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const SingleMetricWidget: React.FC<SingleMetricWidgetProps> = ({
  title,
  value,
  icon,
  iconBgColor,
  iconColor,
  isLoading = false,
  size = 'md',
}) => {
  const deviceInfo = useDeviceDetection();

  const sizeClasses = {
    sm: {
      container: 'p-3',
      icon: 'w-6 h-6',
      iconText: 'text-xs',
      title: 'text-xs',
      value: 'text-sm',
    },
    md: {
      container: 'p-4',
      icon: 'w-8 h-8',
      iconText: 'text-sm',
      title: 'text-xs',
      value: 'text-lg',
    },
    lg: {
      container: 'p-6',
      icon: 'w-10 h-10',
      iconText: 'text-lg',
      title: 'text-sm',
      value: 'text-2xl',
    },
  };

  const classes = sizeClasses[size];

  if (isLoading) {
    return (
      <div className={`bg-white rounded-xl shadow-sm border border-slate-100 ${classes.container} animate-pulse`}>
        {/* Vertical layout for both mobile and desktop */}
        <div className="text-center">
          <div className={`${classes.icon} rounded-lg ${iconBgColor} flex items-center justify-center mx-auto mb-2`}>
            <div className="w-4 h-4 bg-slate-300 rounded"></div>
          </div>
          <div className="h-3 bg-slate-300 rounded w-20 mb-2 mx-auto"></div>
          <div className="h-5 bg-slate-300 rounded w-12 mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-xl shadow-sm border border-slate-100 ${classes.container} hover:shadow-md hover:border-slate-200 transition-all duration-200 group`}>
      {/* Vertical layout for both mobile and desktop */}
      <div className="text-center">
        <div className={`${classes.icon} rounded-lg ${iconBgColor} flex items-center justify-center mx-auto mb-3 group-hover:scale-105 transition-transform duration-200`}>
          <span className={`${classes.iconText} ${iconColor}`}>{icon}</span>
        </div>
        <h3 className={`${classes.title} font-medium text-slate-500 mb-2 leading-tight`}>
          {title}
        </h3>
        <p className={`${classes.value} font-bold text-slate-800`}>
          {value === '' ? '0' : value}
        </p>
      </div>
    </div>
  );
};
