import { useState, useEffect, useRef, useCallback } from 'react';

interface UseTypewriterOptions {
  text: string;
  speed?: number; // base milliseconds between characters
  startDelay?: number; // delay before starting
  onComplete?: () => void;
  onCharacterTyped?: () => void; // callback for each character typed (for scrolling)
  enabled?: boolean; // whether to enable typewriter effect
  variableSpeed?: boolean; // enable natural typing variations
  wordByWord?: boolean; // type word by word instead of character by character
  naturalPauses?: boolean; // add pauses at punctuation
  chunkSize?: number; // number of characters to type at once for large messages
  maxSpeed?: number; // maximum speed for large messages
}

export const useTypewriter = ({
  text,
  speed = 30,
  startDelay = 0,
  onComplete,
  onCharacterTyped,
  enabled = true,
  variableSpeed = true,
  wordByWord = false,
  naturalPauses = true,
  chunkSize = 3, // Default chunk size for better performance
  maxSpeed = 10, // Maximum speed for large messages
}: UseTypewriterOptions) => {
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const intervalRef = useRef<number | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Performance optimization: Determine optimal chunk size based on text length
  const getOptimalChunkSize = useCallback((textLength: number) => {
    if (textLength > 1000) return 8; // Very large messages
    if (textLength > 500) return 5;  // Large messages
    if (textLength > 200) return 3;  // Medium messages
    return 1; // Small messages - character by character
  }, []);

  // Performance optimization: Determine optimal speed based on text length
  const getOptimalSpeed = useCallback((textLength: number, baseSpeed: number) => {
    if (textLength > 1000) return Math.min(baseSpeed * 0.3, maxSpeed);
    if (textLength > 500) return Math.min(baseSpeed * 0.5, maxSpeed * 1.5);
    if (textLength > 200) return Math.min(baseSpeed * 0.7, maxSpeed * 2);
    return baseSpeed;
  }, [maxSpeed]);

  // Helper function to calculate dynamic typing speed (optimized)
  const getTypingDelay = useCallback((char: string, prevChar: string = '', index: number, textLength: number) => {
    let delay = getOptimalSpeed(textLength, speed);
    
    if (variableSpeed && textLength < 500) { // Only apply variable speed for smaller texts
      // Faster for common letters, slower for complex ones
      if (/[aeioutnsr]/.test(char.toLowerCase())) delay *= 0.7; // vowels and common consonants
      if (/[qxzj]/.test(char.toLowerCase())) delay *= 1.5; // rare letters
      if (/[A-Z]/.test(char)) delay *= 1.2; // capitals
      if (/\d/.test(char)) delay *= 1.3; // numbers
    }

    if (naturalPauses && textLength < 500) { // Only apply natural pauses for smaller texts
      // Add natural pauses at punctuation
      if (/[.!?]/.test(prevChar)) delay += 300; // sentence endings
      if (/[,;:]/.test(prevChar)) delay += 150; // clause separators
      if (/[-—]/.test(prevChar)) delay += 100; // dashes
      if (char === ' ' && /[.!?]/.test(prevChar)) delay += 200; // space after sentence
    }

    // Add slight random variation for more natural feel (only for smaller texts)
    if (variableSpeed && textLength < 500) {
      delay += (Math.random() - 0.5) * speed * 0.3;
    }

    return Math.max(delay, 5); // minimum 5ms for better performance
  }, [speed, variableSpeed, naturalPauses, getOptimalSpeed]);

  // Helper function to get next chunk (optimized for large messages)
  const getNextChunk = useCallback((text: string, index: number) => {
    const textLength = text.length;
    const optimalChunkSize = getOptimalChunkSize(textLength);
    
    if (wordByWord && textLength < 500) {
      // Word by word typing for smaller texts
      const nextSpaceIndex = text.indexOf(' ', index);
      const endIndex = nextSpaceIndex !== -1 ? nextSpaceIndex + 1 : text.length;
      return {
        chunk: text.substring(index, endIndex),
        nextIndex: endIndex
      };
    } else {
      // Chunk-based typing for better performance
      const endIndex = Math.min(index + optimalChunkSize, text.length);
      return {
        chunk: text.substring(index, endIndex),
        nextIndex: endIndex
      };
    }
  }, [wordByWord, getOptimalChunkSize]);

  // Optimized typing function using requestAnimationFrame for better performance
  const typeNextChunk = useCallback((index: number) => {
    if (index >= text.length) {
      // Typing complete
      setIsTyping(false);
      setIsComplete(true);
      if (onComplete) onComplete();
      return;
    }

    const { chunk, nextIndex } = getNextChunk(text, index);
    const newDisplayed = text.substring(0, nextIndex);
    
    // Use requestAnimationFrame for smoother updates
    animationFrameRef.current = requestAnimationFrame(() => {
      setDisplayedText(newDisplayed);
      setCurrentIndex(nextIndex);

      // Trigger scroll callback if provided (throttled for large messages)
      if (onCharacterTyped && text.length < 500) {
        onCharacterTyped();
      } else if (onCharacterTyped && nextIndex % 10 === 0) {
        // Throttle scroll updates for large messages
        onCharacterTyped();
      }

      // Calculate delay for next chunk
      const prevChar = index > 0 ? text[index - 1] : '';
      const currentChar = text[index];
      const delay = getTypingDelay(currentChar, prevChar, index, text.length);

      timeoutRef.current = setTimeout(() => typeNextChunk(nextIndex), delay);
    });
  }, [text, getNextChunk, onComplete, onCharacterTyped, getTypingDelay]);

  useEffect(() => {
    // If typewriter is disabled, show full text immediately
    if (!enabled) {
      setDisplayedText(text);
      setIsTyping(false);
      setIsComplete(true);
      return;
    }

    if (!text) return;

    // Reset state for new text
    setDisplayedText('');
    setIsTyping(false);
    setIsComplete(false);
    setCurrentIndex(0);

    // Clear any existing timeouts and animations
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);

    // Start typing after delay
    timeoutRef.current = setTimeout(() => {
      setIsTyping(true);
      typeNextChunk(0);
    }, startDelay);

    // Cleanup function
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [text, speed, startDelay, enabled, onComplete, onCharacterTyped, variableSpeed, wordByWord, naturalPauses, typeNextChunk]);

  // Function to skip to end (useful for user interactions)
  const skipToEnd = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    setDisplayedText(text);
    setIsTyping(false);
    setIsComplete(true);
    if (onComplete) onComplete();
  }, [text, onComplete]);

  return {
    displayedText,
    isTyping,
    isComplete,
    skipToEnd,
    currentIndex,
    progress: text.length > 0 ? currentIndex / text.length : 0,
  };
};
