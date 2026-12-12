import React, { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Compass, BookMarked, Volume2, Gamepad2, Trophy, X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export default function Sidebar({ mobileOpen = false, onCloseMobile }) {
  const { language, t } = useLanguage();

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onCloseMobile?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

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
      to: '/pronunciation',
      label: t('nav.pronunciation'),
      icon: Volume2,
    },
    {
      to: '/games',
      label: t('nav.games'),
      icon: Gamepad2,
    },
    {
      to: '/leaderboard',
      label: t('nav.leaderboard'),
      icon: Trophy,
    },
  ];

  const renderNavLinks = (onNavigate) => (
    <nav className="flex-1 space-y-2">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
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
  );

  return (
    <>
      <aside className="hidden md:flex flex-col w-64 h-screen sticky top-0 bg-white dark:bg-gray-800 border-r border-gray-200/80 dark:border-gray-700/80 p-5 select-none z-30 transition-colors">
        {/* Brand Name */}
        <div className="flex items-center px-3 py-2 mb-4">
          <span className="text-2xl font-black bg-gradient-to-r from-primary-600 to-emerald-500 bg-clip-text text-transparent leading-none block">
            HNB
          </span>
        </div>

        {/* Main Navigation (Chính xác 3 mục theo PRD) */}
        {renderNavLinks()}
      </aside>

      {/* Mobile Drawer Sidebar (khi nhấn nút 3 gạch ở HeaderBar) */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs animate-fadeIn"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex flex-col w-64 max-w-[80vw] h-full bg-white dark:bg-gray-800 border-r border-gray-200/80 dark:border-gray-700/80 p-5 shadow-2xl select-none transition-colors animate-fadeIn">
            <div className="flex items-center justify-between px-3 py-2 mb-4">
              <span className="text-2xl font-black bg-gradient-to-r from-primary-600 to-emerald-500 bg-clip-text text-transparent leading-none block">
                HNB
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label={language === 'en' ? 'Close menu' : 'Đóng menu'}
                className="p-1.5 rounded-xl text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700/50 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {renderNavLinks(onCloseMobile)}
          </aside>
        </div>
      )}
    </>
  );
}

