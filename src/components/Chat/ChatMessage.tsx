import React, { useEffect, useState } from 'react';
import { Message, Attachment } from '../../types/chat';
import { User, Download, AlertCircle, RefreshCw, ExternalLink } from 'lucide-react';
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
  isLastFailedMessage?: boolean;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ 
  message, 
  enableTypewriter = false, 
  onTyping, 
  onTypingComplete,
  onRetry,
  isLastFailedMessage = false
}) => {
  const isUser = message.role === 'user';
  const [attachmentUrls, setAttachmentUrls] = useState<{ [key: number]: string }>({});

  // Typewriter effect - only for enabled bot messages that haven't been typed before
  const { displayedText, isTyping } = useTypewriter({
    text: message.text,
    speed: message.text.length > 300 ? 8 : 15,
    enabled: enableTypewriter && !isUser && !message.hasBeenTyped,
    startDelay: 150,
    variableSpeed: message.text.length < 500,
    wordByWord: false,
    naturalPauses: message.text.length < 500,
    chunkSize: message.text.length > 1000 ? 8 : message.text.length > 500 ? 5 : 3,
    maxSpeed: 5,
    onCharacterTyped: onTyping,
    onComplete: onTypingComplete,
  });

  // Use displayed text if typewriter is active, otherwise use full message
  const contentToDisplay = (enableTypewriter && !isUser) ? displayedText : message.text;

  // Process attachments
  useEffect(() => {
    const newAttachmentUrls: { [key: number]: string } = {};
    
    message.listOfAttachment.forEach((attachment, index) => {
      if (attachment.type === 'base64') {
        try {
          const byteCharacters = atob(attachment.content);
          const byteNumbers = Array.from(byteCharacters, c => c.charCodeAt(0));
          const byteArray = new Uint8Array(byteNumbers);
          const blob = new Blob([byteArray], { type: 'application/pdf' });
          const url = URL.createObjectURL(blob);
          newAttachmentUrls[index] = url;
        } catch (error) {
          console.error('Failed to process base64 attachment:', error);
        }
      } else if (attachment.type === 'url') {
        newAttachmentUrls[index] = attachment.content;
      }
    });
    
    setAttachmentUrls(newAttachmentUrls);
    
    // Cleanup function
    return () => {
      Object.values(newAttachmentUrls).forEach(url => {
        if (url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, [message.listOfAttachment]);

  // Enhanced text rendering with markdown support and cursor
  const renderFormattedMessage = (text: string, showCursor: boolean = false) => {
    try {
      // Parse markdown to HTML using the simple API
      const rawHtml = marked.parse(text) as string;
      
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

      // Add CSS to override code block wrapping
      const htmlWithStyles = `
        <style>
          pre, code { 
            white-space: pre-wrap !important; 
            word-break: break-word !important; 
            overflow-wrap: break-word !important; 
            max-width: 100% !important; 
          }
        </style>
        ${htmlWithCursor}
      `;

      return (
        <div 
          className="text-sm sm:text-base leading-relaxed"
          style={{ 
            maxWidth: '100%', 
            wordBreak: 'break-word',
            overflowWrap: 'break-word'
          }}
          dangerouslySetInnerHTML={{ __html: htmlWithStyles }}
        />
      );
    } catch (error) {
      console.error('Error rendering markdown:', error);
      // Fallback to plain text if markdown parsing fails
      return (
        <div className="text-sm sm:text-base leading-relaxed break-words whitespace-pre-wrap">
          {text}
          {showCursor && (
            <span className="inline-block w-0.5 h-4 bg-slate-400 ml-1 animate-pulse"></span>
          )}
        </div>
      );
    }
  };

  // Render attachment
  const renderAttachment = (attachment: Attachment, index: number) => {
    const url = attachmentUrls[index];
    if (!url) return null;

    const isBase64 = attachment.type === 'base64';
    const filename = attachment.filename || `attachment_${index + 1}.pdf`;

    return (
      <div key={index} className="mt-2">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center space-x-3 text-[#00547a] hover:text-[#0056b3] font-medium transition-all duration-300 p-2 rounded-lg hover:bg-white/60 hover:backdrop-blur-sm hover:shadow-lg group"
        >
          {isBase64 ? (
            <Download className="w-5 h-5" />
          ) : (
            <ExternalLink className="w-5 h-5" />
          )}
          <div className="flex flex-col min-w-0">
            <span className="font-semibold truncate">{filename}</span>
            <span className="text-xs text-slate-500 group-hover:text-slate-600">
              {isBase64 ? 'Click to download' : 'Click to view'}
            </span>
          </div>
        </a>
      </div>
    );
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
        className={`relative max-w-[85%] sm:max-w-[75%] rounded-2xl px-3 py-2 sm:px-4 sm:py-3 animate-fadeIn transition-all duration-300 ${
          isUser
            ? 'bg-gradient-to-r from-[#00547a] via-[#0066cc] to-[#0056b3] text-white rounded-br-md backdrop-blur-sm border border-white/20 shadow-none'
            : 'bg-gradient-to-br from-white/90 via-blue-50/80 to-slate-50/85 text-slate-800 rounded-bl-md border border-blue-100/40 hover:from-white/95 hover:via-blue-50/90 hover:to-slate-50/90'
        }`}
      >
        {/* Error badge on top-right of message bubble */}
        {isUser && message.status === 'failed' && (
          <div className="absolute -top-2 -right-2 bg-red-50 border border-red-200 text-red-600 text-xs px-2 py-1 rounded-full shadow-sm flex items-center gap-1 z-10 backdrop-blur-sm">
            <AlertCircle className="w-3 h-3" />
            <span className="font-medium">Failed</span>
          </div>
        )}

        {/* Message content */}
        <div className="flex items-end gap-2">
          <div className="flex-1 min-w-0">
            {/* Text content */}
            {message.text && (
              <div className="text-sm sm:text-base leading-relaxed">
                {renderFormattedMessage(contentToDisplay, enableTypewriter && !isUser && isTyping)}
              </div>
            )}
            
            {/* Attachments */}
            {message.listOfAttachment.map((attachment, index) => renderAttachment(attachment, index))}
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
        
        {/* Retry button inline for failed messages */}
        {isUser && message.status === 'failed' && onRetry && isLastFailedMessage && (
          <div className="mt-2 pt-2 border-t border-white/20">
            <button 
              onClick={onRetry} 
              className="text-blue-100 hover:text-white text-xs font-medium transition-colors duration-200 flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Retry sending</span>
            </button>
          </div>
        )}
      </div>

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
