import { Bot, User } from 'lucide-react';
import { formatDate } from '../../utils/helpers';

const ChatMessage = ({ sender, message, created_at, urgent = false }) => {
  const isUser = sender === 'user';

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'} items-end animate-fade-in`}>
      {/* Avatar */}
      <div className={`
        shrink-0 w-8 h-8 rounded-full flex items-center justify-center
        ${isUser ? 'bg-blue-600' : 'bg-gray-100 border border-gray-200'}
      `}>
        {isUser
          ? <User className="w-4 h-4 text-white" />
          : <Bot className="w-4 h-4 text-gray-600" />
        }
      </div>

      {/* Bubble */}
      <div className={`flex flex-col gap-1 max-w-[75%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div className={`
          px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap
          ${isUser
            ? 'bg-blue-600 text-white rounded-br-sm'
            : urgent
              ? 'bg-red-50 border border-red-200 text-red-900 rounded-bl-sm'
              : 'bg-white border border-gray-100 text-gray-800 shadow-sm rounded-bl-sm'
          }
        `}>
          {urgent && (
            <span className="block text-xs font-bold text-red-600 mb-1 uppercase tracking-wide">
              ⚠ Urgent — Consultez un médecin immédiatement
            </span>
          )}
          {message}
        </div>
        {created_at && (
          <span className="text-xs text-gray-400 px-1">{formatDate(created_at)}</span>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
