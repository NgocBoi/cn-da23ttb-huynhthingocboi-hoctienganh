import React, { useState, useRef, useEffect } from 'react';
import { Flame, Zap, Moon, Sun, Globe, LogOut, User, ChevronDown } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import ProfileModal from './ProfileModal';
import api from '../../services/api';

export default function HeaderBar() {
  const { user, logout, updateUser } = useAuth();
  const { theme, isDark, toggleTheme } = useTheme();
  const { language, toggleLanguage, t } = useLanguage();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Xử lý đổi theme & đồng bộ lên backend
  const handleToggleTheme = async () => {
    const nextTheme = isDark ? 'light' : 'dark';
    toggleTheme();
    try {
      await api.put('/users/preferences', { theme: nextTheme });
      updateUser({ preferences: { ...user?.preferences, theme: nextTheme } });
    } catch (err) {
      console.warn('Lỗi đồng bộ theme lên máy chủ:', err.message);
    }
  };

  // Xử lý đổi ngôn ngữ & đồng bộ lên backend
  const handleToggleLanguage = async () => {
    const nextLang = language === 'vi' ? 'en' : 'vi';
    toggleLanguage();
    try {
      await api.put('/users/preferences', { language: nextLang });
      updateUser({ preferences: { ...user?.preferences, language: nextLang } });
    } catch (err) {
      console.warn('Lỗi đồng bộ ngôn ngữ lên máy chủ:', err.message);
    }
  };

  return (
    <>
      <header className="h-16 px-4 sm:px-8 border-b border-gray-200/80 dark:border-gray-700/80 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md sticky top-0 z-20 flex items-center justify-between transition-colors">
        {/* Left: Mobile Brand (hidden on Desktop) */}
        <div className="flex md:hidden items-center space-x-2">
          <div className="w-8 h-8 rounded-xl bg-primary-600 flex items-center justify-center text-white font-extrabold text-sm">
            S
          </div>
          <span className="font-black text-lg bg-gradient-to-r from-primary-600 to-emerald-500 bg-clip-text text-transparent">
            SpeakingAI
          </span>
        </div>

        <div className="hidden md:block">
          {/* Trống bên trái trên desktop vì đã có Sidebar */}
        </div>

        {/* Right Section: Streak, XP & Avatar Dropdown */}
        <div className="flex items-center space-x-3 sm:space-x-4 ml-auto">
          {/* Chuỗi ngày học (Streak) */}
          <div
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-orange-50 dark:bg-orange-950/40 border border-orange-200/60 dark:border-orange-800/40 text-orange-600 dark:text-orange-400 font-extrabold text-xs shadow-sm"
            title={`${user?.streakDays || 0} ${t('header.streak')}`}
          >
            <Flame className="w-4 h-4 text-orange-500 animate-bounce" />
            <span>{user?.streakDays || 0}</span>
            <span className="hidden sm:inline font-semibold">{t('header.streak')}</span>
          </div>

          {/* Điểm kinh nghiệm (XP) */}
          <div
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-800/40 text-amber-600 dark:text-amber-400 font-extrabold text-xs shadow-sm"
            title={`${user?.xp || 0} XP`}
          >
            <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span>{user?.xp || 0}</span>
            <span className="font-semibold">{t('header.xp')}</span>
          </div>

          {/* Avatar Menu Thả Xuống */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center space-x-2 p-1 pl-1.5 pr-2 rounded-full border border-gray-200 dark:border-gray-700 hover:border-primary-500 transition-all bg-white dark:bg-gray-800 shadow-sm"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary-600 to-emerald-400 flex items-center justify-center text-white font-extrabold text-sm shadow-sm">
                {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </button>

            {/* Menu Popup */}
            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white dark:bg-gray-800 shadow-2xl border border-gray-100 dark:border-gray-700 py-2 z-50 animate-fadeIn">
                {/* Header Profile Info */}
                <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700/80">
                  <p className="font-bold text-sm text-gray-900 dark:text-white truncate">
                    {user?.fullName || 'Người học'}
                  </p>
                  <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                </div>

                {/* Menu Items */}
                <div className="p-1 space-y-1">
                  {/* Xem hồ sơ */}
                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      setProfileModalOpen(true);
                    }}
                    className="w-full flex items-center space-x-3 px-3 py-2 rounded-xl text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/60 transition"
                  >
                    <User className="w-4 h-4 text-gray-500" />
                    <span>{t('header.profile')}</span>
                  </button>

                  {/* Chuyển Dark / Light mode */}
                  <button
                    onClick={handleToggleTheme}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/60 transition"
                  >
                    <div className="flex items-center space-x-3">
                      {isDark ? (
                        <Sun className="w-4 h-4 text-amber-500" />
                      ) : (
                        <Moon className="w-4 h-4 text-indigo-500" />
                      )}
                      <span>{isDark ? t('header.lightMode') : t('header.darkMode')}</span>
                    </div>
                    <span className="text-[10px] uppercase font-bold text-gray-400">
                      {theme}
                    </span>
                  </button>

                  {/* Chuyển Tiếng Anh / Tiếng Việt */}
                  <button
                    onClick={handleToggleLanguage}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/60 transition"
                  >
                    <div className="flex items-center space-x-3">
                      <Globe className="w-4 h-4 text-emerald-500" />
                      <span>{t('header.language')}</span>
                    </div>
                    <span className="text-[10px] uppercase font-bold text-gray-400 px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-700">
                      {language}
                    </span>
                  </button>
                </div>

                {/* Đăng xuất */}
                <div className="pt-1 mt-1 border-t border-gray-100 dark:border-gray-700/80 p-1">
                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center space-x-3 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{t('header.logout')}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Modal Profile */}
      <ProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
      />
    </>
  );
}

