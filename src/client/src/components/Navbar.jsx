import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { FiMic, FiGrid } from 'react-icons/fi';
import UserAvatarMenu from './UserAvatarMenu';

export default function Navbar() {
  const { user } = useAuth();
  const { isVi } = useLanguage();
  const location = useLocation();

  const isActive = (path) => location.pathname.startsWith(path);

  return (
    <nav className="navbar">
      <Link to="/dashboard" className="navbar-brand">
        <span style={{ fontSize: '1.5rem' }}>🎙️</span>
        <span className="gradient-text">SpeakAI</span>
      </Link>

      <div className="navbar-nav">
        <Link to="/dashboard" className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}>
          <FiGrid style={{ marginRight: 4 }} />
          <span className="hide-mobile">Dashboard</span>
        </Link>
        <Link to="/scenarios" className={`nav-link ${isActive('/scenarios') ? 'active' : ''}`}>
          <FiMic style={{ marginRight: 4 }} />
          <span className="hide-mobile">{isVi ? 'Luyện tập' : 'Practice'}</span>
        </Link>

        {/* Streak */}
        {user?.streak > 0 && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '6px 12px', background: 'rgba(255, 122, 0, 0.1)',
            border: '1px solid rgba(255, 122, 0, 0.35)', borderRadius: 20,
            fontSize: '0.82rem', color: '#FF7A00', fontWeight: 800,
          }}>
            🔥 {user.streak} {isVi ? 'Ngày' : 'd'}
          </div>
        )}

        {/* Avatar Profile Popup (Theme, Language, Profile, Logout) */}
        <UserAvatarMenu />
      </div>
    </nav>
  );
}
