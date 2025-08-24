import React from 'react';
import { WidgetCardProps } from '../../types/dashboard';

export const WidgetCard: React.FC<WidgetCardProps> = ({
  title,
  value,
  icon,
  iconBgColor,
  iconColor,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 animate-pulse">
        <div className="flex items-center space-x-3">
          <div className={`w-8 h-8 rounded-lg ${iconBgColor} flex items-center justify-center`}>
            <div className="w-4 h-4 bg-slate-300 rounded"></div>
          </div>
          <div className="flex-1">
            <div className="h-3 bg-slate-300 rounded w-20 mb-2"></div>
            <div className="h-5 bg-slate-300 rounded w-12"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 hover:shadow-md hover:border-slate-200 transition-all duration-200 group">
      <div className="flex items-center space-x-3">
        <div className={`w-8 h-8 rounded-lg ${iconBgColor} flex items-center justify-center group-hover:scale-105 transition-transform duration-200`}>
          <span className={`text-sm ${iconColor}`}>{icon}</span>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-xs font-medium text-slate-500 mb-1 truncate">{title}</h3>
          <p className="text-lg font-bold text-slate-800">
            {value === '' ? '0' : value}
          </p>
        </div>
      </div>
    </div>
  );
};
