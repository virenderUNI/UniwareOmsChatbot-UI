import React from 'react';
import { useDeviceDetection, useWebViewMode } from '../../hooks';
import { NavMenu } from '../Navigation';
import Sidebar from '../Navigation/Sidebar';
import AppLayout from './AppLayout';

interface AuthenticatedLayoutProps {
  children: React.ReactNode;
}

const AuthenticatedLayout: React.FC<AuthenticatedLayoutProps> = ({ children }) => {
  const deviceInfo = useDeviceDetection();
  const isWebViewMode = useWebViewMode();

  return (
    <div className="h-screen w-full bg-gradient-to-br from-slate-50/30 via-white/90 to-blue-50/20">
      {/* Desktop Sidebar - Rendered at app level (hidden in web view mode) */}
      {deviceInfo.isDesktop && !isWebViewMode && <Sidebar />}
      
      {/* Main Content */}
      <AppLayout>
        {children}
      </AppLayout>
    </div>
  );
};

export default AuthenticatedLayout;
