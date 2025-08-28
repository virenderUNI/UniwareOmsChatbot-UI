# Facility Switching with Chat Session Clearing

## Overview

When users switch between facilities, the application now automatically clears all existing chat sessions and initiates a new one for the selected facility. This ensures that chat context is facility-specific and prevents data leakage between different facilities.

## Implementation Details

### 1. Facility Switch Process

When a user selects a different facility:

1. **API Call**: `POST /data/user/switchfacility` with the new facility code
2. **Chat Session Clearing**: All existing chat sessions are cleared from IndexedDB
3. **Facility Reload**: Facilities list is reloaded to get updated current facility
4. **Chat Reinitialization**: New chat session is automatically created

### 2. Code Changes

#### AuthStore.switchFacility()
```typescript
switchFacility: async (facilityCode: string) => {
  try {
    // Call facility switch API
    const response = await uniwareApi.switchFacility(facilityCode);
    
    if (response.successful) {
      // Clear all chat sessions and data when switching facilities
      console.log('Clearing chat sessions due to facility switch...');
      await chatStoreIndexedDB.clearAllChatData();
      
      // Also clear the legacy chat store if it exists
      if (chatStore && typeof chatStore.clearAllChatData === 'function') {
        await chatStore.clearAllChatData();
      }
      
      // Reload facilities to get updated current facility
      await this.actions.loadFacilities();
      
      console.log('Chat sessions cleared and facilities reloaded successfully');
    }
  } catch (error) {
    // Handle errors...
  }
}
```

#### ChatContainer Initialization
```typescript
// Chat initialization now depends on current facility
useEffect(() => {
  if (isAuthenticated && userId && tenantCode && currentFacility) {
    console.log('Chat initialization triggered with:', { 
      isAuthenticated, 
      userId, 
      tenantCode, 
      currentFacility: currentFacility.code 
    });
    
    const initChat = async () => {
      await loadSessions(); // This will create a new session
    };
    initChat();
  }
}, [isAuthenticated, userId, tenantCode, currentFacility, loadSessions]);
```

### 3. Data Flow

```
User selects new facility
    ↓
POST /data/user/switchfacility
    ↓
Clear all chat sessions from IndexedDB
    ↓
Reload facilities list
    ↓
ChatContainer detects facility change
    ↓
Trigger chat reinitialization
    ↓
Create new chat session for new facility
```

### 4. Benefits

#### 🔒 **Data Isolation**
- Chat sessions are facility-specific
- No data leakage between facilities
- Clean separation of contexts

#### 🔄 **Automatic Management**
- No manual intervention required
- Seamless user experience
- Consistent behavior across all facility switches

#### 📱 **User Experience**
- Immediate feedback when switching
- Clear indication that chat context has changed
- Fresh start for each facility

### 5. User Impact

#### What Users Will See:
1. **Facility Switch**: Dropdown closes after selection
2. **Chat Clearing**: Existing messages disappear
3. **New Session**: Fresh chat interface appears
4. **Ready State**: Chat is ready for new conversations

#### What Users Won't See:
- No error messages (unless API fails)
- No manual steps required
- No data persistence between facilities

### 6. Technical Considerations

#### IndexedDB Clearing
- All chat sessions are completely removed
- Messages are not preserved between facilities
- New session starts with empty state

#### API Calls
- Facility switch API call is made first
- Chat initialization happens after successful switch
- Error handling prevents partial state

#### State Management
- AuthStore manages facility state
- ChatStore is cleared and reinitialized
- UI updates automatically reflect changes

### 7. Error Handling

#### Network Errors
- If facility switch fails, chat sessions remain unchanged
- User sees error message with retry option
- No partial state corruption

#### Chat Initialization Errors
- If chat reinitialization fails, user can retry
- Error messages are user-friendly
- Fallback to previous state if possible

### 8. Future Enhancements

#### Potential Improvements:
1. **Confirmation Dialog**: Ask user to confirm facility switch
2. **Session Backup**: Option to save chat before switching
3. **Facility-Specific Settings**: Different chat configurations per facility
4. **Bulk Operations**: Switch multiple facilities at once

#### Monitoring:
1. **Analytics**: Track facility switch frequency
2. **Performance**: Monitor chat initialization time
3. **User Feedback**: Collect user experience data

## Summary

The facility switching feature now provides a clean, secure, and user-friendly experience by automatically managing chat sessions. Users can seamlessly switch between facilities while maintaining data isolation and getting a fresh chat context for each facility.
