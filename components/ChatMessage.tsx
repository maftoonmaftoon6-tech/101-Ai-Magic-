
import React from 'react';
import { Message } from '../types';
import { User, Bot, Copy, RotateCcw } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';

  const copyToClipboard = () => {
    navigator.clipboard.writeText(message.content);
    alert('Copied to clipboard!');
  };

  return (
    <div className={`flex w-full mb-4 animate-slide-in ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[85%] ${isUser ? 'flex-row-reverse' : 'flex-row'} items-start space-x-2`}>
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isUser ? 'bg-blue-600 ml-2' : 'bg-slate-200 dark:bg-slate-800 mr-2'}`}>
          {isUser ? <User size={16} className="text-white" /> : <Bot size={16} className="text-slate-600 dark:text-slate-300" />}
        </div>
        
        <div className={`relative group p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
          isUser 
            ? 'bg-blue-600 text-white rounded-tr-none' 
            : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-700 rounded-tl-none'
        }`}>
          {message.image && (
            <img src={message.image} alt="User upload" className="rounded-lg mb-2 max-h-48 object-cover w-full" />
          )}
          
          <div className="whitespace-pre-wrap break-words">
            {message.content || (message.isStreaming && <span className="animate-pulse">...</span>)}
          </div>

          <div className={`absolute bottom-0 ${isUser ? '-left-10' : '-right-10'} flex flex-col space-y-1 opacity-0 group-hover:opacity-100 transition-opacity`}>
            <button onClick={copyToClipboard} className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
              <Copy size={12} className="text-slate-500" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
