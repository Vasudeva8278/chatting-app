interface ChatMessageProps {
    message: string;
    isOwn: boolean;
    senderName: string;
    timestamp: Date;
  }
  
  export default function ChatMessage({ message, isOwn, senderName, timestamp }: ChatMessageProps) {
    const formatTime = (date: Date) => {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };
  
    return (
      <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-1 px-2`}>
        <div className={`max-w-[65%] ${isOwn ? 'bg-[#d9fdd3]' : 'bg-white'} rounded-lg px-3 py-2 shadow-sm`}>
          {!isOwn && (
            <div className="text-xs font-semibold text-[#00a884] mb-1">{senderName}</div>
          )}
          <div className="text-sm text-gray-900 break-words">{message}</div>
          <div className="text-[10px] text-gray-500 text-right mt-1">{formatTime(timestamp)}</div>
        </div>
      </div>
    );
  }
  