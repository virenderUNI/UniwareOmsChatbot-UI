import React, { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  disabled: boolean;
  hasMessages?: boolean; // Add prop to track if messages exist
  disabledReason?: 'facility' | 'auth' | 'chat' | 'sending'; // Reason for being disabled
  onFocusChange?: (isFocused: boolean) => void; // Callback for focus state changes
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, disabled, hasMessages = false, disabledReason, onFocusChange }) => {
  const [message, setMessage] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Suggested text options
  const suggestedTexts = [
    "Generate invoice",
    "Create shipping label",
    "Check pending orders",
    "Show order status",
    "Daily report"
  ];

  const handleSuggestedTextClick = (suggestedText: string) => {
    if (!disabled) {
      onSendMessage(suggestedText);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
      onSendMessage(message);
      setMessage('');
      // Reset textarea height
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
      // Blur to hide keyboard on mobile
      textareaRef.current?.blur();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = scrollHeight + 'px';
    }
  }, [message]);

  // Handle focus state changes and notify parent
  useEffect(() => {
    if (onFocusChange) {
      onFocusChange(isFocused);
    }
  }, [isFocused, onFocusChange]);

  // Auto-resize textarea on keyboard show/hide
  useEffect(() => {
    const handleResize = () => {
      // Force textarea resize when keyboard appears/disappears
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        const scrollHeight = textareaRef.current.scrollHeight;
        textareaRef.current.style.height = scrollHeight + 'px';
      }
    };

    window.addEventListener('resize', handleResize);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleResize);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleResize);
      }
    };
  }, []);

  return (
    <div className={`transition-all duration-300 ${hasMessages ? 'pb-0' : 'pb-0'} flex-shrink-0`}>
      {/* Suggested Text Buttons - More elegant design */}
      {!hasMessages && (
        <div className="mb-3">
          <div className="bg-white rounded-xl border border-slate-200 shadow-lg p-3 space-y-3">
            {/* Quick suggestions label - now inside the container */}
            <div className="flex items-center gap-2 px-1">
              <div className="w-1 h-1 rounded-full bg-gradient-to-r from-[#00547a] to-[#0066cc]"></div>
              <p className="text-xs text-slate-600 font-medium">Quick suggestions</p>
              <div className="flex-1 h-px bg-slate-200"></div>
            </div>
            
            {/* Suggestion buttons */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5">
              {suggestedTexts.map((suggestedText, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestedTextClick(suggestedText)}
                  disabled={disabled}
                  className="group relative overflow-hidden px-2.5 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 hover:border-[#00547a]/30 hover:text-[#00547a] hover:shadow-lg hover:shadow-[#00547a]/10 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] touch-manipulation font-medium min-h-[40px] flex items-center justify-center"
                  style={{ WebkitTapHighlightColor: 'transparent' }}
                >
                  <span className="relative z-10 flex items-center gap-1.5">
                    {disabled ? (
                      <span className="text-[10px] opacity-70">⏳</span>
                    ) : (
                      <span className="text-[10px] opacity-70">✨</span>
                    )}
                    <span className="truncate">{suggestedText}</span>
                  </span>
                  {/* Removed gradient overlay */}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modern Floating Input Form */}
      <div className={`relative flex-shrink-0 ${hasMessages ? '-mt-1 sm:mt-0' : 'mt-1'}`}>
        {/* Enhanced shadow layers for depth */}
        <div className={`absolute inset-0 transition-all duration-500 ${
          hasMessages 
            ? 'rounded-2xl shadow-2xl shadow-slate-900/20' 
            : 'rounded-xl shadow-lg shadow-slate-900/10'
        } ${
          isFocused 
            ? 'shadow-2xl shadow-[#00547a]/25 scale-[1.02]' 
            : 'hover:shadow-xl hover:shadow-slate-900/20'
        }`}></div>
        
        {/* Secondary glow effect */}
        <div className={`absolute inset-0 transition-all duration-500 ${
          hasMessages ? 'rounded-2xl' : 'rounded-xl'
        } ${
          isFocused 
            ? 'shadow-2xl shadow-[#00547a]/15 blur-xl scale-[1.05] opacity-60' 
            : 'opacity-0'
        }`}></div>
        
        <form
          onSubmit={handleSubmit}
          className={`group relative overflow-hidden border-0 transition-all duration-300 ${
            hasMessages 
              ? 'rounded-2xl bg-white' 
              : 'rounded-xl bg-white'
          } ${
            isFocused 
              ? 'bg-white transform translate-y-[-2px] shadow-[0_8px_30px_rgb(0,0,0,0.12)]' 
              : 'shadow-[0_4px_20px_rgb(0,0,0,0.08)] hover:transform hover:translate-y-[-1px] hover:shadow-[0_6px_25px_rgb(0,0,0,0.10)]'
          }`}
        >
          {/* Removed glass effect overlays */}
          
          <div className="relative flex items-center gap-2 py-2 px-3">
            {/* Text Input Container */}
            <div className="flex-1 min-w-0">
              <textarea
                ref={textareaRef}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                placeholder={
                  disabled 
                    ? (disabledReason === 'facility' 
                        ? "Loading facility..." 
                        : disabledReason === 'auth' 
                        ? "Please log in..." 
                        : disabledReason === 'chat' 
                        ? "Initializing chat..." 
                        : disabledReason === 'sending' 
                        ? "Sending message..." 
                        : "Please wait...")
                    : (hasMessages ? "Continue the conversation..." : "Ask me anything about your orders, inventory, or reports...")
                }
                className="w-full min-h-[40px] max-h-32 text-sm sm:text-base border-0 bg-white resize-none focus:outline-none focus:ring-0 placeholder-slate-400 text-slate-800 font-normal leading-6 touch-manipulation transition-colors duration-200 py-1"
                style={{
                  fontSize: '16px',
                  fontFamily: 'inherit',
                  lineHeight: '1.5',
                  color: '#1e293b',
                  WebkitTapHighlightColor: 'transparent'
                }}
                rows={1}
                aria-label="Message input"
                spellCheck="true"
                autoCapitalize="sentences"
                autoCorrect="on"
                autoComplete="on"
              />
            </div>

            {/* Enhanced Send Button */}
            <div className="relative">
              {/* Button glow effect */}
              <div className={`absolute inset-0 rounded-xl transition-all duration-300 ${
                disabled || !message.trim()
                  ? 'opacity-0'
                  : 'bg-gradient-to-br from-[#00547a] to-[#0066cc] blur-lg opacity-0 hover:opacity-30 scale-110'
              }`}></div>
              
              <button
                type="submit"
                className={`relative flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-300 touch-manipulation overflow-hidden ${
                  disabled || !message.trim()
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-sm border border-slate-200'
                    : 'bg-gradient-to-br from-[#00547a] via-[#00547a] to-[#0066cc] text-white hover:from-[#004a6b] hover:to-[#005bb5] shadow-lg hover:shadow-xl hover:shadow-[#00547a]/30 active:scale-95 hover:scale-105 border border-[#00547a]'
                }`}
                style={{ WebkitTapHighlightColor: 'transparent' }}
                disabled={disabled || !message.trim()}
                aria-label={disabled ? "Waiting for response" : "Send message"}
              >
                {/* Removed button shimmer effect */}
                
                <Send className={`relative z-10 transition-all duration-200 ${
                  disabled || !message.trim() ? 'w-4 h-4' : 'w-4 h-4 hover:w-4.5 hover:h-4.5'
                }`} />
              </button>
            </div>
          </div>

          {/* Enhanced typing indicator */}
          {isFocused && (
            <>
              {/* Simple focus indicator */}
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#00547a] rounded-b-2xl"></div>
            </>
          )}
        </form>
      </div>
    </div>
  );
};

export default ChatInput;