import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Compass, BookMarked, Sparkles } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export default function Sidebar() {
  const { t } = useLanguage();

  const navItems = [
    {
      to: '/dashboard',
      label: t('nav.dashboard'),
      icon: LayoutDashboard,
    },
    {
      to: '/scenarios',
      label: t('nav.scenarios'),
      icon: Compass,
    },
    {
      to: '/vocabularies',
      label: t('nav.vocabulary'),
      icon: BookMarked,
    },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 h-screen sticky top-0 bg-white dark:bg-gray-800 border-r border-gray-200/80 dark:border-gray-700/80 p-5 select-none z-30 transition-colors">
      {/* Brand Logo */}
      <div className="flex items-center space-x-3 px-3 py-4 mb-6">
        <div className="w-10 h-10 rounded-2xl bg-primary-600 flex items-center justify-center text-white font-black text-xl shadow-md shadow-primary-600/30">
          S
        </div>
        <div>
          <span className="text-2xl font-black bg-gradient-to-r from-primary-600 to-emerald-500 bg-clip-text text-transparent leading-none block">
            SpeakingAI
          </span>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mt-0.5">
            English Practice
          </span>
        </div>
      </div>

      {/* Main Navigation (Chính xác 3 mục theo PRD) */}
      <nav className="flex-1 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3.5 rounded-2xl font-bold text-sm transition-all duration-200 ${
                  isActive
                    ? 'bg-primary-50 dark:bg-primary-950/60 text-primary-600 dark:text-primary-400 shadow-sm border border-primary-100 dark:border-primary-900/50'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100/80 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-white'
                }`
              }
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Mini Motivational Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-br from-primary-50 to-emerald-50 dark:from-gray-900 dark:to-primary-950/40 border border-primary-100/60 dark:border-primary-800/40">
        <div className="flex items-center space-x-2 text-primary-700 dark:text-primary-300 text-xs font-bold mb-1">
          <Sparkles className="w-4 h-4 text-primary-600" />
          <span>Mẹo học hôm nay</span>
        </div>
        <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">
          Nói chậm, tròn vành rõ chữ bằng tiếng Anh giúp não bộ ghi nhớ phát âm sâu hơn.
        </p>
      </div>
    </aside>
  );
}

