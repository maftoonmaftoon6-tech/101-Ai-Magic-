
import React from 'react';
import { AppTab } from '../types';
import { MessageSquare, LayoutGrid, Image as ImageIcon, Settings } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab }) => {
  const tabs = [
    { id: AppTab.CHAT, label: 'Chat', icon: <MessageSquare size={22} /> },
    { id: AppTab.MODES, label: 'Modes', icon: <LayoutGrid size={22} /> },
    { id: AppTab.IMAGES, label: 'Images', icon: <ImageIcon size={22} /> },
    { id: AppTab.SETTINGS, label: 'Settings', icon: <Settings size={22} /> },
  ];

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-slate-950 max-w-md mx-auto relative overflow-hidden shadow-2xl">
      <main className="flex-1 overflow-y-auto pb-20 relative hide-scrollbar">
        {children}
      </main>

      {/* Bottom Nav */}
      <nav className="absolute bottom-0 left-0 right-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 flex justify-around items-center h-16 px-4 z-50">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center justify-center space-y-1 w-full transition-colors duration-200 ${
              activeTab === tab.id 
                ? 'text-blue-600 dark:text-blue-400' 
                : 'text-slate-400 dark:text-slate-500'
            }`}
          >
            <div className={`p-1 rounded-xl transition-all ${activeTab === tab.id ? 'scale-110' : 'scale-100'}`}>
              {tab.icon}
            </div>
            <span className="text-[10px] font-medium uppercase tracking-wider">{tab.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default Layout;
