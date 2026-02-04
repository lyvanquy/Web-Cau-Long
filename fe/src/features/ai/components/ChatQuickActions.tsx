import React from 'react';
import { StatusIcon } from './icons';
import { geminiService } from '../services/geminiService';

interface QuickAction {
  id: string;
  label: string;
  emoji: string;
  message: string;
  color: {
    from: string;
    to: string;
    text: string;
    border: string;
    hoverFrom: string;
    hoverTo: string;
  };
}

interface ChatQuickActionsProps {
  onSendMessage: (message: string) => void;
}

const quickActions: QuickAction[] = [
  {
    id: 'racket',
    label: 'Vợt cầu lông',
    emoji: '🎯',
    message: 'Tìm vợt cầu lông',
    color: {
      from: 'from-primary-50',
      to: 'to-primary-100',
      text: 'text-primary-700',
      border: 'border-primary-200/50',
      hoverFrom: 'hover:from-primary-100',
      hoverTo: 'hover:to-primary-200',
    },
  },
  {
    id: 'shoes',
    label: 'Giày cầu lông',
    emoji: '👟',
    message: 'Tìm giày cầu lông',
    color: {
      from: 'from-blue-50',
      to: 'to-blue-100',
      text: 'text-blue-700',
      border: 'border-blue-200/50',
      hoverFrom: 'hover:from-blue-100',
      hoverTo: 'hover:to-blue-200',
    },
  },
  {
    id: 'promotion',
    label: 'Khuyến mãi',
    emoji: '🎉',
    message: 'Xem khuyến mãi hôm nay',
    color: {
      from: 'from-orange-50',
      to: 'to-orange-100',
      text: 'text-orange-700',
      border: 'border-orange-200/50',
      hoverFrom: 'hover:from-orange-100',
      hoverTo: 'hover:to-orange-200',
    },
  },
  {
    id: 'support',
    label: 'Tư vấn',
    emoji: '💡',
    message: 'Tư vấn thiết bị cầu lông',
    color: {
      from: 'from-green-50',
      to: 'to-green-100',
      text: 'text-green-700',
      border: 'border-green-200/50',
      hoverFrom: 'hover:from-green-100',
      hoverTo: 'hover:to-green-200',
    },
  },
];

const ChatQuickActions: React.FC<ChatQuickActionsProps> = ({
  onSendMessage,
}) => {
  const isAIReady = geminiService.isReady();

  return (
    <div className="mt-4 space-y-3">
      {/* Quick Action Buttons */}
      <div className="flex flex-wrap gap-2">
        {quickActions.map((action) => (
          <button
            key={action.id}
            onClick={() => onSendMessage(action.message)}
            className={`text-xs px-4 py-2 bg-gradient-to-r ${action.color.from} ${action.color.to} ${action.color.text} rounded-xl ${action.color.hoverFrom} ${action.color.hoverTo} transition-all duration-200 font-medium shadow-sm hover:shadow-md transform hover:scale-105 border ${action.color.border}`}
          >
            {action.emoji} {action.label}
          </button>
        ))}
      </div>

      {/* AI Status Footer */}
      <div className="flex items-center justify-center">
        <div className="flex items-center space-x-2 text-xs text-neutral-500 dark:text-neutral-400 bg-neutral-100/50 dark:bg-neutral-800/50 rounded-full px-3 py-1.5 backdrop-blur-sm">
          <StatusIcon size={6} status={isAIReady ? 'online' : 'loading'} />
          <span className="font-medium">
            Powered by {isAIReady ? 'Gemini AI' : 'Demo Mode'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ChatQuickActions;
