/**
 * Formats a timestamp for chat messages with smart relative formatting
 * - Today: Shows only time (e.g., "2:30 PM")
 * - Yesterday: Shows "Yesterday 2:30 PM"
 * - This week: Shows day and time (e.g., "Mon 2:30 PM")
 * - Older: Shows date and time (e.g., "Jan 15 2:30 PM")
 */
export const formatTimestamp = (timestamp: Date): string => {
  const now = new Date();
  const messageDate = new Date(timestamp);
  
  // Reset time to start of day for accurate day comparison
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const messageDateOnly = new Date(messageDate.getFullYear(), messageDate.getMonth(), messageDate.getDate());
  
  const diffInMilliseconds = today.getTime() - messageDateOnly.getTime();
  const diffInDays = Math.floor(diffInMilliseconds / (1000 * 60 * 60 * 24));

  const timeString = messageDate.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (diffInDays === 0) {
    // Today - show only time
    return timeString;
  } else if (diffInDays === 1) {
    // Yesterday
    return `Yesterday ${timeString}`;
  } else if (diffInDays < 7) {
    // This week - show day name and time
    const dayName = messageDate.toLocaleDateString([], { weekday: 'short' });
    return `${dayName} ${timeString}`;
  } else if (diffInDays < 365) {
    // This year - show month, day and time
    const monthDay = messageDate.toLocaleDateString([], { 
      month: 'short', 
      day: 'numeric' 
    });
    return `${monthDay} ${timeString}`;
  } else {
    // More than a year - show year, month, day and time
    const fullDate = messageDate.toLocaleDateString([], { 
      year: 'numeric',
      month: 'short', 
      day: 'numeric' 
    });
    return `${fullDate} ${timeString}`;
  }
};

/**
 * Parse timestamp from API response
 * Handles different formats:
 * - Unix timestamp (number as string): "1756033283108"
 * - Formatted string: "Generated at 13:41"
 * - ISO string: "2024-01-23T10:30:00Z"
 */
export function parseApiTimestamp(timestamp: string | null): string | null {
  if (!timestamp) return null;
  
  try {
    // Check if it's a Unix timestamp (numeric string)
    if (/^\d+$/.test(timestamp)) {
      return new Date(parseInt(timestamp)).toLocaleTimeString();
    }
    
    // Check if it's already a formatted string like "Generated at 13:41"
    if (timestamp.includes('Generated at') || timestamp.includes('Last updated')) {
      return timestamp;
    }
    
    // Try parsing as ISO string or other date format
    const date = new Date(timestamp);
    if (!isNaN(date.getTime())) {
      return date.toLocaleTimeString();
    }
    
    // If all else fails, return the original string
    return timestamp;
  } catch (error) {
    console.warn('Failed to parse timestamp:', timestamp, error);
    return timestamp;
  }
}
