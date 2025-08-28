# Facility Selector Implementation

## Overview

This implementation adds facility selection functionality to the OMS Bot UI application. Users can view their current facility and switch between available facilities using a mobile-friendly dropdown interface.

## Features

### 1. API Integration
- **GET `/data/user/facilities`** - Retrieves list of user facilities
- **POST `/data/user/switchfacility`** - Switches to a different facility

### 2. UI Components
- **FacilitySelector** - Main component displayed in the header
- Mobile-friendly dropdown with facility type icons
- Error handling and loading states
- Responsive design for different screen sizes

### 3. State Management
- Facility state integrated into AuthStore
- Automatic facility loading on app initialization
- Persistent facility selection

## Implementation Details

### Types Added (`src/types/dashboard.ts`)
```typescript
export interface Facility {
  code: string;
  name: string;
  displayName: string;
  type: 'WAREHOUSE' | 'STORE' | 'THIRD_PARTY_WAREHOUSE';
}

export interface FacilitiesResponse {
  successful: boolean;
  message: string | null;
  errors: string[] | null;
  warnings: string[] | null;
  facilityDTOList: Facility[];
  currentFacilityCode: string;
  accessibleAllFacilities: boolean;
}

export interface SwitchFacilityRequest {
  facilityCode: string;
}

export interface SwitchFacilityResponse {
  successful: boolean;
  message: string | null;
  errors: string[] | null;
  warnings: string[] | null;
}
```

### API Functions Added (`src/services/uniwareApi.ts`)
```typescript
// Facilities
getFacilities: () => uniwareApiService.get<FacilitiesResponse>('/data/user/facilities'),
switchFacility: (facilityCode: string) => 
  uniwareApiService.post<SwitchFacilityResponse>('/data/user/switchfacility', {
    facilityCode
  }),
```

### AuthStore Extensions (`src/core/state/stores/AuthStore.ts`)
Added facility-related state and actions:
- `currentFacility: Facility | null`
- `facilities: Facility[]`
- `isLoadingFacilities: boolean`
- `facilitiesError: string | null`
- `loadFacilities()` - Loads user facilities
- `switchFacility(facilityCode)` - Switches to different facility
- `setCurrentFacility(facility)` - Sets current facility

### Components

#### FacilitySelector (`src/components/Navigation/FacilitySelector.tsx`)
- Displays current facility in header
- Mobile-friendly dropdown with facility list
- Facility type icons (Warehouse, Store, Third-party Warehouse)
- Error handling with retry functionality
- Loading states
- Click outside to close functionality

#### Layout Integration (`src/components/Layout/AppLayout.tsx`)
- FacilitySelector added to right section of header
- Responsive positioning

### Hook (`src/hooks/useFacility.ts`)
Custom hook for managing facility state:
```typescript
export const useFacility = () => {
  // Returns facility state and actions
  return {
    currentFacility,
    facilities,
    isLoadingFacilities,
    facilitiesError,
    loadFacilities,
    switchFacility,
    setCurrentFacility,
  };
};
```

## Usage

### Automatic Loading
Facilities are automatically loaded when the user is authenticated and the FacilitySelector component mounts.

### Manual Facility Switching
```typescript
import { useFacility } from '../hooks/useFacility';

const MyComponent = () => {
  const { switchFacility } = useFacility();
  
  const handleSwitch = async (facilityCode: string) => {
    try {
      await switchFacility(facilityCode);
      // Facility switched successfully
    } catch (error) {
      // Handle error
    }
  };
};
```

### Accessing Current Facility
```typescript
import { useFacility } from '../hooks/useFacility';

const MyComponent = () => {
  const { currentFacility } = useFacility();
  
  if (currentFacility) {
    console.log('Current facility:', currentFacility.displayName);
  }
};
```

## UI Features

### Facility Type Icons
- **Warehouse** - Building icon (blue)
- **Store** - Shopping bag icon (green)
- **Third-party Warehouse** - Globe icon (purple)

### Responsive Design
- Mobile: Compact display with truncated text
- Desktop: Full facility name display
- Dropdown adapts to screen size

### Error Handling
- Network errors show retry button
- Loading states with spinner
- Graceful fallbacks when facilities unavailable

## API Response Structure

### GET /data/user/facilities
```json
{
  "successful": true,
  "message": null,
  "errors": null,
  "warnings": null,
  "facilityDTOList": [
    {
      "code": "1000",
      "name": "OBPL",
      "displayName": "Vernit India",
      "type": "WAREHOUSE"
    }
  ],
  "currentFacilityCode": "1000",
  "accessibleAllFacilities": false
}
```

### POST /data/user/switchfacility
Request:
```json
{
  "facilityCode": "1181"
}
```

Response:
```json
{
  "successful": true,
  "message": null,
  "errors": null,
  "warnings": null
}
```

## Future Enhancements

1. **Facility Filtering** - Add search/filter functionality for large facility lists
2. **Recent Facilities** - Show recently used facilities at the top
3. **Facility Groups** - Group facilities by type or region
4. **Offline Support** - Cache facility data for offline use
5. **Facility Analytics** - Show facility-specific metrics in dropdown
