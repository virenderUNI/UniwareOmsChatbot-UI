import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import { authStore } from '../../core/state/stores/AuthStore';
import { Facility } from '../../types/dashboard';
import { useDeviceDetection } from '../../hooks/useDeviceDetection';

const FacilitySelector: React.FC = () => {
  const deviceInfo = useDeviceDetection();
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const state = authStore.getState();
  const { currentFacility, facilities: rawFacilities, isLoadingFacilities, facilitiesError } = state;
  const facilities = Array.isArray(rawFacilities) ? rawFacilities : [];
  const { loadFacilities, switchFacility } = authStore.getActions();

  // Don't render anything if the store is not initialized yet
  if (!state.isInitialized) {
    return null;
  }

  // Load facilities on mount
  useEffect(() => {
    if (facilities.length === 0 && !isLoadingFacilities) {
      loadFacilities().catch(console.error);
    }
  }, [facilities.length, isLoadingFacilities, loadFacilities]);

  // Calculate dropdown position
  const calculateDropdownPosition = () => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const dropdownWidth = deviceInfo.isMobile ? 288 : 320; // w-72 vs w-80
      const left = deviceInfo.isMobile 
        ? Math.max(8, rect.right - dropdownWidth) // Ensure it doesn't go off-screen on mobile
        : rect.right - dropdownWidth;
      
      setDropdownPosition({
        top: rect.bottom + window.scrollY + 8, // 8px gap
        left: left,
        width: rect.width,
      });
    }
  };

  // Update dropdown position when opening
  useEffect(() => {
    if (isOpen) {
      calculateDropdownPosition();
    }
  }, [isOpen]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node) &&
          buttonRef.current && !buttonRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleFacilitySelect = async (facility: Facility) => {
    if (facility.code === currentFacility?.code) {
      setIsOpen(false);
      return;
    }

    try {
      // Show brief notification about chat session clearing
      console.log(`Switching to facility: ${facility.displayName} - Chat sessions will be cleared`);
      
      await switchFacility(facility.code);
      setIsOpen(false);
    } catch (error) {
      console.error('Failed to switch facility:', error);
      // Keep dropdown open to show error state
    }
  };

  const getFacilityTypeIcon = (type: string) => {
    switch (type) {
      case 'WAREHOUSE':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        );
      case 'STORE':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
        );
      case 'THIRD_PARTY_WAREHOUSE':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
          </svg>
        );
      default:
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        );
    }
  };

  const getFacilityTypeColor = (type: string) => {
    switch (type) {
      case 'WAREHOUSE':
        return 'text-blue-600 bg-blue-50';
      case 'STORE':
        return 'text-green-600 bg-green-50';
      case 'THIRD_PARTY_WAREHOUSE':
        return 'text-purple-600 bg-purple-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  // Show error state if there's an error
  if (facilitiesError) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg">
        <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span className="text-sm text-red-600">Error loading facilities</span>
        <button
          onClick={() => loadFacilities().catch(console.error)}
          className="text-xs text-red-500 hover:text-red-700 underline"
        >
          Retry
        </button>
      </div>
    );
  }

  if (isLoadingFacilities) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-lg">
        <div className="w-4 h-4 border-2 border-slate-300 border-t-blue-500 rounded-full animate-spin"></div>
        <span className="text-sm text-slate-500">Loading...</span>
      </div>
    );
  }

  if (!currentFacility) {
    return null;
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Current Facility Display */}
      <motion.button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all duration-200 ${
          isOpen
            ? 'border-blue-300 bg-blue-50 text-blue-700'
            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
        } ${deviceInfo.isMobile ? 'text-sm' : 'text-sm'}`}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <div className={`p-1 rounded ${getFacilityTypeColor(currentFacility.type)}`}>
          {getFacilityTypeIcon(currentFacility.type)}
        </div>
        <div className="flex flex-col items-start min-w-0">
          <span className="font-medium truncate max-w-[120px] sm:max-w-[150px]">
            {currentFacility.displayName}
          </span>
          <span className="text-xs text-slate-500 truncate max-w-[120px] sm:max-w-[150px]">
            {currentFacility.code}
          </span>
        </div>
        <svg
          className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </motion.button>

      {/* Dropdown Menu - Rendered via Portal */}
      {isOpen && createPortal(
        <AnimatePresence>
          <motion.div
            ref={dropdownRef}
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            style={{
              position: 'fixed',
              top: dropdownPosition.top,
              left: dropdownPosition.left,
              zIndex: 99999,
            }}
            className={`w-80 max-h-96 overflow-y-auto bg-white border border-slate-200 rounded-lg shadow-lg ${
              deviceInfo.isMobile ? 'w-72' : ''
            }`}
          >
            <div className="p-3 border-b border-slate-100">
              <h3 className="font-semibold text-slate-900 text-sm">Select Facility</h3>
              <p className="text-xs text-slate-500 mt-1">
                {facilities.length} facility{facilities.length !== 1 ? 'ies' : 'y'} available
              </p>
            </div>

            <div className="max-h-80 overflow-y-auto">
              {facilities.map((facility) => (
                <motion.button
                  key={facility.code}
                  onClick={() => handleFacilitySelect(facility)}
                  className={`w-full flex items-center gap-3 p-3 text-left transition-colors duration-150 ${
                    facility.code === currentFacility.code
                      ? 'bg-blue-50 border-r-2 border-blue-500'
                      : 'hover:bg-slate-50'
                  }`}
                  whileHover={{ backgroundColor: facility.code === currentFacility.code ? '#dbeafe' : '#f8fafc' }}
                >
                  <div className={`p-1.5 rounded ${getFacilityTypeColor(facility.type)}`}>
                    {getFacilityTypeIcon(facility.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-slate-900 truncate">
                      {facility.displayName}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {facility.name} • {facility.code}
                    </div>
                  </div>
                  {facility.code === currentFacility.code && (
                    <div className="flex-shrink-0">
                      <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                </motion.button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
};

export default FacilitySelector;
 