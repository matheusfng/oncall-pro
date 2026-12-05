import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { VoiceScheduler } from './VoiceScheduler';
import { useStore } from '../store';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme } = useStore();
  const [timeStr, setTimeStr] = useState('');

  // Update clock time for mobile status bar
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, []);

  // Hide status bar and bottom nav on login screen if desired
  const showNav = location.pathname !== '/';

  // Apply theme to document element
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (theme === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  }, [theme]);

  const navItems = [
    { icon: 'calendar_month', label: 'Escala', path: '/calendar' },
    { icon: 'domain', label: 'Hospitais', path: '/hospitals' },
    { icon: 'grid_view', label: 'Painel', path: '/dashboard' },
    { icon: 'analytics', label: 'Relatórios', path: '/reports' },
    { icon: 'settings', label: 'Ajustes', path: '/settings' },
  ];

  return (
    <div className="w-full max-w-md mx-auto bg-background-light dark:bg-background-dark min-h-screen relative shadow-2xl flex flex-col overflow-hidden transition-colors duration-300 border-x border-slate-200 dark:border-slate-800">
      
      {/* Native Smartphone Status Bar (iOS/Android look) */}
      <div className="sticky top-0 z-40 bg-white/90 dark:bg-background-dark/90 backdrop-blur-md px-6 pt-2 pb-1 flex justify-between items-center text-[11px] font-bold text-slate-800 dark:text-slate-200 select-none border-b border-slate-100/50 dark:border-slate-800/50">
        <span>{timeStr || '15:42'}</span>
        <div className="w-16 h-4 bg-black dark:bg-slate-800 rounded-full mx-auto hidden sm:block"></div>
        <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
          <span className="material-symbols-outlined text-[13px]">signal_cellular_4_bar</span>
          <span className="material-symbols-outlined text-[13px]">wifi</span>
          <span className="material-symbols-outlined text-[14px]">battery_full</span>
        </div>
      </div>

      {children}
      
      {showNav && (
        <>
          <VoiceScheduler />
          <nav className="fixed bottom-0 w-full max-w-md glass-nav pb-3 pt-2 px-3 rounded-t-3xl z-30 shadow-2xl border-t border-slate-200/80 dark:border-slate-800">
            <ul className="flex justify-around items-center">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <li key={item.path}>
                    <button 
                      onClick={() => navigate(item.path)}
                      className={`flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-2xl transition-all active:scale-90 ${
                        isActive 
                          ? 'text-primary font-bold scale-105 bg-primary/10 dark:bg-primary/20' 
                          : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
                      }`}
                    >
                      <span className={`material-symbols-outlined text-[24px] ${isActive ? 'fill-current font-bold' : ''}`}>
                          {item.icon}
                      </span>
                      <span className={`text-[10px] tracking-tight ${isActive ? 'font-black' : 'font-semibold'}`}>{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {/* Native Home Indicator */}
            <div className="w-32 h-1 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mt-2 opacity-80"></div>
          </nav>
        </>
      )}
    </div>
  );
};
