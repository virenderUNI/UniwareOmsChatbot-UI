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
