import { useState } from 'react';
import { Send, Smile } from 'lucide-react';

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export default function ChatInput({ onSend, disabled = false }: ChatInputProps) {
  const [message, setMessage] = useState('');

  const handleSend = () => {
    if (message.trim() && !disabled) {
      onSend(message.trim());
      setMessage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="bg-[#f0f2f5] px-4 py-2 flex items-center gap-2">
      <button className="p-2 text-[#54656f] hover:text-gray-700 transition-colors">
        <Smile className="w-6 h-6" />
      </button>

      <div className="flex-1 bg-white rounded-lg px-4 py-2.5 flex items-center gap-2">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type a message"
          disabled={disabled}
          className="flex-1 bg-transparent outline-none text-[15px] text-gray-900 placeholder-gray-500 disabled:cursor-not-allowed"
        />
      </div>

      <button
        onClick={handleSend}
        disabled={disabled || !message.trim()}
        className={`p-2.5 rounded-full transition-all ${
          message.trim() && !disabled
            ? 'bg-[#00a884] text-white hover:bg-[#008f6f]'
            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
        }`}
      >
        <Send className="w-5 h-5" />
      </button>
    </div>
  );
}
