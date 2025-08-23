import React, { useState, useEffect, useRef } from 'react';
import logo from '../../assets/unicommerce.svg';

interface ProcessingMessageProps {
  isProcessing: boolean;
}

const ProcessingMessage: React.FC<ProcessingMessageProps> = ({ isProcessing }) => {
  const [isVisible, setIsVisible] = useState(false);
  const fadeOutTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Clear any existing timeout
    if (fadeOutTimeoutRef.current) {
      clearTimeout(fadeOutTimeoutRef.current);
    }

    if (isProcessing) {
      setIsVisible(true);
    } else {
      // Hide immediately when processing stops
      setIsVisible(false);
    }

    // Cleanup on unmount
    return () => {
      if (fadeOutTimeoutRef.current) {
        clearTimeout(fadeOutTimeoutRef.current);
      }
    };
  }, [isProcessing]);

  if (!isVisible) return null;

  return (
    <div className={`mb-3 sm:mb-4 flex justify-start ${isProcessing ? 'animate-fadeIn' : 'animate-fadeOut'}`}>
      {/* Bot Avatar - Simple, no animations */}
      <div className="flex-shrink-0 mr-2 sm:mr-3">
        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-200">
          <img src={logo} alt="Unicommerce AI" className="w-5 h-5 sm:w-6 sm:h-6" />
        </div>
      </div>

      {/* Processing Message Bubble */}
      <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl px-3 py-2 sm:px-4 sm:py-3 bg-white text-slate-700 rounded-bl-md border border-slate-200 shadow-md">
        <div className="text-sm sm:text-base leading-relaxed h-[24px] flex items-center">
          {/* Typing Dots Animation */}
          <div className="flex space-x-1">
            <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProcessingMessage;
