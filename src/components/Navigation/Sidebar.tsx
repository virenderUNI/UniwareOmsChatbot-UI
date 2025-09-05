import React from 'react';
import { useAuth } from '../AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getInitials } from '../../utils/displayNameUtils';

// Modern SVG Icons Component
const Icon: React.FC<{ name: string; className?: string }> = ({ name, className = "w-5 h-5" }) => {
  const icons = {
    dashboard: (
      <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    chat: (
      <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
    ),
    profile: (
      <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
    settings: (
      <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    help: (
      <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    about: (
      <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    logout: (
      <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
      </svg>
    ),
  };

  return icons[name as keyof typeof icons] || null;
};

const Sidebar: React.FC = () => {
  const { logout, displayName, tenantCode } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const menuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: 'dashboard',
      action: () => {
        navigate('/dashboard');
      },
      disabled: false,
    },
    {
      id: 'chat',
              label: 'AI Assistant',
      icon: 'chat',
      action: () => {
        navigate('/');
      },
      disabled: false,
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: 'profile',
      action: () => {
        // TODO: Implement profile page
        console.log('Profile clicked');
      },
      disabled: true, // Disabled for now
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: 'settings',
      action: () => {
        // TODO: Implement settings page
        console.log('Settings clicked');
      },
      disabled: true, // Disabled for now
    },
    {
      id: 'help',
      label: 'Help & Support',
      icon: 'help',
      action: () => {
        // TODO: Implement help page
        console.log('Help clicked');
      },
      disabled: true, // Disabled for now
    },
    {
      id: 'about',
      label: 'About',
      icon: 'about',
      action: () => {
        // TODO: Implement about page
        console.log('About clicked');
      },
      disabled: true, // Disabled for now
    },
  ];

  return (
    <div 
      className="fixed left-0 top-0 w-64 bg-white shadow-2xl border-r border-slate-200 z-[9999] flex flex-col" 
      style={{ 
        height: '100vh',
        minHeight: '100vh',
        maxHeight: '100vh'
      }}
    >
      {/* Sidebar Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-gradient-to-r from-[#00547a] to-[#0066cc] text-white">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
            <span className="text-sm font-semibold text-white">
              {getInitials(displayName)}
            </span>
          </div>
          <div>
            <p className="font-semibold text-sm">
              {displayName || 'Guest User'}
            </p>
            <p className="text-xs text-white/80">
              Uniware AI Assistant
            </p>
          </div>
        </div>
      </div>

      {/* Sidebar Navigation Items */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-2">
          {menuItems.map((item) => (
            <motion.button
              key={item.id}
              onClick={item.action}
              disabled={item.disabled}
              className={`w-full text-left flex items-center space-x-3 rounded-lg p-3 transition-all duration-200 ${
                item.disabled
                  ? 'text-slate-400 cursor-not-allowed'
                  : 'text-slate-700 hover:bg-[#00547a]/5 active:bg-[#00547a]/10'
              }`}
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.98 }}
            >
              <Icon name={item.icon} className="w-5 h-5 flex-shrink-0" />
              <span className="font-medium text-sm flex-1">{item.label}</span>
              {item.disabled && (
                <span className="text-xs text-slate-400 flex-shrink-0">Soon</span>
              )}
            </motion.button>
          ))}
        </div>

        {/* Sidebar Logout Button */}
        <div className="mt-6 pt-4 border-t border-slate-200">
          <motion.button
            onClick={handleLogout}
            className="w-full text-left flex items-center space-x-3 rounded-lg p-3 text-slate-600 hover:bg-slate-50 active:bg-slate-100 transition-all duration-200"
            whileHover={{ x: 4 }}
            whileTap={{ scale: 0.98 }}
          >
            <Icon name="logout" className="w-5 h-5 flex-shrink-0" />
            <span className="font-medium text-sm flex-1">Logout</span>
          </motion.button>
        </div>

        {/* Tenant Code Display */}
        {tenantCode && (
          <div className="mt-4 pt-4 border-t border-slate-200">
            <div className="px-3 py-2">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-slate-400 rounded-full"></div>
                <span className="text-xs text-slate-500 font-medium">Tenant</span>
              </div>
              <p className="text-sm text-slate-700 font-semibold mt-1 truncate">
                {tenantCode}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
