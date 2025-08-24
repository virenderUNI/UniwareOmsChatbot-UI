/**
 * Utility functions for creating beautiful display names from various input sources
 */

/**
 * Beautifies a username by parsing it from an email address or other formats
 * @param input - The input string (email, username, etc.)
 * @returns A beautified display name
 */
export const beautifyDisplayName = (input: string | null | undefined): string => {
  if (!input || typeof input !== 'string') {
    return 'Guest User';
  }

  const trimmedInput = input.trim();
  
  if (trimmedInput === '') {
    return 'Guest User';
  }

  // If it's an email address, extract the username part
  if (isValidEmail(trimmedInput)) {
    return extractNameFromEmail(trimmedInput);
  }

  // If it's already a name-like string, beautify it
  return beautifyName(trimmedInput);
};

/**
 * Extracts and beautifies a name from an email address
 * @param email - The email address
 * @returns A beautified display name
 */
export const extractNameFromEmail = (email: string): string => {
  try {
    // Extract the part before @
    const username = email.split('@')[0];
    
    if (!username) {
      return 'Guest User';
    }

    // Handle common email patterns
    return beautifyName(username);
  } catch (error) {
    console.warn('Failed to extract name from email:', email, error);
    return 'Guest User';
  }
};

/**
 * Beautifies a name string by handling various formats
 * @param name - The name string to beautify
 * @returns A beautified display name
 */
export const beautifyName = (name: string): string => {
  try {
    if (!name || typeof name !== 'string') {
      return 'Guest User';
    }

    let processedName = name.trim();

    // Handle empty string
    if (processedName === '') {
      return 'Guest User';
    }

    // Remove common email suffixes and prefixes
    processedName = processedName
      .replace(/^[0-9]+\./, '') // Remove leading numbers with dots
      .replace(/^[0-9]+/, '') // Remove leading numbers
      .replace(/\.+$/, '') // Remove trailing dots
      .replace(/^\.+/, '') // Remove leading dots
      .replace(/[._-]+/g, ' ') // Replace dots, underscores, hyphens with spaces
      .replace(/\s+/g, ' ') // Replace multiple spaces with single space
      .replace(/[0-9]+$/, '') // Remove trailing numbers
      .trim();

    // Handle empty string after processing
    if (processedName === '') {
      return 'Guest User';
    }

    // Handle single character
    if (processedName.length === 1) {
      return processedName.toUpperCase();
    }

    // Handle all caps (like JOHN.DOE)
    if (processedName === processedName.toUpperCase() && processedName.length > 1) {
      return processedName
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
    }

    // Handle camelCase or PascalCase
    if (/^[a-z][a-zA-Z]*$/.test(processedName) || /^[A-Z][a-zA-Z]*$/.test(processedName)) {
      // Split camelCase
      const words = processedName
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, str => str.toUpperCase())
        .trim();
      
      return words
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
    }

    // Handle snake_case or kebab-case
    if (processedName.includes('_') || processedName.includes('-')) {
      return processedName
        .split(/[_-]/)
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
    }

    // Handle mixed case with proper capitalization
    return processedName
      .split(' ')
      .map(word => {
        if (word.length === 0) return word;
        if (word.length === 1) return word.toUpperCase();
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      })
      .join(' ');
  } catch (error) {
    console.warn('Failed to beautify name:', name, error);
    return 'Guest User';
  }
};

/**
 * Validates if a string is a valid email address
 * @param email - The string to validate
 * @returns True if it's a valid email address
 */
export const isValidEmail = (email: string): boolean => {
  if (!email || typeof email !== 'string') {
    return false;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
};

/**
 * Creates a fallback display name when no user information is available
 * @param userId - Optional user ID for generating a fallback
 * @returns A fallback display name
 */
export const createFallbackDisplayName = (userId?: string | null): string => {
  if (userId && typeof userId === 'string' && userId.trim() !== '') {
    return beautifyName(userId);
  }
  
  return 'Guest User';
};

/**
 * Gets the display name from various user data sources with fallback
 * @param userData - Object containing potential user information
 * @returns A beautified display name
 */
export const getDisplayName = (userData: {
  userName?: string | null;
  userId?: string | null;
  email?: string | null;
  displayName?: string | null;
  name?: string | null;
}): string => {
  // Try different fields in order of preference
  const candidates = [
    userData.displayName,
    userData.name,
    userData.userName,
    userData.email,
    userData.userId
  ];

  for (const candidate of candidates) {
    if (candidate && typeof candidate === 'string' && candidate.trim() !== '') {
      const beautified = beautifyDisplayName(candidate);
      if (beautified !== 'Guest User') {
        return beautified;
      }
    }
  }

  return 'Guest User';
};

/**
 * Extracts initials from a display name
 * @param displayName - The display name to extract initials from
 * @returns A string containing 1-2 initials (uppercase)
 */
export const getInitials = (displayName: string | null | undefined): string => {
  if (!displayName || typeof displayName !== 'string') {
    return 'G';
  }

  const trimmedName = displayName.trim();
  
  if (trimmedName === '') {
    return 'G';
  }

  // Split by spaces and get first letters
  const words = trimmedName.split(' ').filter(word => word.length > 0);
  
  if (words.length === 0) {
    return 'G';
  }
  
  if (words.length === 1) {
    // Single word - return first letter
    return words[0].charAt(0).toUpperCase();
  }
  
  // Multiple words - return first letter of first and last word
  const firstInitial = words[0].charAt(0).toUpperCase();
  const lastInitial = words[words.length - 1].charAt(0).toUpperCase();
  
  return firstInitial + lastInitial;
};
