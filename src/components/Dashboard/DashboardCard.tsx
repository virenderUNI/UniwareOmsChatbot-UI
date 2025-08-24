import React from 'react';
import { DashboardCardProps } from '../../types/dashboard';
import { formatCurrency, formatNumber, getChangeColor } from '../../utils/dashboardUtils';

const DashboardCard: React.FC<DashboardCardProps> = ({
  title,
  value,
  change,
  icon,
  iconBgColor,
  iconColor,
  isLoading = false,
}) => {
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
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 animate-pulse">
        <div className="flex items-center justify-between mb-4">
          <div className="h-5 bg-slate-200 rounded w-24"></div>
          <div className="w-8 h-8 bg-slate-200 rounded-lg"></div>
        </div>
        <div className="h-8 bg-slate-200 rounded w-20 mb-2"></div>
        <div className="h-4 bg-slate-200 rounded w-32"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 hover:shadow-xl transition-shadow duration-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
        <div className={`w-8 h-8 ${iconBgColor} rounded-lg flex items-center justify-center`}>
          <span className={`${iconColor} text-sm font-medium`}>{icon}</span>
        </div>
      </div>
      <p className="text-3xl font-bold text-slate-800 mb-2">{formatValue(value)}</p>
      <p className="text-sm text-slate-500">{formatChange(change)}</p>
    </div>
  );
};

export default DashboardCard;
