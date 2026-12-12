import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Flame, Zap, Moon, Sun, Globe, LogOut, User, ChevronDown, Menu, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import api from '../../services/api';

export default function HeaderBar({ onOpenMobileMenu }) {
  const { user, logout, updateUser } = useAuth();
  const { theme, isDark, toggleTheme } = useTheme();
  const { language, toggleLanguage, changeLanguage, isEnMode, t } = useLanguage();
  const navigate = useNavigate();

  const [dropdownOpen, setDropdownOpen] = useState(false);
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

  // Xử lý đặt ngôn ngữ & đồng bộ lên backend
  const handleSetLanguage = async (nextLang) => {
    if (nextLang === language) return;
    changeLanguage(nextLang);
    try {
      await api.put('/users/preferences', { language: nextLang });
      updateUser({ preferences: { ...user?.preferences, language: nextLang } });
    } catch (err) {
      console.warn('Lỗi đồng bộ ngôn ngữ lên máy chủ:', err.message);
    }
  };

  const handleToggleLanguage = () => {
    const nextLang = language === 'vi' ? 'en' : 'vi';
    handleSetLanguage(nextLang);
  };

  return (
    <>
      <header className="h-16 px-4 sm:px-8 border-b border-gray-200/80 dark:border-gray-800 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md sticky top-0 z-20 flex items-center justify-between transition-colors">
        {/* Left: Mobile Hamburger Menu + Brand */}
        <div className="flex md:hidden items-center gap-2.5">
          {onOpenMobileMenu && (
            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label={language === 'en' ? 'Open menu' : 'Mở menu'}
              className="p-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-750 hover:border-primary-500 transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
          <span className="font-black text-lg bg-gradient-to-r from-primary-600 to-emerald-500 bg-clip-text text-transparent">
            HNB
          </span>
        </div>

        {/* Right Section: Streak, XP & Avatar Dropdown theo phong cách hiện đại */}
        <div className="flex items-center space-x-2.5 sm:space-x-3 ml-auto">
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 hover:border-emerald-400 text-emerald-700 dark:text-emerald-300 font-bold text-xs shadow-xs transition"
              title="Mở trang Quản trị hệ thống (Admin Portal)"
            >
              <ShieldCheck className="w-4 h-4" />
              <span className="hidden sm:inline">Admin Portal</span>
            </Link>
          )}
          {/* Chuỗi ngày học (Streak) */}
          <div
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200/60 dark:border-orange-800/40 text-orange-600 dark:text-orange-400 font-bold text-xs shadow-xs"
            title={`${user?.streakDays ?? 0} ${language === 'en' ? 'day streak' : 'ngày liên tiếp'}`}
          >
            <Flame className="w-4 h-4 text-orange-500 fill-orange-500 animate-pulse" />
            <span>{user?.streakDays ?? 0}</span>
            <span className="hidden sm:inline font-medium">
              {language === 'en' ? ((user?.streakDays ?? 0) === 1 ? 'day' : 'days') : 'ngày'}
            </span>
          </div>

          {/* Điểm kinh nghiệm (XP) - Click mở Bảng xếp hạng */}
          <Link
            to="/leaderboard"
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-800/40 hover:border-amber-400 text-amber-600 dark:text-amber-400 font-bold text-xs shadow-xs transition hover:scale-105"
            title={language === 'en' ? `${user?.xp ?? 0} XP • View Leaderboard` : `${user?.xp ?? 0} XP • Xem Bảng xếp hạng`}
          >
            <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span>{user?.xp ?? 0}</span>
            <span className="hidden sm:inline font-medium">XP</span>
          </Link>

          {/* Cụm chuyển đổi Ngôn ngữ [ VI | EN ] trực quan, hiển thị rõ ràng ngôn ngữ đang kích hoạt */}
          <div className="flex items-center p-0.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 shadow-xs">
            <button
              type="button"
              onClick={() => handleSetLanguage('vi')}
              className={`px-2 sm:px-2.5 py-1 rounded-lg text-xs font-black transition-all ${
                language === 'vi'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
              title="Tiếng Việt (Bấm để chọn)"
            >
              VI
            </button>
            <button
              type="button"
              onClick={() => handleSetLanguage('en')}
              className={`px-2 sm:px-2.5 py-1 rounded-lg text-xs font-black transition-all ${
                language === 'en'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
              title="English (Click to select)"
            >
              EN
            </button>
          </div>

          {/* Avatar Menu Thả Xuống */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center space-x-2 p-1.5 pl-2 pr-3 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-primary-500 transition-all bg-white dark:bg-gray-800 shadow-xs cursor-pointer"
            >
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user?.fullName || 'Avatar'}
                  className="w-7 h-7 rounded-lg object-cover shadow-xs"
                />
              ) : (
                <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-primary-600 to-emerald-500 flex items-center justify-center text-white font-bold text-xs shadow-xs">
                  {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                </div>
              )}
              <span className="text-xs font-bold text-gray-800 dark:text-gray-100 hidden sm:inline">
                {user?.fullName || (language === 'en' ? 'Learner' : 'Người học')}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
            </button>

            {/* Menu Popup */}
            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white dark:bg-gray-800 shadow-xl border border-gray-100 dark:border-gray-700 py-2 z-50 animate-fadeIn">
                {/* Header Profile Info */}
                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate('/profile');
                  }}
                  className="w-full text-left px-4 py-3 border-b border-gray-100 dark:border-gray-700/80 hover:bg-gray-50 dark:hover:bg-gray-750/60 transition cursor-pointer"
                >
                  <p className="font-bold text-sm text-gray-900 dark:text-white truncate">
                    {user?.fullName || (language === 'en' ? 'Learner' : 'Người học')}
                  </p>
                  <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                </button>

                {/* Menu Items */}
                <div className="p-2 space-y-1 text-xs">
                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      navigate('/profile');
                    }}
                    className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-750 transition cursor-pointer"
                  >
                    <User className="w-4 h-4 text-gray-500" />
                    <span>{t('header.profile')}</span>
                  </button>

                  {user?.role === 'admin' && (
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        navigate('/admin');
                      }}
                      className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 font-semibold transition cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Quản trị hệ thống (Admin)</span>
                    </button>
                  )}

                  <button
                    onClick={handleToggleTheme}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-750 transition"
                  >
                    <div className="flex items-center space-x-2.5">
                      {isDark ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-indigo-500" />}
                      <span>{isDark ? t('header.lightMode') : t('header.darkMode')}</span>
                    </div>
                    <span className="text-[10px] uppercase font-bold text-gray-400 bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded">
                      {theme}
                    </span>
                  </button>

                  <button
                    onClick={handleToggleLanguage}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-750 transition"
                  >
                    <div className="flex items-center space-x-2.5">
                      <Globe className="w-4 h-4 text-primary-500" />
                      <span>{language === 'vi' ? 'Tiếng Anh' : 'Vietnamese'}</span>
                    </div>
                    <span className="text-[10px] uppercase font-bold text-primary-600 bg-primary-50 dark:bg-primary-950 px-1.5 py-0.5 rounded">
                      {language}
                    </span>
                  </button>
                </div>

                {/* Đăng xuất */}
                <div className="p-2 pt-1 border-t border-gray-100 dark:border-gray-700/80">
                  <button
                    onClick={logout}
                    className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition text-xs font-semibold"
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
    </>
  );
}
