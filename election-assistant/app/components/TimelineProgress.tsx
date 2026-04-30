import React from 'react';

export const TimelineProgress = ({ progress }: { progress: number }) => {
  return (
    <div className="absolute left-1/2 -translate-x-1/2 top-10 bottom-10 w-1.5 bg-gray-100 hidden md:block rounded-full overflow-hidden">
      <div 
        className="absolute top-0 left-0 w-full bg-gradient-to-b from-green-500 via-blue-600 to-blue-500 transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-[0_0_20px_rgba(37,99,235,0.4)]"
        style={{ height: `${progress}%` }}
      />
    </div>
  );
};
