import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Dashboard from './pages/Dashboard';
import ScenariosPage from './pages/ScenariosPage';
import SpeakingRoom from './pages/SpeakingRoom';
import SessionReport from './pages/SessionReport';
import ProfilePage from './pages/ProfilePage';
import WordbookPage from './pages/WordbookPage';
import LeaderboardPage from './pages/LeaderboardPage';
import AppLayout from './components/AppLayout';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--bg-base)' }}>
      <div className="loader" />
    </div>
  );
  return user ? children : <Navigate to="/login" replace />;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/dashboard" replace /> : children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

      {/* Immersive Voice Practice Chamber (Full-screen focus) */}
      <Route path="/speak/:scenarioId" element={<PrivateRoute><SpeakingRoom /></PrivateRoute>} />

      {/* Main App Workspace with Sidebar Navigation */}
      <Route element={<PrivateRoute><AppLayout /></PrivateRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/scenarios" element={<ScenariosPage />} />
        <Route path="/wordbook" element={<WordbookPage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/report/:sessionId" element={<SessionReport />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <LanguageProvider>
          <BrowserRouter>
            <Toaster
              position="top-right"
              toastOptions={{
                style: { background: 'var(--bg-surface)', color: 'var(--text-primary)', border: '1px solid var(--border)' },
                success: { iconTheme: { primary: '#499A13', secondary: '#fff' } },
              }}
            />
            <AppRoutes />
          </BrowserRouter>
        </LanguageProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}
