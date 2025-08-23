import { useState, useEffect, useRef } from 'react';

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
}: UseTypewriterOptions) => {
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Helper function to calculate dynamic typing speed
  const getTypingDelay = (char: string, prevChar: string = '', index: number) => {
    let delay = speed;
    
    if (variableSpeed) {
      // Faster for common letters, slower for complex ones
      if (/[aeioutnsr]/.test(char.toLowerCase())) delay *= 0.7; // vowels and common consonants
      if (/[qxzj]/.test(char.toLowerCase())) delay *= 1.5; // rare letters
      if (/[A-Z]/.test(char)) delay *= 1.2; // capitals
      if (/\d/.test(char)) delay *= 1.3; // numbers
    }

    if (naturalPauses) {
      // Add natural pauses at punctuation
      if (/[.!?]/.test(prevChar)) delay += 300; // sentence endings
      if (/[,;:]/.test(prevChar)) delay += 150; // clause separators
      if (/[-—]/.test(prevChar)) delay += 100; // dashes
      if (char === ' ' && /[.!?]/.test(prevChar)) delay += 200; // space after sentence
    }

    // Add slight random variation for more natural feel
    if (variableSpeed) {
      delay += (Math.random() - 0.5) * speed * 0.3;
    }

    return Math.max(delay, 10); // minimum 10ms
  };

  // Helper function to get next chunk (character or word)
  const getNextChunk = (text: string, index: number) => {
    if (!wordByWord) {
      return { chunk: text[index], nextIndex: index + 1 };
    }

    // Word-by-word logic
    if (index >= text.length) return { chunk: '', nextIndex: index };
    
    let endIndex = index;
    // If current char is space, just return the space
    if (text[index] === ' ') {
      return { chunk: ' ', nextIndex: index + 1 };
    }
    
    // Find end of current word
    while (endIndex < text.length && text[endIndex] !== ' ') {
      endIndex++;
    }
    
    return { 
      chunk: text.substring(index, endIndex), 
      nextIndex: endIndex 
    };
  };

  useEffect(() => {
    // If typewriter is disabled, show full text immediately
    if (!enabled) {
      setDisplayedText(text);
      setIsComplete(true);
      setIsTyping(false);
      setCurrentIndex(text.length);
      return;
    }

    // Reset state when text changes
    setDisplayedText('');
    setIsComplete(false);
    setIsTyping(false);
    setCurrentIndex(0);

    // Clear any existing timers
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    if (!text) return;

    // Start typing after delay
    timeoutRef.current = setTimeout(() => {
      setIsTyping(true);
      
      const typeNextChunk = (index: number) => {
        if (index >= text.length) {
          // Typing complete
          setIsTyping(false);
          setIsComplete(true);
          if (onComplete) onComplete();
          return;
        }

        const { chunk, nextIndex } = getNextChunk(text, index);
        const newDisplayed = text.substring(0, nextIndex);
        
        setDisplayedText(newDisplayed);
        setCurrentIndex(nextIndex);

        // Trigger scroll callback if provided
        if (onCharacterTyped) {
          onCharacterTyped();
        }

        // Calculate delay for next chunk
        const prevChar = index > 0 ? text[index - 1] : '';
        const currentChar = text[index];
        const delay = getTypingDelay(currentChar, prevChar, index);

        timeoutRef.current = setTimeout(() => typeNextChunk(nextIndex), delay);
      };

      typeNextChunk(0);
    }, startDelay);

    // Cleanup function
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [text, speed, startDelay, enabled, onComplete, onCharacterTyped, variableSpeed, wordByWord, naturalPauses]);

  // Function to skip to end (useful for user interactions)
  const skipToEnd = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setDisplayedText(text);
    setIsTyping(false);
    setIsComplete(true);
    if (onComplete) onComplete();
  };

  return {
    displayedText,
    isTyping,
    isComplete,
    skipToEnd,
    currentIndex,
    progress: text.length > 0 ? currentIndex / text.length : 0,
  };
};
