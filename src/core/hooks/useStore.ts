import { useState, useEffect, useCallback, useRef } from 'react';
import { Store } from '../state/Store';

/**
 * Hook to subscribe to a store and get its state
 */
export function useStore<T>(store: Store<T>): T {
  const [state, setState] = useState<T>(store.getState());

  useEffect(() => {
    const unsubscribe = store.subscribe(setState);
    return unsubscribe;
  }, [store]);

  return state;
}

/**
 * Hook to subscribe to a specific part of store state
 */
export function useStoreSelector<T, K extends keyof T>(
  store: Store<T>,
  selector: (state: T) => K
): T[K] {
  const [selectedState, setSelectedState] = useState<T[K]>(selector(store.getState()));

  useEffect(() => {
    const unsubscribe = store.subscribe((state) => {
      const newSelectedState = selector(state);
      setSelectedState(newSelectedState);
    });
    return unsubscribe;
  }, [store, selector]);

  return selectedState;
}

/**
 * Hook to get store actions
 */
export function useStoreActions<T extends { getActions(): any }>(store: T) {
  return store.getActions();
}

/**
 * Hook to combine store state and actions
 */
export function useStoreWithActions<T, A>(
  store: Store<T> & { getActions(): A }
): [T, A] {
  const state = useStore(store);
  const actions = useStoreActions(store);
  return [state, actions];
}

/**
 * Hook to subscribe to store changes with custom comparison
 */
export function useStoreWithComparison<T>(
  store: Store<T>,
  comparisonFn?: (prev: T, next: T) => boolean
): T {
  const [state, setState] = useState<T>(store.getState());
  const prevStateRef = useRef<T>(store.getState());

  useEffect(() => {
    const unsubscribe = store.subscribe((newState) => {
      if (comparisonFn) {
        if (!comparisonFn(prevStateRef.current, newState)) {
          prevStateRef.current = newState;
          setState(newState);
        }
      } else {
        setState(newState);
      }
    });
    return unsubscribe;
  }, [store, comparisonFn]);

  return state;
}

/**
 * Hook to subscribe to multiple stores
 */
export function useMultipleStores<T extends Record<string, Store<any>>>(
  stores: T
): { [K in keyof T]: T[K] extends Store<infer U> ? U : never } {
  const [states, setStates] = useState(() => {
    const initialStates: any = {};
    Object.entries(stores).forEach(([key, store]) => {
      initialStates[key] = store.getState();
    });
    return initialStates;
  });

  useEffect(() => {
    const unsubscribes: (() => void)[] = [];

    Object.entries(stores).forEach(([key, store]) => {
      const unsubscribe = store.subscribe((newState) => {
        setStates((prevStates: any) => ({
          ...prevStates,
          [key]: newState,
        }));
      });
      unsubscribes.push(unsubscribe);
    });

    return () => {
      unsubscribes.forEach(unsubscribe => unsubscribe());
    };
  }, [stores]);

  return states;
}

/**
 * Hook to create a memoized selector
 */
export function useMemoizedSelector<T, R>(
  store: Store<T>,
  selector: (state: T) => R,
  deps: any[] = []
): R {
  const memoizedSelector = useCallback(selector, deps);
  return useStoreSelector(store, memoizedSelector);
}

/**
 * Hook to subscribe to store events
 */
export function useStoreEvents<T>(
  store: Store<T>,
  eventName: string,
  callback: (data: any) => void
) {
  useEffect(() => {
    store.on(eventName, callback);
    return () => {
      store.off(eventName, callback);
    };
  }, [store, eventName, callback]);
}

/**
 * Hook to get store with debounced updates
 */
export function useStoreWithDebounce<T>(
  store: Store<T>,
  delay: number = 300
): T {
  const [state, setState] = useState<T>(store.getState());
  const timeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    const unsubscribe = store.subscribe((newState) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      
      timeoutRef.current = setTimeout(() => {
        setState(newState);
      }, delay);
    });

    return () => {
      unsubscribe();
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [store, delay]);

  return state;
}
