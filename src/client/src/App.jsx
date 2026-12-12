import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import { Sparkles, ArrowRight, MessageSquare, Mic, BookOpen, LogOut } from 'lucide-react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import ScenariosPage from './pages/ScenariosPage';
import VocabularyPage from './pages/VocabularyPage';
import VocabularySetDetailPage from './pages/VocabularySetDetailPage';
import VocabularyReviewPage from './pages/VocabularyReviewPage';
import GamesPage from './pages/GamesPage';
import WordMatchGamePage from './pages/WordMatchGamePage';
import SentenceBridgeGamePage from './pages/SentenceBridgeGamePage';
import BubblePopGamePage from './pages/BubblePopGamePage';
import LeaderboardPage from './pages/LeaderboardPage';
import ChatPage from './pages/ChatPage';
import ProfilePage from './pages/ProfilePage';
import PronunciationPage from './pages/PronunciationPage';
import AppShell from './components/layout/AppShell';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminUserDetailPage from './pages/admin/AdminUserDetailPage';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminScenariosPage from './pages/admin/AdminScenariosPage';
import AdminScenarioEditorPage from './pages/admin/AdminScenarioEditorPage';
import AdminAiMonitorPage from './pages/admin/AdminAiMonitorPage';
import AdminOnboardingSurveyPage from './pages/admin/AdminOnboardingSurveyPage';

// Protected Route Component
function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="w-8 h-8 border-3 border-primary-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// Public-Only Route Component (Chuyển hướng nếu đã đăng nhập)
function AdminRoute({ children }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  if (user?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function AdminLoginRoute({ children }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isAuthenticated) {
    if (user?.role === 'admin') {
      return <Navigate to="/admin" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function getSafeRedirect(search) {
  const raw = new URLSearchParams(search).get('redirect');
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) {
    return null;
  }
  return raw;
}

function PublicOnlyRoute({ children }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();
  const safeRedirect = getSafeRedirect(location.search);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="w-8 h-8 border-3 border-primary-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isAuthenticated) {
    if (user?.role === 'admin') {
      return <Navigate to="/admin" replace />;
    }
    if (!user?.cefrLevel && !user?.hasCompletedPlacement) {
      return (
        <Navigate
          to={safeRedirect ? `/onboarding?redirect=${encodeURIComponent(safeRedirect)}` : '/onboarding'}
          replace
        />
      );
    }
    return <Navigate to={safeRedirect || '/dashboard'} replace />;
  }

  return children;
}

// Điều hướng trang chủ: Người dùng đã đăng nhập chuyển thẳng vào Dashboard, khách xem LandingPage
function RootRoute() {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="w-8 h-8 border-3 border-primary-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isAuthenticated) {
    if (user?.role === 'admin') {
      return <Navigate to="/admin" replace />;
    }
    if (!user?.cefrLevel && !user?.hasCompletedPlacement) {
      return <Navigate to="/onboarding" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return <LandingPage />;
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <Router>
            <Routes>
              {/* Trang chủ: tự động chuyển vào Dashboard nếu đã đăng nhập */}
              <Route path="/" element={<RootRoute />} />

              {/* Public Only (chỉ dành cho khách chưa đăng nhập) */}
              <Route
                path="/login"
                element={
                  <PublicOnlyRoute>
                    <LoginPage />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicOnlyRoute>
                    <RegisterPage />
                  </PublicOnlyRoute>
                }
              />

              {/* Onboarding Survey (tạm ẩn Placement Test, chuyển hướng về khảo sát) */}
              <Route
                path="/onboarding"
                element={
                  <ProtectedRoute>
                    <OnboardingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/placement-test"
                element={<Navigate to="/onboarding" replace />}
              />

              {/* App Shell Protected Routes: Dashboard, Scenarios, Vocabularies */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <AppShell>
                      <DashboardPage />
                    </AppShell>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/scenarios"
                element={
                  <ProtectedRoute>
                    <AppShell>
                      <ScenariosPage />
                    </AppShell>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/vocabularies"
                element={
                  <ProtectedRoute>
                    <AppShell>
                      <VocabularyPage />
                    </AppShell>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/vocabularies/sets/:setKey"
                element={
                  <ProtectedRoute>
                    <AppShell>
                      <VocabularySetDetailPage />
                    </AppShell>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/vocabularies/review"
                element={
                  <ProtectedRoute>
                    <AppShell>
                      <VocabularyReviewPage />
                    </AppShell>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/flashcards"
                element={
                  <ProtectedRoute>
                    <AppShell>
                      <VocabularyReviewPage />
                    </AppShell>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/games"
                element={
                  <ProtectedRoute>
                    <AppShell>
                      <GamesPage />
                    </AppShell>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/games/word-match"
                element={
                  <ProtectedRoute>
                    <AppShell>
                      <WordMatchGamePage />
                    </AppShell>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/games/sentence-bridge"
                element={
                  <ProtectedRoute>
                    <AppShell>
                      <SentenceBridgeGamePage />
                    </AppShell>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/games/bubble-pop"
                element={
                  <ProtectedRoute>
                    <AppShell>
                      <BubblePopGamePage />
                    </AppShell>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/leaderboard"
                element={
                  <ProtectedRoute>
                    <AppShell>
                      <LeaderboardPage />
                    </AppShell>
                  </ProtectedRoute>
                }
              />

              {/* Phòng Chat Hội Thoại Luyện Nói theo lượt */}
              <Route
                path="/sessions/:id/chat"
                element={
                  <ProtectedRoute>
                    <AppShell>
                      <ChatPage />
                    </AppShell>
                  </ProtectedRoute>
                }
              />

              {/* Trang Hồ sơ người dùng */}
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <AppShell>
                      <ProfilePage />
                    </AppShell>
                  </ProtectedRoute>
                }
              />

              {/* Trang Phát âm IPA (Nguyên âm & Phụ âm) */}
              <Route
                path="/pronunciation"
                element={
                  <ProtectedRoute>
                    <AppShell>
                      <PronunciationPage />
                    </AppShell>
                  </ProtectedRoute>
                }
              />

              {/* Khu vực Quản trị viên (Admin Portal) */}
              <Route
                path="/admin/login"
                element={
                  <AdminLoginRoute>
                    <AdminLoginPage />
                  </AdminLoginRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminDashboardPage />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <AdminRoute>
                    <AdminUsersPage />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/users/:id"
                element={
                  <AdminRoute>
                    <AdminUserDetailPage />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/audit-logs"
                element={<Navigate to="/admin" replace />}
              />
              <Route
                path="/admin/scenarios"
                element={
                  <AdminRoute>
                    <AdminScenariosPage />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/scenarios/new"
                element={
                  <AdminRoute>
                    <AdminScenarioEditorPage />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/scenarios/:id"
                element={
                  <AdminRoute>
                    <AdminScenarioEditorPage />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/ai-monitor"
                element={
                  <AdminRoute>
                    <AdminAiMonitorPage />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/onboarding-survey"
                element={
                  <AdminRoute>
                    <AdminOnboardingSurveyPage />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/placement"
                element={<Navigate to="/admin/onboarding-survey" replace />}
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Router>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
