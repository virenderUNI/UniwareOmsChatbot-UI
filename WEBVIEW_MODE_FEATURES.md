# Web View Mode Features

## Overview

The application supports a special "Web View Mode" when embedded within another application. This mode automatically hides certain UI elements that are not relevant in an embedded context.

## How Web View Mode is Activated

Web View Mode is automatically activated when the application is accessed with URL parameters that include authentication details:

```
https://yourapp.com/?tenantCode=ABC&chatSessionId=123&userId=user123
```

When these parameters are present, the application:
1. **Clears all previous data** (auth store, chat data, localStorage, service worker cache)
2. Automatically authenticates the user
3. Sets `localStorage.setItem('webViewHeader', 'true')`
4. Activates Web View Mode
5. **Cleans the URL** by removing authentication parameters after successful verification

## UI Elements Hidden in Web View Mode

### 1. Facility Selector
- **Location**: Top-right corner of the header
- **Reason**: In embedded mode, facility selection is typically handled by the parent application
- **Implementation**: `FacilitySelector` component is conditionally rendered based on `useWebViewMode()` hook

### 2. Navigation Menu
- **Location**: Top-left corner of the header (mobile/tablet) and left sidebar (desktop)
- **Reason**: In embedded mode, navigation is typically handled by the parent application
- **Implementation**: `NavMenu` and `Sidebar` components are conditionally rendered

### 3. PWA Install Prompt
- **Location**: Global overlay component
- **Reason**: PWA installation is not relevant when the app is embedded in another application
- **Implementation**: `PWAInstallPrompt` component is conditionally rendered

## Technical Implementation

### Hook: `useWebViewMode`
```typescript
import { useWebViewMode } from '../hooks/useWebViewMode';

const isWebViewMode = useWebViewMode();
```

### Usage in Components
```typescript
{!isWebViewMode && (
  <div className="flex items-center gap-2 sm:gap-4">
    <FacilitySelector />
  </div>
)}
```

### Detection Logic
The hook checks `localStorage.getItem('webViewHeader') === 'true'` to determine if the app is in web view mode.

### Data Clearing Scenarios
The application performs complete data cleanup in the following scenarios:

#### 1. Manual Logout
- User clicks logout button
- Clears auth store, chat data, localStorage, and service worker cache

#### 2. URL Parameter Authentication
- When URL parameters are detected for authentication
- Clears all previous data before setting new credentials
- Ensures clean state for embedded app scenarios

#### 3. Session Verification Failures
- When session verification returns invalid/expired
- When API returns 401/403 authentication errors
- When non-network errors occur during verification

#### 4. Unauthenticated Access
- When user tries to access protected routes without authentication
- When manually navigating to `/login` while not authenticated
- Prevents data leakage from previous sessions

#### Data Cleared:
- **Auth Store**: All authentication data
- **Chat Data**: All chat sessions and messages
- **localStorage**: User-specific items (`chat_store`, `auth_store`, `webViewHeader`, `cleanUrlAfterAuth`)
- **Service Worker Cache**: Dynamic API response caches

### URL Cleaning
After successful authentication, the application automatically removes authentication parameters from the URL:
- `tenantCode`
- `chatSessionId` 
- `userId`

This is done using `window.history.replaceState()` to update the URL without causing a page reload.

### Tenant Code Display
The current tenant code is displayed at the bottom of navigation menus:
- **Desktop**: Shown at the bottom of the left sidebar
- **Mobile/Tablet**: Shown at the bottom of the mobile navigation drawer
- **Purpose**: Provides context about which tenant/organization the user is currently working with

## Benefits

1. **Cleaner UI**: Removes irrelevant elements when embedded
2. **Better UX**: Focuses on core functionality without distractions
3. **Consistent Experience**: Maintains the same look and feel as the parent application
4. **Reduced Confusion**: Users don't see facility switching options that might conflict with parent app
5. **Security**: Authentication parameters are removed from URL after successful verification
6. **Clean URLs**: Users see a clean URL without sensitive authentication data
7. **Context Awareness**: Tenant code is displayed in navigation menus for user context

## Future Enhancements

Potential additional elements that could be hidden in Web View Mode:
- Navigation menu (if parent app handles navigation)
- User profile/logout options (if parent app handles user management)
- App branding/logo (if parent app provides branding)
- Offline indicator (if parent app handles connectivity)

## Testing

To test Web View Mode:
1. Set `localStorage.setItem('webViewHeader', 'true')` in browser console
2. Refresh the page
3. Verify that Facility Selector and PWA Install Prompt are hidden
4. Set `localStorage.removeItem('webViewHeader')` to return to normal mode
