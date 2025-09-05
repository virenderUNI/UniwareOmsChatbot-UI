import { renderHook, act } from '@testing-library/react';
import { useKeyboardScroll } from './useKeyboardScroll';

// Mock the visual viewport API
const mockVisualViewport = {
  height: 800,
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
};

// Mock window properties
Object.defineProperty(window, 'visualViewport', {
  value: mockVisualViewport,
  writable: true,
});

Object.defineProperty(window, 'innerHeight', {
  value: 800,
  writable: true,
});

// Mock document.activeElement
Object.defineProperty(document, 'activeElement', {
  value: null,
  writable: true,
});

describe('useKeyboardScroll', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset mock values
    (window as any).innerHeight = 800;
    (window as any).visualViewport.height = 800;
    document.activeElement = null;
  });

  it('should initialize without keyboard open', () => {
    const mockScrollToBottom = jest.fn();
    
    const { result } = renderHook(() => 
      useKeyboardScroll({
        enabled: true,
        scrollToBottom: mockScrollToBottom,
        threshold: 150,
      })
    );

    expect(result.current.isKeyboardOpen()).toBe(false);
  });

  it('should detect keyboard opening when viewport height decreases', () => {
    const mockScrollToBottom = jest.fn();
    
    // Mock textarea as active element
    const mockTextarea = document.createElement('textarea');
    document.activeElement = mockTextarea;
    
    const { result } = renderHook(() => 
      useKeyboardScroll({
        enabled: true,
        scrollToBottom: mockScrollToBottom,
        threshold: 150,
      })
    );

    // Simulate keyboard opening by reducing viewport height
    act(() => {
      (window as any).visualViewport.height = 500; // 300px difference
      const resizeEvent = new Event('resize');
      window.visualViewport?.addEventListener.mock.calls[0]?.[1]?.(resizeEvent);
    });

    // Wait for the timeout
    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(result.current.isKeyboardOpen()).toBe(true);
    expect(mockScrollToBottom).toHaveBeenCalledWith(true);
  });

  it('should detect keyboard closing when viewport height increases', () => {
    const mockScrollToBottom = jest.fn();
    
    // Mock textarea as active element
    const mockTextarea = document.createElement('textarea');
    document.activeElement = mockTextarea;
    
    const { result } = renderHook(() => 
      useKeyboardScroll({
        enabled: true,
        scrollToBottom: mockScrollToBottom,
        threshold: 150,
      })
    );

    // First, open keyboard
    act(() => {
      (window as any).visualViewport.height = 500;
      const resizeEvent = new Event('resize');
      window.visualViewport?.addEventListener.mock.calls[0]?.[1]?.(resizeEvent);
    });

    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(result.current.isKeyboardOpen()).toBe(true);

    // Then close keyboard
    act(() => {
      (window as any).visualViewport.height = 800;
      const resizeEvent = new Event('resize');
      window.visualViewport?.addEventListener.mock.calls[0]?.[1]?.(resizeEvent);
    });

    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(result.current.isKeyboardOpen()).toBe(false);
    expect(mockScrollToBottom).toHaveBeenCalledTimes(2); // Once for open, once for close
  });

  it('should not scroll when textarea is not focused', () => {
    const mockScrollToBottom = jest.fn();
    
    // No active element (textarea not focused)
    document.activeElement = null;
    
    const { result } = renderHook(() => 
      useKeyboardScroll({
        enabled: true,
        scrollToBottom: mockScrollToBottom,
        threshold: 150,
      })
    );

    // Simulate keyboard opening
    act(() => {
      (window as any).visualViewport.height = 500;
      const resizeEvent = new Event('resize');
      window.visualViewport?.addEventListener.mock.calls[0]?.[1]?.(resizeEvent);
    });

    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(result.current.isKeyboardOpen()).toBe(false);
    expect(mockScrollToBottom).not.toHaveBeenCalled();
  });

  it('should not trigger when disabled', () => {
    const mockScrollToBottom = jest.fn();
    
    const mockTextarea = document.createElement('textarea');
    document.activeElement = mockTextarea;
    
    const { result } = renderHook(() => 
      useKeyboardScroll({
        enabled: false,
        scrollToBottom: mockScrollToBottom,
        threshold: 150,
      })
    );

    // Simulate keyboard opening
    act(() => {
      (window as any).visualViewport.height = 500;
      const resizeEvent = new Event('resize');
      window.visualViewport?.addEventListener.mock.calls[0]?.[1]?.(resizeEvent);
    });

    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(result.current.isKeyboardOpen()).toBe(false);
    expect(mockScrollToBottom).not.toHaveBeenCalled();
  });

  it('should handle threshold correctly', () => {
    const mockScrollToBottom = jest.fn();
    
    const mockTextarea = document.createElement('textarea');
    document.activeElement = mockTextarea;
    
    const { result } = renderHook(() => 
      useKeyboardScroll({
        enabled: true,
        scrollToBottom: mockScrollToBottom,
        threshold: 200, // Higher threshold
      })
    );

    // Simulate small viewport change (less than threshold)
    act(() => {
      (window as any).visualViewport.height = 650; // Only 150px difference
      const resizeEvent = new Event('resize');
      window.visualViewport?.addEventListener.mock.calls[0]?.[1]?.(resizeEvent);
    });

    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(result.current.isKeyboardOpen()).toBe(false);
    expect(mockScrollToBottom).not.toHaveBeenCalled();
  });
});
