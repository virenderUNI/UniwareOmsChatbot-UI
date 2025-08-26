// Simple EventEmitter implementation for browser environment
class EventEmitter {
  private events: { [key: string]: Function[] } = {};

  on(event: string, listener: Function): void {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(listener);
  }

  off(event: string, listener: Function): void {
    if (!this.events[event]) return;
    this.events[event] = this.events[event].filter(l => l !== listener);
  }

  emit(event: string, ...args: any[]): void {
    if (!this.events[event]) return;
    this.events[event].forEach(listener => listener(...args));
  }
}

export interface StoreConfig {
  name: string;
  initialState: any;
  persist?: boolean;
  storageKey?: string;
}

export class Store<T = any> extends EventEmitter {
  private state: T;
  private name: string;
  private persist: boolean;
  private storageKey: string;
  private subscribers: Set<(state: T) => void> = new Set();
  private initialState: T;

  constructor(config: StoreConfig) {
    super();
    this.name = config.name;
    this.persist = config.persist || false;
    this.storageKey = config.storageKey || `store_${config.name}`;
    this.initialState = config.initialState;
    
    // Initialize state
    if (this.persist) {
      this.state = this.loadFromStorage() || config.initialState;
      // Listen for storage changes from other tabs
      this.setupStorageListener();
    } else {
      this.state = config.initialState;
    }
  }

  /**
   * Get current state
   */
  getState(): T {
    return this.state;
  }

  /**
   * Set state (replace entire state)
   */
  setState(newState: T): void {
    const prevState = this.state;
    this.state = newState;
    
    this.notifySubscribers();
    this.emit('stateChanged', { prevState, newState });
    
    if (this.persist) {
      this.saveToStorage();
    }
  }

  /**
   * Update state (merge with existing state)
   */
  updateState(updates: Partial<T>): void {
    const prevState = this.state;
    this.state = { ...this.state, ...updates };
    
    this.notifySubscribers();
    this.emit('stateChanged', { prevState, newState: this.state });
    
    if (this.persist) {
      this.saveToStorage();
    }
  }

  /**
   * Subscribe to state changes
   */
  subscribe(callback: (state: T) => void): () => void {
    this.subscribers.add(callback);
    
    // Return unsubscribe function
    return () => {
      this.subscribers.delete(callback);
    };
  }

  /**
   * Subscribe to specific state changes
   */
  subscribeTo<K extends keyof T>(
    key: K,
    callback: (value: T[K]) => void
  ): () => void {
    const unsubscribe = this.subscribe((state) => {
      callback(state[key]);
    });
    
    return unsubscribe;
  }

  /**
   * Reset state to initial value
   */
  reset(): void {
    // Reset to the initial state that was passed to constructor
    this.setState(this.initialState);
  }

  /**
   * Clear persisted data
   */
  clear(): void {
    if (this.persist) {
      localStorage.removeItem(this.storageKey);
    }
    this.reset();
  }

  /**
   * Refresh state from localStorage (useful for checking stale state)
   */
  refreshFromStorage(): void {
    if (this.persist) {
      const storedState = this.loadFromStorage();
      if (storedState && JSON.stringify(storedState) !== JSON.stringify(this.state)) {
        const prevState = this.state;
        this.state = storedState;
        
        this.notifySubscribers();
        this.emit('stateChanged', { prevState, newState: this.state });
        
        console.log(`Store ${this.name} refreshed from storage`);
      }
    }
  }

  /**
   * Check if current state matches localStorage
   */
  isStateStale(): boolean {
    if (!this.persist) return false;
    
    const storedState = this.loadFromStorage();
    return storedState ? JSON.stringify(storedState) !== JSON.stringify(this.state) : false;
  }

  /**
   * Get state snapshot
   */
  getSnapshot(): T {
    return JSON.parse(JSON.stringify(this.state));
  }

  /**
   * Check if state has changed
   */
  hasChanged(newState: T): boolean {
    return JSON.stringify(this.state) !== JSON.stringify(newState);
  }

  // Private methods
  private notifySubscribers(): void {
    this.subscribers.forEach(callback => {
      try {
        callback(this.state);
      } catch (error) {
        console.error(`Error in store subscriber for ${this.name}:`, error);
      }
    });
  }

  private saveToStorage(): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.state));
    } catch (error) {
      console.error(`Failed to save state to storage for ${this.name}:`, error);
    }
  }

  private loadFromStorage(): T | null {
    try {
      const stored = localStorage.getItem(this.storageKey);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error(`Failed to load state from storage for ${this.name}:`, error);
      return null;
    }
  }

  private setupStorageListener(): void {
    // Listen for storage changes from other tabs
    window.addEventListener('storage', (event) => {
      if (event.key === this.storageKey && event.newValue !== null) {
        try {
          const newState = JSON.parse(event.newValue);
          const prevState = this.state;
          this.state = newState;
          
          // Notify subscribers about the change
          this.notifySubscribers();
          this.emit('stateChanged', { prevState, newState });
          
          console.log(`Store ${this.name} updated from storage event`);
        } catch (error) {
          console.error(`Failed to parse storage event for ${this.name}:`, error);
        }
      } else if (event.key === this.storageKey && event.newValue === null) {
        // Storage was cleared (logout in another tab)
        const prevState = this.state;
        this.state = this.initialState;
        
        this.notifySubscribers();
        this.emit('stateChanged', { prevState, newState: this.state });
        
        console.log(`Store ${this.name} cleared from storage event`);
      }
    });
  }


}

// Store manager for multiple stores
export class StoreManager {
  private stores: Map<string, Store> = new Map();

  /**
   * Create a new store
   */
  createStore<T>(config: StoreConfig): Store<T> {
    const store = new Store<T>(config);
    this.stores.set(config.name, store);
    return store;
  }

  /**
   * Get a store by name
   */
  getStore<T>(name: string): Store<T> | undefined {
    return this.stores.get(name) as Store<T>;
  }

  /**
   * Remove a store
   */
  removeStore(name: string): boolean {
    return this.stores.delete(name);
  }

  /**
   * Get all store names
   */
  getStoreNames(): string[] {
    return Array.from(this.stores.keys());
  }

  /**
   * Clear all stores
   */
  clearAll(): void {
    this.stores.forEach(store => store.clear());
    this.stores.clear();
  }

  /**
   * Reset all stores
   */
  resetAll(): void {
    this.stores.forEach(store => store.reset());
  }
}

// Global store manager instance
export const storeManager = new StoreManager();
