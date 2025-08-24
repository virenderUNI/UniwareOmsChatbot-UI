import React from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { useDeviceDetection } from '../../hooks/useDeviceDetection';
import { usePageTitle } from '../../hooks/usePageTitle';
import { NavMenu } from '../Navigation';
import PWAInstallPrompt from '../PWAInstallPrompt';
import OfflineIndicator from '../OfflineIndicator';

interface AppLayoutProps {
  children?: React.ReactNode;
}

const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const { displayName } = useAuth();
  const deviceInfo = useDeviceDetection();
  const { title, subtitle } = usePageTitle();

  return (
    <div className="h-screen w-full bg-gradient-to-br from-slate-50/30 via-white/90 to-blue-50/20" style={{ height: '100dvh', minHeight: '100dvh' }}>
      {/* Container */}
      <div className={`h-full w-full ${deviceInfo.isPWA ? 'p-0' : 'p-2 sm:p-4'}`}>
        <div className={`flex flex-col h-full w-full ${deviceInfo.isDesktop ? 'ml-64 max-w-none' : 'max-w-4xl sm:max-w-5xl mx-auto'} bg-white rounded-none sm:rounded-2xl ${deviceInfo.isDesktop ? 'shadow-lg' : 'shadow-2xl'} border-0 sm:border sm:border-slate-200`}>
          
          {/* Header */}
          <header className={`flex-shrink-0 px-4 sm:px-6 py-3 sm:py-4 modern-header glass-header header-fade-in ${
            deviceInfo.isPWA ? 'pt-safe-area-top' : ''
          }`}>
            
            <div className="flex items-center justify-between w-full min-h-[3rem] sm:min-h-[4rem] modern-header-content">
              
              {/* Left Section - Navigation Menu & Dynamic Page Title */}
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0">
                  <NavMenu />
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <div className="w-1 h-4 bg-blue-500 rounded-full"></div>
                    <h1 className="text-blue-600 font-semibold text-sm sm:text-lg tracking-wide leading-tight modern-header-title">
                      {title}
                    </h1>
                  </div>
                  <p className="hidden sm:block text-slate-500 text-xs modern-header-subtitle ml-3">{subtitle}</p>
                </div>
              </div>
              
              {/* Right Section - Reserved for future use */}
              <div className="flex items-center gap-2 sm:gap-4">
                {/* Space reserved for potential future elements */}
              </div>
            </div>
          </header>

          {/* Main Content */}
          
          <main className="flex-1 min-h-0">
            {children || <Outlet />}
          </main>
        </div>
      </div>
      

      
      {/* Global Components */}
      <PWAInstallPrompt />
      <OfflineIndicator />
    </div>
  );
};

export default AppLayout;
