import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Compass, BookMarked, Trophy } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export default function BottomNav() {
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
    {
      to: '/leaderboard',
      label: t('nav.leaderboard'),
      icon: Trophy,
    },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md border-t border-gray-200 dark:border-gray-700/80 px-4 py-2 z-40 flex items-center justify-around select-none">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
                isActive
                  ? 'text-primary-600 dark:text-primary-400 font-bold'
                  : 'text-gray-500 dark:text-gray-400 font-medium'
              }`
            }
          >
            <Icon className="w-5 h-5 mb-1" />
            <span className="text-[11px] truncate max-w-[80px]">{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}

