import React from 'react';

export type NotificationType = 'date' | 'announcement' | 'booth' | 'important';

interface NotificationCardProps {
  title: string;
  description: string;
  type: NotificationType;
  isRead: boolean;
  time: string;
  onClick: () => void;
}

export const NotificationCard: React.FC<NotificationCardProps> = ({ 
  title, 
  description, 
  type, 
  isRead, 
  time, 
  onClick 
}) => {
  const typeStyles = {
    date: { 
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ), 
      color: 'border-blue-500', 
      bg: 'bg-blue-50', 
      text: 'text-blue-600' 
    },
    announcement: { 
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
        </svg>
      ), 
      color: 'border-green-500', 
      bg: 'bg-green-50', 
      text: 'text-green-600' 
    },
    booth: { 
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ), 
      color: 'border-amber-500', 
      bg: 'bg-amber-50', 
      text: 'text-amber-600' 
    },
    important: { 
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      ), 
      color: 'border-red-500', 
      bg: 'bg-red-50', 
      text: 'text-red-600' 
    }
  };

  const currentType = typeStyles[type];

  return (
    <div 
      onClick={onClick}
      className={`group relative p-5 bg-white rounded-2xl border-l-4 ${currentType.color} border border-gray-100 shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.04)] hover:-translate-y-0.5 transition-all duration-300 cursor-pointer mb-4 flex items-start gap-4 ${!isRead ? 'bg-blue-50/20' : ''}`}
    >
      <div className={`w-12 h-12 rounded-xl flex-shrink-0 flex items-center justify-center shadow-sm ${currentType.bg} ${currentType.text}`}>
        {currentType.icon}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <h3 className={`text-sm font-bold truncate tracking-tight ${!isRead ? 'text-gray-900' : 'text-gray-600'}`}>
            {title}
          </h3>
          <span className="text-[10px] font-semibold text-gray-400 whitespace-nowrap ml-2 uppercase tracking-widest">
            {time}
          </span>
        </div>
        <p className={`text-sm leading-relaxed line-clamp-2 ${!isRead ? 'text-gray-600 font-medium' : 'text-gray-400'}`}>
          {description}
        </p>
      </div>

      {!isRead && (
        <div className="absolute top-5 right-5 w-2 h-2 bg-blue-600 rounded-full animate-pulse shadow-[0_0_8px_rgba(37,99,235,0.6)]"></div>
      )}
    </div>
  );
};
