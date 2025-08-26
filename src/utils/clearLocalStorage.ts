import { chatDatabase } from '../core/storage/ChatDatabase';

/**
 * Utility to clear localStorage chat data
 * Use this to clean up localStorage when switching to IndexedDB
 */

export const clearLocalStorageChatData = (): void => {
  try {
    // Clear chat store data
    localStorage.removeItem('chat_store');
    
    console.log('✅ localStorage chat data cleared');
    console.log('📊 Chat data will now be stored in IndexedDB');
  } catch (error) {
    console.error('❌ Failed to clear localStorage:', error);
  }
};

/**
 * Utility to clear IndexedDB chat data
 * Use this to reset IndexedDB during development
 */
export const clearIndexedDBChatData = async (): Promise<void> => {
  try {
    await chatDatabase.initialize();
    await chatDatabase.clearAll();
    console.log('✅ IndexedDB chat data cleared');
  } catch (error) {
    console.error('❌ Failed to clear IndexedDB:', error);
  }
};

// Auto-clear on import (for development)
if (typeof window !== 'undefined') {
  // Only clear if we're in development mode
  if (import.meta.env.DEV) {
    console.log('🧹 Development mode: Clearing localStorage chat data...');
    clearLocalStorageChatData();
  }
}

// Make it available in browser console
if (typeof window !== 'undefined') {
  (window as any).clearChatLocalStorage = clearLocalStorageChatData;
  (window as any).clearChatIndexedDB = clearIndexedDBChatData;
  
  console.log(`
🧹 Chat Data Cleanup Utilities Available!

To clear localStorage chat data:
   clearChatLocalStorage()

To clear IndexedDB chat data:
   clearChatIndexedDB()

To clear both:
   clearChatLocalStorage(); clearChatIndexedDB()

Chat data will now be stored in IndexedDB.
  `);
}
