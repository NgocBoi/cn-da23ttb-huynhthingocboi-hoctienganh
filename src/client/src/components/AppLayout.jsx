import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import {
  FiGrid, FiMic, FiBook, FiAward,
  FiLogOut, FiMenu, FiX, FiChevronLeft, FiChevronRight, FiGlobe, FiSun, FiMoon,
} from 'react-icons/fi';
import UserAvatarMenu from './UserAvatarMenu';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { language, setLanguage, isVi } = useLanguage();
  const { theme, toggleTheme, isLight } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  // Sidebar collapse & mobile drawer states
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem('speakai_sidebar_collapsed') === 'true';
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  // Toggle collapse
  const toggleCollapse = () => {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem('speakai_sidebar_collapsed', String(next));
  };

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // User stats for header
  const xp = user?.xp || 0;
  const streak = user?.streak || 0;

  // Page title mapping for header
  const getPageInfo = () => {
    const path = location.pathname;
    if (path.startsWith('/dashboard')) {
      return isVi
        ? { title: 'Bảng điều khiển', subtitle: 'Tổng quan chiến binh & tiến độ' }
        : { title: 'Dashboard', subtitle: 'Learner overview & learning progress' };
    }
    if (path.startsWith('/scenarios')) {
      return isVi
        ? { title: 'Luyện nói phản xạ', subtitle: 'Kho tình huống & từ vựng hội thoại' }
        : { title: 'Speaking Scenarios', subtitle: 'Roleplay scenarios & key vocabulary' };
    }
    if (path.startsWith('/wordbook')) {
      return isVi
        ? { title: 'Sổ từ vựng', subtitle: 'Các từ vựng đã lưu trong khi thực hành' }
        : { title: 'Wordbook', subtitle: 'Saved vocabulary during practice sessions' };
    }
    if (path.startsWith('/leaderboard')) {
      return isVi
        ? { title: 'Bảng xếp hạng', subtitle: 'Đấu trường thi đua học viên tuần & tháng' }
        : { title: 'Leaderboard', subtitle: 'Weekly & monthly learner rankings' };
    }
    if (path.startsWith('/profile')) {
      return isVi
        ? { title: 'Hồ sơ & Cài đặt', subtitle: 'Cài đặt tài khoản, ngôn ngữ & mục tiêu' }
        : { title: 'Profile & Settings', subtitle: 'Account settings, language & goals' };
    }
    if (path.startsWith('/report')) {
      return isVi
        ? { title: 'Báo cáo buổi học', subtitle: 'Chi tiết điểm phản xạ & góp ý AI' }
        : { title: 'Session Report', subtitle: 'Detailed scores & AI feedback' };
    }
    if (path.startsWith('/speak')) {
      return isVi
        ? { title: 'Phòng luyện nói AI', subtitle: 'Hội thoại trực tiếp thời gian thực' }
        : { title: 'AI Speaking Room', subtitle: 'Live 1-on-1 real-time voice conversation' };
    }
    return { title: 'SpeakAI', subtitle: 'AI Speaking Partner' };
  };

  const pageInfo = getPageInfo();

  // Primary navigation items (4 core sections)
  const navItems = [
    {
      id: 'dashboard',
      label: isVi ? 'Tổng quan' : 'Dashboard',
      icon: FiGrid,
      path: '/dashboard',
    },
    {
      id: 'scenarios',
      label: isVi ? 'Luyện nói' : 'Scenarios',
      icon: FiMic,
      path: '/scenarios',
    },
    {
      id: 'wordbook',
      label: isVi ? 'Sổ từ vựng' : 'Wordbook',
      icon: FiBook,
      path: '/wordbook',
    },
    {
      id: 'leaderboard',
      label: isVi ? 'Bảng xếp hạng' : 'Leaderboard',
      icon: FiAward,
      path: '/leaderboard',
    },
  ];

  const sidebarWidth = collapsed ? 80 : 240;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', display: 'flex', color: 'var(--text-primary)' }}>
      {/* ──────────────────────────────────────────────────────────
          1. BACKDROP FOR MOBILE DRAWER
      ────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.7)',
              backdropFilter: 'blur(6px)',
              zIndex: 998,
            }}
          />
        )}
      </AnimatePresence>

      {/* ──────────────────────────────────────────────────────────
          2. SIDEBAR NAVIGATION
      ────────────────────────────────────────────────────────── */}
      <aside
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          width: sidebarWidth,
          background: 'var(--bg-surface)',
          borderRight: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 999,
          transition: 'width 0.25s cubic-bezier(0.4, 0, 0.2, 1), transform 0.25s ease',
          boxShadow: isLight ? '4px 0 20px rgba(0,0,0,0.03)' : '10px 0 30px rgba(0,0,0,0.3)',
          overflowX: 'hidden',
          overflowY: 'auto',
        }}
        className={`app-sidebar ${mobileOpen ? 'mobile-open' : ''}`}
      >
        {/* Sidebar Brand Header */}
        <div style={{
          padding: collapsed ? '20px 14px' : '22px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
          borderBottom: '1px solid var(--border)',
          minHeight: 74,
        }}>
          {!collapsed ? (
            <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
              <div style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #58CC02, #3b8800)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.2rem',
                boxShadow: '0 4px 12px rgba(88, 204, 2, 0.4)',
                flexShrink: 0,
              }}>
                🎙️
              </div>
              <div>
                <div style={{
                  fontSize: '1.25rem',
                  fontWeight: 900,
                  fontFamily: 'var(--font-heading)',
                  letterSpacing: '-0.02em',
                  background: 'linear-gradient(135deg, #FFFFFF, #CBD5E1)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}>
                  Speak<span style={{ color: '#58CC02', WebkitTextFillColor: '#58CC02' }}>AI</span>
                </div>
              
              </div>
            </Link>
          ) : (
            <Link to="/dashboard" style={{ textDecoration: 'none' }}>
              <div style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #58CC02, #3b8800)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.3rem',
                boxShadow: '0 4px 12px rgba(88, 204, 2, 0.4)',
              }}>
                🎙️
              </div>
            </Link>
          )}

          {/* Desktop Collapse Toggle */}
          <button
            onClick={toggleCollapse}
            className="hide-mobile"
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: 8,
              width: 28,
              height: 28,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#94A3B8',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
            title={collapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
          >
            {collapsed ? <FiChevronRight size={16} /> : <FiChevronLeft size={16} />}
          </button>

          {/* Mobile Close Button */}
          <button
            onClick={() => setMobileOpen(false)}
            className="show-mobile-only"
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94A3B8',
              cursor: 'pointer',
            }}
          >
            <FiX size={22} />
          </button>
        </div>

        {/* Navigation Menu */}
        <div style={{ padding: '16px 10px', flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {navItems.map((item) => {
            const isActive = item.path && location.pathname.startsWith(item.path);
            const Icon = item.icon;

            const content = (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: collapsed ? '12px 0' : '11px 14px',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  borderRadius: 14,
                  background: isActive ? 'linear-gradient(90deg, rgba(88, 204, 2, 0.18), rgba(88, 204, 2, 0.04))' : 'transparent',
                  border: isActive ? '1px solid rgba(88, 204, 2, 0.3)' : '1px solid transparent',
                  color: isActive ? '#58CC02' : 'var(--text-secondary)',
                  fontWeight: isActive ? 800 : 600,
                  fontSize: '0.92rem',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  position: 'relative',
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'var(--bg-subtle)';
                    e.currentTarget.style.color = 'var(--text-primary)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = 'var(--text-secondary)';
                  }
                }}
              >
                <Icon size={20} style={{ flexShrink: 0, color: isActive ? '#58CC02' : 'inherit' }} />

                {!collapsed && (
                  <span style={{ flex: 1, whiteSpace: 'nowrap' }}>{item.label}</span>
                )}

                {/* Left Active indicator pip */}
                {isActive && (
                  <div style={{
                    position: 'absolute',
                    left: 0,
                    top: '25%',
                    bottom: '25%',
                    width: 3.5,
                    borderRadius: '0 4px 4px 0',
                    background: '#58CC02',
                    boxShadow: '0 0 10px #58CC02',
                  }} />
                )}
              </div>
            );

            return item.path ? (
              <Link to={item.path} key={item.id} style={{ textDecoration: 'none' }}>
                {content}
              </Link>
            ) : (
              <div key={item.id} onClick={item.action}>
                {content}
              </div>
            );
          })}
        </div>

        {/* Sidebar Footer */}
        <div style={{
          padding: collapsed ? '16px 10px' : '16px 18px',
          borderTop: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
        }}>
          {!collapsed ? (
            <>
              <button
                onClick={handleLogout}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  cursor: 'pointer',
                  padding: '6px 8px',
                  borderRadius: 8,
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#ef4444'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
              >
                <FiLogOut size={16} /> Đăng xuất
              </button>
              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 800 }}>v2.6</span>
            </>
          ) : (
            <button
              onClick={handleLogout}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                padding: 6,
              }}
              title="Đăng xuất"
            >
              <FiLogOut size={18} />
            </button>
          )}
        </div>
      </aside>

      {/* ──────────────────────────────────────────────────────────
          3. MAIN CONTENT WORKSPACE & APP HEADER
      ────────────────────────────────────────────────────────── */}
      <div
        style={{
          flex: 1,
          marginLeft: sidebarWidth,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          transition: 'margin-left 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
        className="app-main-workspace"
      >
        {/* Top App Header */}
        <header
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 90,
            height: 70,
            background: 'var(--bg-glass)',
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 28px',
          }}
          className="app-header"
        >
          {/* Left: Mobile hamburger & breadcrumbs */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button
              onClick={() => setMobileOpen(true)}
              className="show-mobile-only"
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border)',
                borderRadius: 8,
                width: 36,
                height: 36,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-primary)',
                cursor: 'pointer',
              }}
            >
              <FiMenu size={20} />
            </button>

            <div>
              <div style={{ fontSize: '1.05rem', fontWeight: 900, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
                {pageInfo.title}
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }} className="hide-mobile">
                {pageInfo.subtitle}
              </div>
            </div>
          </div>

          {/* Right: Streak & User Avatar Profile Menu */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* Streak Pill */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 14px',
              borderRadius: 14,
              background: isLight ? 'rgba(255, 122, 0, 0.1)' : 'linear-gradient(135deg, rgba(255, 122, 0, 0.12), rgba(15, 23, 42, 0.8))',
              border: '1px solid rgba(255, 122, 0, 0.35)',
              fontSize: '0.82rem',
              fontWeight: 800,
              color: '#FF7A00',
            }}>
              <span>🔥</span>
              <span>{streak} {isVi ? 'Ngày' : 'Days'}</span>
            </div>

            {/* User Profile Avatar with dropdown popup for Theme & Language */}
            <UserAvatarMenu />
          </div>
        </header>

        {/* Dynamic Nested Page Content */}
        <div style={{ flex: 1 }}>
          <Outlet />
        </div>
      </div>

      {/* Responsive layout styles */}
      <style>{`
        @media (max-width: 1024px) {
          .app-sidebar {
            transform: translateX(-100%);
            width: 260px !important;
          }
          .app-sidebar.mobile-open {
            transform: translateX(0);
          }
          .app-main-workspace {
            margin-left: 0 !important;
          }
          .hide-mobile {
            display: none !important;
          }
          .show-mobile-only {
            display: flex !important;
          }
        }
        @media (min-width: 1025px) {
          .show-mobile-only {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
