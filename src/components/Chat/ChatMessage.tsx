import React, { useEffect, useState } from 'react';
import { Message } from '../../types/chat';
import { User, Download, AlertCircle, RefreshCw } from 'lucide-react';
import logo from '../../assets/unicommerce.svg';
import { useTypewriter } from '../../hooks/useTypewriter';
import { marked } from 'marked';
import DOMPurify from 'dompurify';

interface ChatMessageProps {
  message: Message;
  enableTypewriter?: boolean;
  onTyping?: () => void;
  onTypingComplete?: () => void;
  isFirstMessage?: boolean;
  onRetry?: () => void;
  isLastFailedMessage?: boolean; // Only show retry for the last failed message
}

const ChatMessage: React.FC<ChatMessageProps> = ({ 
  message, 
  enableTypewriter = false, 
  onTyping, 
  onTypingComplete,
  onRetry,
  isLastFailedMessage = false
}) => {
  const isUser = message.sender === 'user';
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  const isPdf = message.type === 'pdf' || message.content.startsWith('JVBER');

  // Typewriter effect - only for enabled bot messages
  const { displayedText, isTyping } = useTypewriter({
    text: message.content,
    speed: message.content.length > 500 ? 8 : 15, // Faster speed for large messages
    enabled: enableTypewriter && !isUser && !isPdf,
    startDelay: 150,
    variableSpeed: message.content.length < 500, // Disable variable speed for large messages
    wordByWord: false,
    naturalPauses: message.content.length < 500, // Disable natural pauses for large messages
    chunkSize: message.content.length > 1000 ? 8 : message.content.length > 500 ? 5 : 3, // Adaptive chunk size
    maxSpeed: 5, // Maximum speed for very large messages
    onCharacterTyped: onTyping,
    onComplete: onTypingComplete,
  });

  // Use displayed text if typewriter is active, otherwise use full message
  const contentToDisplay = (enableTypewriter && !isUser && !isPdf) ? displayedText : message.content;

  // Custom PDF Icon Component
  const PdfIcon = () => (
    <div className="relative flex-shrink-0">
      <div className="w-6 h-7 bg-red-500 rounded-sm shadow-sm flex items-center justify-center">
        <div className="w-4 h-5 bg-white rounded-sm flex items-center justify-center">
          <div className="w-2 h-3 bg-red-500 rounded-sm"></div>
        </div>
      </div>
      <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-red-600 rounded-full flex items-center justify-center">
        <Download className="w-1.5 h-1.5 text-white" />
      </div>
    </div>
  );

  useEffect(() => {
    if (isPdf) {
      const byteCharacters = atob(message.content);
      const byteNumbers = Array.from(byteCharacters, c => c.charCodeAt(0));
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setPdfUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [message.content, isPdf]);

  // Enhanced text rendering with markdown support and cursor
  const renderFormattedMessage = (text: string, showCursor: boolean = false) => {
    try {
      // Parse markdown to HTML using the simple API
      const rawHtml = marked(text);
      
      // Sanitize the HTML to prevent XSS
      const sanitizedHtml = DOMPurify.sanitize(rawHtml, {
        ALLOWED_TAGS: [
          'p', 'br', 'strong', 'b', 'em', 'i', 'u', 'code', 'pre', 'blockquote',
          'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'a', 'hr',
          'table', 'thead', 'tbody', 'tr', 'th', 'td', 'span', 'div'
        ],
        ALLOWED_ATTR: ['href', 'target', 'rel', 'class', 'id'],
        ALLOW_DATA_ATTR: false,
      });

      // Add cursor if needed
      const htmlWithCursor = showCursor 
        ? sanitizedHtml + '<span class="inline-block w-0.5 h-4 bg-slate-400 ml-1 animate-pulse"></span>'
        : sanitizedHtml;

      return (
        <div 
          className="text-sm sm:text-base leading-relaxed prose prose-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: htmlWithCursor }}
        />
      );
    } catch (error) {
      console.error('Error rendering markdown:', error);
      // Fallback to plain text if markdown parsing fails
      return (
        <div className="text-sm sm:text-base leading-relaxed">
          {text}
          {showCursor && (
            <span className="inline-block w-0.5 h-4 bg-slate-400 ml-1 animate-pulse"></span>
          )}
        </div>
      );
    }
  };

  // Handle error status for user messages
  const isFailed = message.status === 'failed';

  return (
    <div
      className={`mb-2 flex ${isUser ? 'justify-end' : 'justify-start'}`}
      data-testid={`message-${message.id}`}
    >
      {/* Avatar for Bot Messages - Using Unicommerce Logo */}
      {!isUser && (
        <div className="flex-shrink-0 mr-2 sm:mr-3">
          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-lg border border-white/60 hover:shadow-xl transition-all duration-300">
            <img src={logo} alt="Unicommerce AI" className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
        </div>
      )}

      <div
        className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-3 py-2 sm:px-4 sm:py-3 animate-fadeIn transition-all duration-300 ${
          isUser
            ? 'bg-gradient-to-r from-[#00547a] via-[#0066cc] to-[#0056b3] text-white rounded-br-md backdrop-blur-sm border border-white/20 shadow-none'
            : 'bg-gradient-to-br from-white/90 via-blue-50/80 to-slate-50/85 text-slate-800 rounded-bl-md border border-blue-100/40 hover:from-white/95 hover:via-blue-50/90 hover:to-slate-50/90'
        }`}
      >
        {/* PDF Link or Text Message with inline timestamp */}
        {isPdf && pdfUrl ? (
          <div className="flex items-end justify-between gap-2">
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-3 text-[#00547a] hover:text-[#0056b3] font-medium transition-all duration-300 p-2 rounded-lg hover:bg-white/60 hover:backdrop-blur-sm hover:shadow-lg group flex-1"
            >
              <PdfIcon />
              <div className="flex flex-col min-w-0">
                <span className="font-semibold truncate">{message.filename || 'Invoice_Label_Sample'}</span>
                <span className="text-xs text-slate-500 group-hover:text-slate-600">Click to download PDF</span>
              </div>
            </a>
            {/* Inline timestamp for PDF */}
            <div
              className={`text-[10px] flex-shrink-0 self-end mb-2 ${
                isUser ? 'text-blue-100' : 'text-slate-400'
              }`}
            >
              {new Date(message.timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </div>
          </div>
        ) : (
          <div className="flex items-end gap-2">
            <div className="text-sm sm:text-base leading-relaxed flex-1 min-w-0">
              {renderFormattedMessage(contentToDisplay, enableTypewriter && !isUser && isTyping)}
            </div>
            {/* WhatsApp-style inline timestamp */}
            <div
              className={`text-[10px] flex-shrink-0 self-end opacity-70 ${
                isUser ? 'text-blue-100' : 'text-slate-500'
              }`}
              style={{ paddingBottom: '2px' }}
            >
              {new Date(message.timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </div>
          </div>
        )}
      </div>

      {/* Error Status and Retry Button for User Messages */}
      {isUser && message.status === 'failed' && (
        <div className="flex items-center gap-2 mt-2 ml-2">
          <div className="flex items-center gap-1 text-red-500 text-xs">
            <AlertCircle className="w-3 h-3" />
            <span>Failed to send</span>
          </div>
          {onRetry && isLastFailedMessage && (
            <button
              onClick={onRetry}
              className="flex items-center gap-1 text-[#00547a] hover:text-[#0066cc] text-xs font-medium transition-colors duration-200"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Retry</span>
            </button>
          )}
        </div>
      )}



      {/* Avatar for User Messages */}
      {isUser && (
        <div className="flex-shrink-0 ml-2 sm:ml-3">
          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-slate-500/90 via-slate-600/90 to-slate-700/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-lg border border-white/20 hover:shadow-xl transition-all duration-300">
            <User className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatMessage;
