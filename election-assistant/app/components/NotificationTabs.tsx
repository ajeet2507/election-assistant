import React from 'react';

interface NotificationTabsProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  unreadCount: number;
}

export const NotificationTabs: React.FC<NotificationTabsProps> = ({ activeTab, setActiveTab, unreadCount }) => {
  const tabs = [
    { id: 'all', label: 'All' },
    { id: 'unread', label: 'Unread', count: unreadCount },
    { id: 'important', label: 'Important' },
  ];

  return (
    <div className="flex items-center space-x-1 p-1 bg-gray-100 rounded-2xl w-fit border border-gray-200/50 backdrop-blur-md">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={`relative px-6 py-2.5 text-sm font-bold rounded-xl transition-all duration-300 flex items-center overflow-hidden ${
            activeTab === tab.id 
              ? 'bg-white text-blue-600 shadow-[0_2px_10px_rgba(0,0,0,0.06)]' 
              : 'text-gray-600 hover:text-gray-700 hover:bg-white/50'
          } shadow-sm border border-transparent`}
        >
          <span className="relative z-10">{tab.label}</span>
          {tab.count !== undefined && tab.count > 0 && (
            <span className={`ml-2 relative z-10 px-2 py-0.5 text-[10px] font-extrabold rounded-full transition-colors duration-300 ${
              activeTab === tab.id ? 'bg-blue-600 text-white shadow-sm' : 'bg-gray-300 text-gray-600'
            }`}>
              {tab.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
};
