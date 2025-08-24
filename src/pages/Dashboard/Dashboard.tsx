import React from 'react';
import { useDashboard } from '../../hooks/useDashboard';
import { DashboardCard } from '../../components/Dashboard';
import { formatCurrencyChange } from '../../utils/dashboardUtils';
import { useDeviceDetection } from '../../hooks/useDeviceDetection';

const Dashboard: React.FC = () => {
  const deviceInfo = useDeviceDetection();
  const {
    completedToday,
    revenue,
    revenueChange,
    ordersChange,
    thisMonthRevenue,
    thisMonthOrders,
    thisMonthRevenueChange,
    thisMonthOrdersChange,
    isLoading,
    error,
  } = useDashboard();

  return (
    <div className="h-full w-full p-4 sm:p-6 overflow-y-auto">
      <div className={`${deviceInfo.isDesktop ? 'w-full' : 'max-w-4xl mx-auto'}`}>
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-4">
            Dashboard
          </h1>
          
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <p className="text-red-800 text-sm">
                <strong>Error:</strong> {error}
              </p>
            </div>
          )}
        </div>

        {/* Today's Metrics */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-slate-800 mb-4">Today's Metrics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <DashboardCard
              title="Today's Revenue"
              value={revenue}
              change={`${formatCurrencyChange(revenueChange)} from yesterday`}
              icon="💰"
              iconBgColor="bg-green-100"
              iconColor="text-green-600"
              isLoading={isLoading}
            />

            <DashboardCard
              title="Today's Orders"
              value={completedToday}
              change={`${ordersChange >= 0 ? '+' : ''}${ordersChange} from yesterday`}
              icon="📦"
              iconBgColor="bg-blue-100"
              iconColor="text-blue-600"
              isLoading={isLoading}
            />
          </div>
        </div>

        {/* This Month vs Last Month */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-slate-800 mb-4">This Month vs Last Month</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <DashboardCard
              title="This Month Revenue"
              value={thisMonthRevenue}
              change={`${formatCurrencyChange(thisMonthRevenueChange)} from last month`}
              icon="📈"
              iconBgColor="bg-purple-100"
              iconColor="text-purple-600"
              isLoading={isLoading}
            />

            <DashboardCard
              title="This Month Orders"
              value={thisMonthOrders}
              change={`${thisMonthOrdersChange >= 0 ? '+' : ''}${thisMonthOrdersChange} from last month`}
              icon="📊"
              iconBgColor="bg-orange-100"
              iconColor="text-orange-600"
              isLoading={isLoading}
            />
          </div>
        </div>


      </div>
    </div>
  );
};

export default Dashboard;
