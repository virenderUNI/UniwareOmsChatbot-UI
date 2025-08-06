import React, { useState } from 'react';
import { SendIcon } from 'lucide-react';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  disabled: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, disabled }) => {
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
      onSendMessage(message);
      setMessage('');
    }
  };

  return (
    <form
  onSubmit={handleSubmit}
  className="flex items-center bg-white p-3"
>
  <div className="flex flex-grow h-10">
    <input
      type="text"
      value={message}
      onChange={(e) => setMessage(e.target.value)}
      placeholder="Type your message..."
      className="flex-grow px-4 border border-gray-300 rounded-l-full focus:outline-none focus:ring-2 focus:ring-customblue"
      disabled={disabled}
    />
    <button
      type="submit"
      className={`px-4 rounded-r-full border border-l-0 ${
        disabled || !message.trim()
          ? 'bg-gray-300 cursor-not-allowed'
          : 'bg-customblue hover:bg-customblue'
      } text-white transition-colors duration-200`}
      disabled={disabled || !message.trim()}
    >
      <SendIcon size={18} />
    </button>
  </div>
</form>



  );
};

export default ChatInput;