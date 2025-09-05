# Keyboard Scroll Implementation

## Overview

This implementation provides automatic scrolling behavior in the chat window when the mobile keyboard opens and closes. The chat will automatically scroll to the bottom of the current view when the keyboard appears and when it disappears.

## Components

### 1. `useKeyboardScroll` Hook (`src/hooks/useKeyboardScroll.ts`)

A custom React hook that detects keyboard open/close events and triggers scrolling.

**Features:**
- Uses the Visual Viewport API for accurate keyboard detection
- Fallback to window resize events for older browsers
- Configurable threshold for keyboard detection (default: 150px)
- Only scrolls when textarea is focused
- Debounced scrolling with 300ms delay for smooth experience

**Usage:**
```typescript
const { isKeyboardOpen } = useKeyboardScroll({
  enabled: true,
  scrollToBottom: scrollToBottomFunction,
  threshold: 150,
});
```

### 2. Enhanced ChatContainer (`src/components/Chat/ChatContainer.tsx`)

The main chat component that integrates the keyboard scroll functionality.

**Changes:**
- Integrated `useKeyboardScroll` hook
- Removed old keyboard detection logic
- Added focus change callback to ChatInput
- Improved coordination between keyboard events and scrolling

### 3. Enhanced ChatInput (`src/components/Chat/ChatInput.tsx`)

The input component that notifies the parent of focus state changes.

**Changes:**
- Added `onFocusChange` callback prop
- Improved textarea auto-resize on keyboard show/hide
- Better coordination with parent component

## How It Works

### 1. Keyboard Detection

The system uses multiple methods to detect keyboard state:

1. **Visual Viewport API** (Primary method):
   - Monitors `window.visualViewport.height` changes
   - Calculates keyboard height as `window.innerHeight - visualViewport.height`
   - Triggers when height difference exceeds threshold

2. **Window Resize Fallback** (Secondary method):
   - Used when Visual Viewport API is not available
   - Monitors `window.innerHeight` changes
   - Less accurate but provides basic functionality

### 2. Scroll Behavior

When keyboard state changes:

1. **Keyboard Opens:**
   - Detects viewport height decrease
   - Verifies textarea is focused
   - Waits 300ms for keyboard to fully open
   - Scrolls to bottom with `scrollToBottom(true)`

2. **Keyboard Closes:**
   - Detects viewport height increase
   - Waits 300ms for keyboard to fully close
   - Scrolls to bottom with `scrollToBottom(true)`

### 3. Focus Management

The system only scrolls when:
- The textarea is actively focused (`document.activeElement.tagName === 'TEXTAREA'`)
- The keyboard state actually changes (not just viewport fluctuations)
- The component is enabled

## Configuration

### Threshold

The `threshold` parameter determines how much viewport height change is required to trigger keyboard detection:

```typescript
// Default: 150px
const { isKeyboardOpen } = useKeyboardScroll({
  threshold: 150, // Adjust based on device testing
});
```

### Timing

The scroll delay can be adjusted in the hook:

```typescript
// In useKeyboardScroll.ts
scrollTimeoutRef.current = setTimeout(() => {
  scrollToBottom(true);
}, 300); // Adjust timing as needed
```

## Browser Support

- **Modern browsers**: Uses Visual Viewport API for accurate detection
- **Older browsers**: Falls back to window resize events
- **Mobile browsers**: Optimized for iOS Safari, Chrome Mobile, etc.

## Testing

A comprehensive test suite is included (`src/hooks/useKeyboardScroll.test.ts`) that covers:

- Initialization state
- Keyboard open detection
- Keyboard close detection
- Focus state validation
- Threshold handling
- Disabled state

## Debugging

The implementation includes console logging for debugging:

```javascript
console.log('Keyboard opened - scrolling to bottom');
console.log('Keyboard closed - scrolling to bottom');
console.log('Viewport change:', { /* detailed info */ });
```

## Performance Considerations

- Uses `requestAnimationFrame` for smooth scrolling
- Debounced events to prevent excessive scrolling
- Efficient event listener management
- Automatic cleanup on component unmount

## Future Enhancements

Potential improvements:
- Add haptic feedback on keyboard events
- Implement scroll position memory
- Add animation easing options
- Support for different scroll behaviors
- Better handling of landscape/portrait transitions
