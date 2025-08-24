import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDeviceDetection } from '../../hooks/useDeviceDetection';
import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
    close: (
      <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
    chevronRight: (
      <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    ),
    arrowLeft: (
      <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
      </svg>
    ),
    arrowRight: (
      <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    )
  };

  return icons[name as keyof typeof icons] || null;
};

const NavMenu: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { logout, displayName } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const menuRef = useRef<HTMLDivElement>(null);
  const deviceInfo = useDeviceDetection();

  // PWA Navigation History Management
  const [navigationHistory, setNavigationHistory] = useState<string[]>([]);
  const [currentHistoryIndex, setCurrentHistoryIndex] = useState(-1);

  // Initialize navigation history and block browser navigation in PWA
  useEffect(() => {
    if (deviceInfo.isPWA) {
      setNavigationHistory([location.pathname]);
      setCurrentHistoryIndex(0);
      
      // Add CSS class to disable touch gestures
      document.body.classList.add('pwa-mode');
      
      // Completely disable browser navigation in PWA mode
      const disableBrowserNavigation = () => {
        // Prevent any navigation away from the app
        window.history.pushState(null, '', window.location.pathname);
      };
      
      // Add a history entry to capture any navigation attempts
      window.history.pushState({ pwa: true }, '', window.location.pathname);
      
      // Listen for any navigation attempts
      window.addEventListener('popstate', disableBrowserNavigation, true);
      window.addEventListener('beforeunload', (e) => {
        if (deviceInfo.isPWA) {
          e.preventDefault();
          e.returnValue = '';
          return '';
        }
      });
      
      return () => {
        document.body.classList.remove('pwa-mode');
        window.removeEventListener('popstate', disableBrowserNavigation, true);
      };
    }
  }, [deviceInfo.isPWA, location.pathname]);

  // Handle PWA navigation (disable browser gestures)
  useEffect(() => {
    if (!deviceInfo.isPWA) return;

    // Disable browser back/forward gestures in PWA mode
    const handlePopState = (e: PopStateEvent) => {
      e.preventDefault();
      e.stopPropagation();
      
      // Handle our own navigation history
      if (currentHistoryIndex > 0) {
        const newIndex = currentHistoryIndex - 1;
        setCurrentHistoryIndex(newIndex);
        navigate(navigationHistory[newIndex], { replace: true });
      }
    };

    // Lightweight edge gesture blocking - only block actual swipe gestures from edges
    const blockBrowserGestures = (e: Event) => {
      // Only block touchstart from very edge areas (back/forward gestures)
      if (e.type === 'touchstart') {
        const touchEvent = e as TouchEvent;
        const touch = touchEvent.touches?.[0];
        
        if (touch) {
          const isLeftEdge = touch.clientX < 20; // Very narrow left edge
          const isRightEdge = touch.clientX > window.innerWidth - 20; // Very narrow right edge
          
          if (isLeftEdge || isRightEdge) {
            e.preventDefault();
            return false;
          }
        }
      }
    };

    // Add to navigation history when route changes
    if (location.pathname !== navigationHistory[currentHistoryIndex]) {
      const newHistory = [...navigationHistory.slice(0, currentHistoryIndex + 1), location.pathname];
      setNavigationHistory(newHistory);
      setCurrentHistoryIndex(newHistory.length - 1);
    }

    // Block browser gestures at multiple levels
    window.addEventListener('popstate', handlePopState, true);
    
    // Only block actual edge gesture starts - much lighter approach
    document.addEventListener('touchstart', blockBrowserGestures, { passive: false, capture: true });
    
    return () => {
      window.removeEventListener('popstate', handlePopState, true);
      document.removeEventListener('touchstart', blockBrowserGestures, true);
    };
  }, [deviceInfo.isPWA, location.pathname, navigationHistory, currentHistoryIndex, navigate]);

  // Close menu on escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleLogout = async () => {
    try {
      await logout();
      setIsOpen(false);
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  // PWA Navigation Actions
  const handlePWAGoBack = () => {
    if (currentHistoryIndex > 0) {
      const newIndex = currentHistoryIndex - 1;
      setCurrentHistoryIndex(newIndex);
      navigate(navigationHistory[newIndex], { replace: true });
    }
  };

  const handlePWAGoForward = () => {
    if (currentHistoryIndex < navigationHistory.length - 1) {
      const newIndex = currentHistoryIndex + 1;
      setCurrentHistoryIndex(newIndex);
      navigate(navigationHistory[newIndex], { replace: true });
    }
  };

  const menuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: 'dashboard',
      action: () => {
        navigate('/dashboard');
        setIsOpen(false);
      },
      disabled: false,
    },
    {
      id: 'chat',
      label: 'Chat',
      icon: 'chat',
      action: () => {
        navigate('/');
        setIsOpen(false);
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
        setIsOpen(false);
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
        setIsOpen(false);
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
        setIsOpen(false);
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
        setIsOpen(false);
      },
      disabled: true, // Disabled for now
    },
  ];

  return (
    <div className="relative" ref={menuRef}>
      {/* Navigation Trigger Button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(true);
        }}
        className="relative z-50 w-10 h-10 sm:w-12 sm:h-12 rounded-full transition-all duration-200 flex items-center justify-center modern-nav-button group"
        aria-label="Open navigation menu"
        style={{ minWidth: '40px', minHeight: '40px', touchAction: 'manipulation' }}
      >
        <span className="text-sm sm:text-base font-semibold text-white transition-all duration-200 group-hover:scale-110">
          {getInitials(displayName)}
        </span>
      </button>

      {/* PWA Navigation Controls (when in PWA mode) */}
      {deviceInfo.isPWA && navigationHistory.length > 1 && (
        <div className="absolute -top-12 left-0 flex items-center space-x-2">
          <button
            onClick={handlePWAGoBack}
            disabled={currentHistoryIndex <= 0}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 ${
              currentHistoryIndex <= 0
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-white/90 text-[#00547a] hover:bg-white shadow-md hover:shadow-lg active:scale-95 border border-slate-200'
            }`}
            aria-label="Go back"
          >
            <Icon name="arrowLeft" className="w-4 h-4" />
          </button>
          <button
            onClick={handlePWAGoForward}
            disabled={currentHistoryIndex >= navigationHistory.length - 1}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 ${
              currentHistoryIndex >= navigationHistory.length - 1
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-white/90 text-[#00547a] hover:bg-white shadow-md hover:shadow-lg active:scale-95 border border-slate-200'
            }`}
            aria-label="Go forward"
          >
            <Icon name="arrowRight" className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {deviceInfo.isMobile ? (
        <Transition.Root show={isOpen} as={Fragment}>
          <Dialog as="div" className="relative z-[9999]" onClose={setIsOpen}>
            <Transition.Child
              as={Fragment}
              enter="ease-in-out duration-300"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="ease-in-out duration-300"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <div className="fixed inset-0 mobile-nav-backdrop transition-opacity" />
            </Transition.Child>

            <div className="fixed inset-0 overflow-hidden">
              <div className="absolute inset-0 overflow-hidden">
                <div className="pointer-events-none fixed inset-y-0 left-0 flex max-w-full">
                  <Transition.Child
                    as={Fragment}
                    enter="transform transition ease-in-out duration-300"
                    enterFrom="-translate-x-full"
                    enterTo="translate-x-0"
                    leave="transform transition ease-in-out duration-300"
                    leaveFrom="translate-x-0"
                    leaveTo="-translate-x-full"
                  >
                    <Dialog.Panel className="pointer-events-auto relative mobile-nav-drawer">
                      <div className="flex h-full flex-col bg-white">
                        {/* Header */}
                        <div className="flex items-center justify-between mobile-nav-header border-b border-slate-200 bg-gradient-to-r from-[#00547a] to-[#0066cc] text-white">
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
                                Uniware Copilot
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => setIsOpen(false)}
                            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                          >
                            <Icon name="close" className="w-5 h-5" />
                          </button>
                        </div>

                        {/* Navigation Items */}
                        <div className="flex-1 overflow-y-auto mobile-nav-content">
                          <div className="space-y-1">
                            {menuItems.map((item) => (
                              <motion.button
                                key={item.id}
                                onClick={item.action}
                                disabled={item.disabled}
                                className={`w-full mobile-nav-item text-left flex items-center space-x-3 rounded-lg transition-all duration-200 ${
                                  item.disabled
                                    ? 'text-slate-400 cursor-not-allowed'
                                    : 'text-slate-700 hover:bg-[#00547a]/5 active:bg-[#00547a]/10'
                                }`}
                                whileHover={{ scale: item.disabled ? 1 : 1.02 }}
                                whileTap={{ scale: item.disabled ? 1 : 0.98 }}
                              >
                                <div className="w-8 h-8 flex items-center justify-center">
                                  <Icon name={item.icon} className="w-5 h-5" />
                                </div>
                                <div className="flex-1">
                                  <p className="font-medium text-sm">{item.label}</p>
                                  {item.disabled && (
                                    <p className="text-xs text-slate-400 mt-0.5">Coming Soon</p>
                                  )}
                                </div>
                                {!item.disabled && (
                                  <Icon name="chevronRight" className="w-4 h-4 text-slate-400" />
                                )}
                              </motion.button>
                            ))}
                          </div>

                          {/* Logout Button */}
                          <div className="mt-6 pt-4 border-t border-slate-200">
                            <motion.button
                              onClick={handleLogout}
                              className="w-full mobile-nav-item text-left flex items-center space-x-3 rounded-lg text-slate-600 hover:bg-slate-50 active:bg-slate-100 transition-all duration-200"
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                            >
                              <div className="w-8 h-8 flex items-center justify-center">
                                <Icon name="logout" className="w-5 h-5" />
                              </div>
                              <div className="flex-1">
                                <p className="font-medium text-sm">Logout</p>
                              </div>
                            </motion.button>
                          </div>
                        </div>
                      </div>
                    </Dialog.Panel>
                  </Transition.Child>
                </div>
              </div>
            </div>
          </Dialog>
        </Transition.Root>
      ) : (
        /* Desktop Dropdown */
        <AnimatePresence>
          {isOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm"
                onClick={() => setIsOpen(false)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                transition={{ duration: 0.2 }}
                className="absolute left-0 top-full mt-2 z-50 w-64 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden"
              >
                {/* Desktop User Info Header */}
                <div className="px-4 py-4 border-b border-slate-100 bg-gradient-to-r from-[#00547a] to-[#0066cc] text-white">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                      <span className="text-sm font-semibold text-white">
                        {getInitials(displayName)}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">
                        {displayName || 'Guest User'}
                      </p>
                      <p className="text-xs text-white/80 truncate">
                        Uniware Copilot
                      </p>
                    </div>
                  </div>
                </div>

                {/* Desktop Menu Items */}
                <div className="py-1 max-h-60 overflow-y-auto">
                  {menuItems.map((item) => (
                    <motion.button
                      key={item.id}
                      onClick={item.action}
                      disabled={item.disabled}
                      className={`w-full px-3 py-2 text-left flex items-center space-x-3 transition-all duration-200 ${
                        item.disabled
                          ? 'text-slate-400 cursor-not-allowed'
                          : 'text-slate-700 hover:bg-[#00547a]/5 active:bg-[#00547a]/10'
                      }`}
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Icon name={item.icon} className="w-4 h-4 flex-shrink-0" />
                      <span className="font-medium text-sm flex-1">{item.label}</span>
                      {item.disabled ? (
                        <span className="text-xs text-slate-400 flex-shrink-0">Soon</span>
                      ) : (
                        <Icon name="chevronRight" className="w-3 h-3 text-slate-400 flex-shrink-0" />
                      )}
                    </motion.button>
                  ))}
                </div>

                {/* Desktop Logout Button */}
                <div className="border-t border-slate-100 p-1">
                  <motion.button
                    onClick={handleLogout}
                    className="w-full px-3 py-2 text-left flex items-center space-x-3 text-slate-600 hover:bg-slate-50 active:bg-slate-100 transition-all duration-200 rounded-lg"
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Icon name="logout" className="w-4 h-4 flex-shrink-0" />
                    <span className="font-medium text-sm flex-1">Logout</span>
                  </motion.button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      )}
    </div>
  );
};

export default NavMenu;
