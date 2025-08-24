import React from 'react';
import { useDeviceDetection } from '../../hooks/useDeviceDetection';
import { NavMenu } from '../Navigation';
import Sidebar from '../Navigation/Sidebar';
import AppLayout from './AppLayout';

interface AuthenticatedLayoutProps {
  children: React.ReactNode;
}

const AuthenticatedLayout: React.FC<AuthenticatedLayoutProps> = ({ children }) => {
  const deviceInfo = useDeviceDetection();

  return (
    <div className="h-screen w-full bg-gradient-to-br from-slate-50/30 via-white/90 to-blue-50/20">
      {/* Desktop Sidebar - Rendered at app level */}
      {deviceInfo.isDesktop && <Sidebar />}
      
      {/* Main Content */}
      <AppLayout>
        {children}
      </AppLayout>
    </div>
  );
};

export default AuthenticatedLayout;
