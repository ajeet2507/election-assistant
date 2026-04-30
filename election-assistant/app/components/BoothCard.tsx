import React from 'react';

interface Booth {
  id: string;
  name: string;
  address: string;
  distance: string;
  lat: number;
  lng: number;
}

interface BoothCardProps {
  booth: Booth;
  isSelected: boolean;
  onClick: () => void;
}

export const BoothCard: React.FC<BoothCardProps> = ({ booth, isSelected, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className={`p-5 rounded-2xl border transition-all duration-300 cursor-pointer mb-4 ${
        isSelected 
          ? 'bg-blue-50 border-blue-200 shadow-md ring-1 ring-blue-500' 
          : 'bg-white border-gray-100 shadow-sm hover:border-gray-200 hover:shadow-md'
      }`}
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className={`font-bold tracking-tight ${isSelected ? 'text-blue-700' : 'text-gray-900'}`}>
          {booth.name}
        </h3>
        <span className="text-[10px] font-bold text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full uppercase tracking-wider">
          {booth.distance}
        </span>
      </div>
      <p className="text-sm text-gray-500 mb-4 line-clamp-2 leading-relaxed">
        {booth.address}
      </p>
      <div className="flex items-center justify-between">
        <span className={`text-[10px] font-bold uppercase tracking-widest ${isSelected ? 'text-blue-500' : 'text-gray-400'}`}>
          {isSelected ? 'Currently Viewing' : 'Tap to View'}
        </span>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
          isSelected ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'bg-gray-100 text-gray-400'
        }`}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          </svg>
        </div>
      </div>
    </div>
  );
};
