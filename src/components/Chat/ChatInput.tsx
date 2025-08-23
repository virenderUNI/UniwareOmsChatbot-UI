import React, { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  disabled: boolean;
  hasMessages?: boolean; // Add prop to track if messages exist
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, disabled, hasMessages = false }) => {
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
    onSendMessage(suggestedText);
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

  // Detect keyboard visibility on mobile
  useEffect(() => {
    const handleResize = () => {
      const isMobile = window.innerWidth <= 640;
      if (isMobile) {
        // Force textarea resize when keyboard appears/disappears
        if (textareaRef.current) {
          textareaRef.current.style.height = 'auto';
          const scrollHeight = textareaRef.current.scrollHeight;
          textareaRef.current.style.height = scrollHeight + 'px';
        }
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
    <div className={`transition-all duration-300 ${hasMessages ? 'pb-0' : 'pb-0'}`}>
      {/* Suggested Text Buttons - More elegant design */}
      {!hasMessages && (
        <div className="mb-3 space-y-2">
          <div className="flex items-center gap-2 px-0.5">
            <div className="w-1 h-1 rounded-full bg-gradient-to-r from-[#00547a] to-[#0066cc]"></div>
            <p className="text-xs text-slate-600 font-medium">Quick suggestions</p>
            <div className="flex-1 h-px bg-gradient-to-r from-slate-200/50 to-transparent"></div>
          </div>
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5">
            {suggestedTexts.map((suggestedText, index) => (
              <button
                key={index}
                onClick={() => handleSuggestedTextClick(suggestedText)}
                disabled={disabled}
                className="group relative overflow-hidden px-2.5 py-2 text-xs sm:text-sm bg-gradient-to-br from-white/90 to-slate-50/80 backdrop-blur-sm border border-slate-200/60 rounded-lg text-slate-700 hover:from-[#00547a]/5 hover:to-[#0066cc]/5 hover:border-[#00547a]/30 hover:text-[#00547a] hover:shadow-lg hover:shadow-[#00547a]/10 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] touch-manipulation font-medium min-h-[40px] flex items-center justify-center"
                style={{ WebkitTapHighlightColor: 'transparent' }}
              >
                <span className="relative z-10 flex items-center gap-1.5">
                  <span className="text-[10px] opacity-70">✨</span>
                  <span className="truncate">{suggestedText}</span>
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-[#00547a]/0 via-[#00547a]/5 to-[#0066cc]/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Modern Compact Input Form */}
      <div className={`relative ${hasMessages ? '-mt-1 sm:mt-0' : 'mt-1'}`}>
        <form
          onSubmit={handleSubmit}
          className={`group relative overflow-hidden backdrop-blur-xl border transition-all duration-300 ${
            hasMessages 
              ? 'rounded-2xl bg-white/95 shadow-lg'  // More prominent when it's the main focus
              : 'rounded-xl bg-white/90 shadow-md'   // Slightly less prominent with suggestions
          } ${
            isFocused 
              ? 'border-[#00547a]/40 shadow-xl shadow-[#00547a]/15 bg-white/98 scale-[1.02]' 
              : 'border-slate-200/50 hover:border-[#00547a]/25 hover:shadow-lg hover:bg-white/95'
          }`}
        >
          {/* Subtle gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#00547a]/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          
          <div className="relative flex items-end gap-1 py-0.5 px-1">
            {/* Text Input Container */}
            <div className="flex-1 min-w-0">
              <textarea
                ref={textareaRef}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                placeholder={hasMessages ? "Continue the conversation..." : "Ask me anything about your orders, inventory, or reports..."}
                className="w-full min-h-[24px] max-h-32 text-sm sm:text-base border-0 bg-transparent resize-none focus:outline-none focus:ring-0 placeholder-slate-400 text-slate-800 font-normal leading-6 touch-manipulation transition-colors duration-200"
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

            {/* Send Button - More elegant design */}
            <button
              type="submit"
              className={`flex-shrink-0 flex items-center justify-center w-11 h-11 rounded-lg transition-all duration-300 touch-manipulation ${
                disabled || !message.trim()
                  ? 'bg-slate-100/70 text-slate-400 cursor-not-allowed shadow-sm'
                  : 'bg-gradient-to-br from-[#00547a] via-[#00547a] to-[#0066cc] text-white hover:from-[#0056b3] hover:to-[#007acc] shadow-lg hover:shadow-xl hover:shadow-[#00547a]/25 active:scale-95 hover:scale-105'
              }`}
              style={{ WebkitTapHighlightColor: 'transparent' }}
              disabled={disabled || !message.trim()}
              aria-label={disabled ? "Waiting for response" : "Send message"}
            >
              <Send className={`transition-all duration-200 ${
                disabled || !message.trim() ? 'w-3.5 h-3.5' : 'w-3.5 h-3.5 group-hover:w-4 group-hover:h-4'
              }`} />
            </button>
          </div>

          {/* Typing indicator line */}
          {isFocused && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#00547a]/20 via-[#00547a] to-[#0066cc] opacity-60"></div>
          )}
        </form>
      </div>
    </div>
  );
};

export default ChatInput;