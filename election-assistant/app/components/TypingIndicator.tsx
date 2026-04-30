import React from 'react';

export const TypingIndicator: React.FC = () => {
  return (
    <div className="flex items-center space-x-2 p-4 bg-white border border-gray-100 rounded-2xl rounded-bl-none shadow-sm max-w-[100px] mb-6 animate-fade-in">
      <div className="flex space-x-1">
        <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
        <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
        <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce"></div>
      </div>
    </div>
  );
};
