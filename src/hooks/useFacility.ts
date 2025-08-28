import { useEffect } from 'react';
import { authStore } from '../core/state/stores/AuthStore';
import { Facility } from '../types/dashboard';

export const useFacility = () => {
  const state = authStore.getState();
  const { loadFacilities, switchFacility, setCurrentFacility } = authStore.getActions();

  // Load facilities on mount if not already loaded
  useEffect(() => {
    if (state.facilities.length === 0 && !state.isLoadingFacilities) {
      loadFacilities().catch(console.error);
    }
  }, [state.facilities.length, state.isLoadingFacilities, loadFacilities]);

  return {
    // State
    currentFacility: state.currentFacility,
    facilities: state.facilities,
    isLoadingFacilities: state.isLoadingFacilities,
    facilitiesError: state.facilitiesError,
    
    // Actions
    loadFacilities,
    switchFacility,
    setCurrentFacility,
  };
};
