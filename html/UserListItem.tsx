import { User } from 'lucide-react';

interface UserListItemProps {
  name: string;
  mobileNumber: string;
  isActive: boolean;
  onClick: () => void;
}

export default function UserListItem({ name, mobileNumber, isActive, onClick }: UserListItemProps) {
  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-[#f5f6f6] transition-colors border-b border-gray-100 ${
        isActive ? 'bg-[#f0f2f5]' : ''
      }`}
    >
      <div className="w-12 h-12 rounded-full bg-[#dfe5e7] flex items-center justify-center flex-shrink-0">
        <User className="w-6 h-6 text-[#54656f]" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[15px] font-medium text-gray-900 truncate">
          {name || mobileNumber}
        </div>
        <div className="text-[13px] text-gray-500 truncate">{mobileNumber}</div>
      </div>
    </div>
  );
}
