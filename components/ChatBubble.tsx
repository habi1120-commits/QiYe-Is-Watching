import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Message, SenderType, Persona } from '../types';

interface ChatBubbleProps {
  message: Message;
  persona?: Persona; // Optional, only for AI messages
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ message, persona }) => {
  const isUser = message.senderType === SenderType.USER;
  const isSystem = message.senderType === SenderType.SYSTEM;

  if (isSystem) {
    return (
      <div className="flex justify-center my-4">
        <div className="bg-gray-800 text-gray-400 text-xs py-1 px-3 rounded-full border border-gray-700">
          {message.content}
        </div>
      </div>
    );
  }

  // Determine styles based on role
  let containerClass = "flex w-full mb-6";
  let bubbleClass = "relative px-5 py-4 rounded-2xl max-w-[85%] md:max-w-[75%] shadow-md text-sm md:text-base leading-relaxed overflow-hidden";
  let avatar = "";
  let name = "";
  let nameColorClass = "";

  if (isUser) {
    containerClass += " justify-end";
    bubbleClass += " bg-blue-600 text-white rounded-br-none";
    name = "你";
  } else {
    containerClass += " justify-start";
    // Using dynamic tailwind classes requires safe-listing or complete strings, 
    // keeping it simple here with template literals that resolve to valid utility classes
    const color = persona?.color || 'gray';
    // Mapping common tailwind colors to backgrounds
    const bgColors: Record<string, string> = {
      emerald: 'bg-emerald-900/40 border-emerald-700/50',
      rose: 'bg-rose-900/40 border-rose-700/50',
      violet: 'bg-violet-900/40 border-violet-700/50',
      sky: 'bg-sky-900/40 border-sky-700/50',
      gray: 'bg-gray-800 border-gray-700'
    };
    
    bubbleClass += ` ${bgColors[color] || bgColors.gray} border backdrop-blur-sm text-gray-100 rounded-bl-none`;
    avatar = persona?.avatar || '🤖';
    name = persona?.name || message.senderName;
    
    const textColors: Record<string, string> = {
        emerald: 'text-emerald-400',
        rose: 'text-rose-400',
        violet: 'text-violet-400',
        sky: 'text-sky-400',
        gray: 'text-gray-400'
    };
    nameColorClass = textColors[color] || 'text-gray-400';
  }

  return (
    <div className={containerClass}>
      {!isUser && (
        <div className="flex-shrink-0 mr-3 flex flex-col items-center">
          <div className="w-10 h-10 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center text-xl select-none shadow-sm">
            {avatar}
          </div>
        </div>
      )}
      
      <div className="flex flex-col max-w-[85%]">
        {!isUser && (
           <span className={`text-xs font-bold mb-1 ml-1 ${nameColorClass}`}>
             {name}
           </span>
        )}
        
        <div className={bubbleClass}>
            <div className="markdown-body">
              <ReactMarkdown 
                components={{
                    // Style basic markdown elements to fit dark mode
                    code({node, className, children, ...props}) {
                        return (
                            <code className={`${className} bg-black/30 rounded px-1 py-0.5 text-sm font-mono`} {...props}>
                                {children}
                            </code>
                        )
                    },
                    pre({node, children, ...props}) {
                        return (
                            <pre className="bg-black/40 p-3 rounded-lg overflow-x-auto my-2 text-sm border border-white/10" {...props}>
                                {children}
                            </pre>
                        )
                    }
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
            {message.isError && (
              <div className="mt-2 text-xs text-red-400 border-t border-red-900/50 pt-1">
                ⚠️ 發送失敗，請重試。
              </div>
            )}
        </div>
        
        {isUser && (
             <span className="text-xs text-gray-500 mt-1 mr-1 text-right">
                你
            </span>
        )}
      </div>
    </div>
  );
};

export default ChatBubble;