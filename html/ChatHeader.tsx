import { User } from 'lucide-react';

interface ChatHeaderProps {
  recipientName: string;
}

export default function ChatHeader({ recipientName }: ChatHeaderProps) {
  return (
    <div className="bg-[#f0f2f5] border-b border-gray-200 px-4 py-2.5 flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-[#dfe5e7] flex items-center justify-center">
        <User className="w-5 h-5 text-[#54656f]" />
      </div>
      <div className="flex-1">
        <div className="text-[15px] font-medium text-gray-900">{recipientName}</div>
      </div>
    </div>
  );
}
