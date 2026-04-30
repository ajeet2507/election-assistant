import React from 'react';

export type TimelineStatus = 'completed' | 'active' | 'upcoming';

interface TimelineItemProps {
  title: string;
  description: string;
  date: string;
  status: TimelineStatus;
  icon: React.ReactNode;
  isLeft?: boolean;
}

export const TimelineItem: React.FC<TimelineItemProps> = ({ title, description, date, status, icon, isLeft }) => {
  const statusStyles = {
    completed: 'bg-green-100 text-green-700 border-green-200',
    active: 'bg-blue-100 text-blue-700 border-blue-200 ring-4 ring-blue-500/10',
    upcoming: 'bg-gray-100 text-gray-500 border-gray-200 shadow-inner'
  };

  return (
    <div className={`relative flex flex-col md:flex-row items-center w-full mb-8 md:mb-32 ${isLeft ? 'md:flex-row-reverse' : ''}`}>
      {/* Content Card */}
      <div className={`w-full md:w-[45%] p-8 bg-white/80 backdrop-blur-xl rounded-[2rem] border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] transition-all duration-500 hover:shadow-[0_20px_50px_rgba(0,0,0,0.06)] hover:-translate-y-2 group ${status === 'active' ? 'border-blue-100 ring-1 ring-blue-500/20 shadow-blue-900/5' : ''}`}>
        <div className="flex items-center justify-between mb-6">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl transition-all duration-500 group-hover:scale-110 ${
            status === 'completed' ? 'bg-green-50 text-green-600 shadow-inner' : 
            status === 'active' ? 'bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-xl shadow-blue-600/30' : 
            'bg-gray-50 text-gray-400'
          }`}>
            {icon}
          </div>
          <span className={`text-[10px] font-extrabold px-3 py-1.5 rounded-xl uppercase tracking-[0.15em] border transition-colors ${statusStyles[status]}`}>
            {status}
          </span>
        </div>
        
        <h3 className="text-2xl font-black text-gray-900 tracking-tight mb-3">{title}</h3>
        <p className="text-sm text-gray-500 font-medium mb-6 leading-relaxed">{description}</p>
        
        <div className={`inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold tracking-widest uppercase transition-colors ${
          status === 'active' ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-400'
        }`}>
          <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          {date}
        </div>
      </div>

      {/* Desktop Connection Center Point */}
      <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center justify-center">
        <div className={`w-10 h-10 rounded-full border-4 border-white shadow-xl z-20 transition-all duration-700 ease-out ${
          status === 'completed' ? 'bg-green-500 rotate-0' : 
          status === 'active' ? 'bg-blue-600 scale-125 ring-[12px] ring-blue-500/10' : 
          'bg-gray-200 scale-90'
        }`}>
          {status === 'completed' && (
            <svg className="w-6 h-6 text-white m-auto absolute inset-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          )}
          {status === 'active' && (
            <div className="absolute inset-0 bg-white rounded-full animate-ping opacity-25"></div>
          )}
        </div>
      </div>
    </div>
  );
};
