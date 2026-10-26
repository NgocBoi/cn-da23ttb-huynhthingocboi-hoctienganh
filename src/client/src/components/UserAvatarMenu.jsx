import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { FiUser, FiLogOut, FiSun, FiMoon, FiChevronDown } from 'react-icons/fi';

export default function UserAvatarMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const { user, logout } = useAuth();
  const { theme, setTheme, isLight } = useTheme();
  const { language, setLanguage, isVi } = useLanguage();
  const navigate = useNavigate();

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleLogout = () => {
    setIsOpen(false);
    logout();
    navigate('/');
  };

  const handleProfileClick = () => {
    setIsOpen(false);
    navigate('/profile');
  };

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <div ref={menuRef} style={{ position: 'relative', display: 'inline-block' }}>
      {/* Avatar Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          background: 'transparent',
          border: 'none',
          padding: 2,
          cursor: 'pointer',
          borderRadius: 24,
          outline: 'none',
        }}
        aria-label="Menu hồ sơ cá nhân"
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #00E5FF, #58CC02)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 900,
            color: '#0F172A',
            fontSize: '0.95rem',
            boxShadow: isOpen
              ? '0 0 0 3px rgba(88, 204, 2, 0.4), 0 4px 12px rgba(0, 229, 255, 0.3)'
              : '0 2px 8px rgba(0, 229, 255, 0.25)',
            transition: 'all 0.2s ease',
          }}
        >
          {initial}
        </div>
        <FiChevronDown
          size={14}
          style={{
            color: 'var(--text-muted)',
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease',
          }}
        />
      </button>

      {/* Floating Popup Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            style={{
              position: 'absolute',
              top: 'calc(100% + 10px)',
              right: 0,
              width: 285,
              background: isLight ? '#FFFFFF' : 'var(--bg-surface, #1E293B)',
              border: '1px solid var(--border)',
              borderRadius: 20,
              boxShadow: isLight
                ? '0 16px 40px rgba(15, 23, 42, 0.14), 0 4px 12px rgba(0, 0, 0, 0.06)'
                : '0 20px 48px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.08)',
              padding: '16px',
              zIndex: 1000,
              color: 'var(--text-primary)',
            }}
          >
            {/* 1. User Info Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #00E5FF, #58CC02)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                  color: '#0F172A',
                  fontSize: '1.1rem',
                  flexShrink: 0,
                  boxShadow: '0 4px 12px rgba(88, 204, 2, 0.25)',
                }}
              >
                {initial}
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div
                  style={{
                    fontWeight: 800,
                    fontSize: '0.96rem',
                    color: 'var(--text-primary)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {user?.name || (isVi ? 'Học viên SpeakAI' : 'SpeakAI Learner')}
                </div>
                <div
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--text-muted)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    marginTop: 1,
                  }}
                >
                  {user?.email || 'learner@speakai.com'}
                </div>
                <div style={{ marginTop: 4 }}>
                  <span
                    style={{
                      display: 'inline-block',
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      padding: '2px 8px',
                      borderRadius: 6,
                      background: 'rgba(88, 204, 2, 0.14)',
                      color: '#58CC02',
                      border: '1px solid rgba(88, 204, 2, 0.25)',
                    }}
                  >
                    Level: {user?.level || 'A2'}
                  </span>
                </div>
              </div>
            </div>

            <div style={{ height: 1, background: 'var(--border)', margin: '10px 0 12px' }} />

            {/* 2. Light / Dark Mode Toggle */}
            <div style={{ marginBottom: 12 }}>
              <div
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  letterSpacing: '0.04em',
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                  marginBottom: 8,
                }}
              >
                {isVi ? 'Giao diện' : 'Appearance'}
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 6,
                  background: isLight ? '#F1F5F9' : 'rgba(15, 23, 42, 0.6)',
                  padding: 4,
                  borderRadius: 14,
                  border: '1px solid var(--border)',
                }}
              >
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    padding: '7px 10px',
                    borderRadius: 10,
                    border: 'none',
                    background: isLight ? '#FFFFFF' : 'transparent',
                    color: isLight ? '#0F172A' : 'var(--text-secondary)',
                    fontWeight: isLight ? 800 : 600,
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    boxShadow: isLight ? '0 2px 6px rgba(0, 0, 0, 0.08)' : 'none',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <FiSun size={15} color={isLight ? '#F59E0B' : '#94A3B8'} />
                  <span>{isVi ? 'Sáng' : 'Light'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    padding: '7px 10px',
                    borderRadius: 10,
                    border: 'none',
                    background: !isLight ? 'linear-gradient(135deg, #334155, #1E293B)' : 'transparent',
                    color: !isLight ? '#F8FAFC' : 'var(--text-secondary)',
                    fontWeight: !isLight ? 800 : 600,
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    boxShadow: !isLight ? '0 2px 6px rgba(0, 0, 0, 0.3)' : 'none',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <FiMoon size={15} color={!isLight ? '#818CF8' : '#94A3B8'} />
                  <span>{isVi ? 'Tối' : 'Dark'}</span>
                </button>
              </div>
            </div>

            {/* 3. Language Switcher Toggle */}
            <div style={{ marginBottom: 12 }}>
              <div
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  letterSpacing: '0.04em',
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                  marginBottom: 8,
                }}
              >
                {isVi ? 'Ngôn ngữ' : 'Language'}
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 6,
                  background: isLight ? '#F1F5F9' : 'rgba(15, 23, 42, 0.6)',
                  padding: 4,
                  borderRadius: 14,
                  border: '1px solid var(--border)',
                }}
              >
                <button
                  type="button"
                  onClick={() => setLanguage('vi')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    padding: '7px 10px',
                    borderRadius: 10,
                    border: 'none',
                    background: language === 'vi' ? 'linear-gradient(135deg, #58CC02, #46A302)' : 'transparent',
                    color: language === 'vi' ? '#FFFFFF' : 'var(--text-secondary)',
                    fontWeight: language === 'vi' ? 800 : 600,
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    boxShadow: language === 'vi' ? '0 2px 8px rgba(88, 204, 2, 0.35)' : 'none',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span>🇻🇳</span>
                  <span>Tiếng Việt</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    padding: '7px 10px',
                    borderRadius: 10,
                    border: 'none',
                    background: language === 'en' ? 'linear-gradient(135deg, #00E5FF, #00B4D8)' : 'transparent',
                    color: language === 'en' ? '#0F172A' : 'var(--text-secondary)',
                    fontWeight: language === 'en' ? 800 : 600,
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    boxShadow: language === 'en' ? '0 2px 8px rgba(0, 229, 255, 0.35)' : 'none',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span>🇬🇧</span>
                  <span>English</span>
                </button>
              </div>
            </div>

            <div style={{ height: 1, background: 'var(--border)', margin: '12px 0 10px' }} />

            {/* 4. Action Links */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <button
                type="button"
                onClick={handleProfileClick}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: 12,
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--text-primary)',
                  fontSize: '0.86rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'background 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = isLight ? '#F1F5F9' : 'rgba(255, 255, 255, 0.08)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                <FiUser size={16} color="#00E5FF" />
                <span>{isVi ? 'Hồ sơ cá nhân' : 'My Profile'}</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: 12,
                  border: 'none',
                  background: 'transparent',
                  color: '#EF4444',
                  fontSize: '0.86rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'background 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(239, 68, 68, 0.12)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                <FiLogOut size={16} color="#EF4444" />
                <span>{isVi ? 'Đăng xuất' : 'Logout'}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
