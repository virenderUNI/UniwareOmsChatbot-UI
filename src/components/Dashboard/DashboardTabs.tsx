import React from 'react';
import { useDeviceDetection } from '../../hooks/useDeviceDetection';

export type DashboardTab = 'overview' | 'analytics' | 'operations';

interface DashboardTabsProps {
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
  isLoading?: boolean;
}

export const DashboardTabs: React.FC<DashboardTabsProps> = ({
  activeTab,
  onTabChange,
  isLoading = false,
}) => {
  const deviceInfo = useDeviceDetection();

  const tabs: { id: DashboardTab; label: string; icon: string }[] = [
    {
      id: 'overview',
      label: 'Overview',
      icon: '📊'
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: '📈'
    },
    {
      id: 'operations',
      label: 'Operations',
      icon: '⚙️'
    }
  ];

  return (
    <div className="mb-4">
      {/* Desktop Tabs */}
      <div className={`hidden ${deviceInfo.isDesktop ? 'md:block' : 'lg:block'}`}>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-1">
          <nav className="flex">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                disabled={isLoading}
                className={`flex-1 flex items-center justify-center py-3 px-4 text-sm font-medium rounded-lg transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-blue-500 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                } ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <div className="flex items-center space-x-2">
                  <span className="text-base">{tab.icon}</span>
                  <span>{tab.label}</span>
                </div>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Mobile Tabs */}
      <div className={`${deviceInfo.isDesktop ? 'md:hidden' : 'lg:hidden'}`}>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-1">
          <div className="grid grid-cols-3 gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                disabled={isLoading}
                className={`flex flex-col items-center py-2 px-1 rounded-lg text-xs font-medium transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-blue-500 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50'
                } ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <span className="text-sm mb-0.5">{tab.icon}</span>
                <span className="text-xs leading-tight">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
