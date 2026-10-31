import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { Sparkles, ArrowRight, MessageSquare, Mic, BookOpen, LogOut } from 'lucide-react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OnboardingPage from './pages/OnboardingPage';
import PlacementTestPage from './pages/PlacementTestPage';
import DashboardPage from './pages/DashboardPage';
import ScenariosPage from './pages/ScenariosPage';
import VocabularyPage from './pages/VocabularyPage';
import AppShell from './components/layout/AppShell';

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
function PublicOnlyRoute({ children }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="w-8 h-8 border-3 border-primary-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isAuthenticated) {
    if (!user?.cefrLevel && !user?.hasCompletedPlacement) {
      return <Navigate to="/onboarding" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

// Landing Page Component
function LandingPage() {
  const { user, isAuthenticated, logout } = useAuth();
  const { t } = useLanguage();
  const [health, setHealth] = useState(null);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => setHealth(data))
      .catch((err) => console.error('Lỗi kết nối API:', err));
  }, []);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gradient-to-b from-gray-50 via-white to-primary-50/30 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 p-6 md:p-12 transition-colors">
      <header className="max-w-6xl mx-auto w-full flex items-center justify-between py-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center text-white font-extrabold text-xl shadow-md shadow-primary-600/30">
            S
          </div>
          <span className="text-2xl font-black bg-gradient-to-r from-primary-600 to-emerald-500 bg-clip-text text-transparent">
            SpeakingAI
          </span>
        </div>

        <div className="flex items-center space-x-3">
          {isAuthenticated ? (
            <div className="flex items-center space-x-3">
              <Link
                to={user?.cefrLevel ? '/dashboard' : '/onboarding'}
                className="px-4 py-2 text-sm font-bold rounded-xl bg-primary-600 text-white hover:bg-primary-700 shadow-sm transition flex items-center space-x-1.5"
              >
                <span>Vào phòng học</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                onClick={logout}
                title="Đăng xuất"
                className="p-2 text-gray-500 hover:text-rose-600 dark:text-gray-400 dark:hover:text-rose-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-semibold rounded-xl text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 transition"
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className="px-5 py-2 text-sm font-bold rounded-xl bg-primary-600 text-white hover:bg-primary-700 shadow-md shadow-primary-600/20 transition"
              >
                Bắt đầu học
              </Link>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto w-full text-center my-12">
        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-primary-100 dark:bg-primary-950/60 border border-primary-200 dark:border-primary-800/60 text-primary-700 dark:text-primary-300 text-xs font-bold mb-6 shadow-sm">
          <Sparkles className="w-4 h-4 text-primary-600" />
          <span>Luyện phản xạ giao tiếp tiếng Anh tự nhiên với Google Gemini AI</span>
        </div>

        <h1 className="text-4xl md:text-6xl font-black tracking-tight text-gray-900 dark:text-white mb-6 leading-tight">
          Cất tiếng nói tự tin trong mọi <br className="hidden md:inline" />
          <span className="bg-gradient-to-r from-primary-600 to-emerald-500 bg-clip-text text-transparent">
            tình huống giao tiếp thực tế
          </span>
        </h1>

        <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto mb-10 leading-relaxed font-normal">
          Đóng vai trực tiếp theo các bối cảnh đời sống, du lịch và công việc (A1–C1). AI phản xạ tự nhiên bằng giọng nói, không ngắt quãng sửa lỗi và phân tích chi tiết sau mỗi phiên.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
          <Link
            to={isAuthenticated ? (user?.cefrLevel ? '/dashboard' : '/onboarding') : '/register'}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-primary-600 hover:bg-primary-700 active:bg-primary-800 text-white font-bold text-base shadow-lg shadow-primary-600/30 hover:shadow-xl transition flex items-center justify-center space-x-2"
          >
            <span>Bắt đầu luyện nói ngay</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
          {!isAuthenticated && (
            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 font-bold text-base shadow-sm transition"
            >
              Đăng nhập tài khoản
            </Link>
          )}
        </div>

        {/* Feature Cards Showcase */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left my-8">
          <div className="p-6 rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/80 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-950 flex items-center justify-center text-primary-600 mb-4">
              <Mic className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-gray-900 dark:text-white mb-2">Hội thoại theo lượt (Voice & Text)</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Nói tự nhiên với micro hoặc gõ văn bản; AI nhập vai phản hồi liền mạch không ngắt lời.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/80 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 mb-4">
              <MessageSquare className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-gray-900 dark:text-white mb-2">Báo cáo & Gợi ý câu tự nhiên</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Nhận điểm tổng quan, phân tích ngữ pháp và so sánh cách diễn đạt hay hơn sau buổi học.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/80 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-teal-100 dark:bg-teal-950 flex items-center justify-center text-teal-600 mb-4">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-gray-900 dark:text-white mb-2">Flashcard ôn tập ngắt quãng</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Lưu từ vựng trực tiếp từ đoạn chat, ôn tập theo ngữ cảnh câu thực tế (Spaced Repetition).
            </p>
          </div>
        </div>

        {/* Backend Status indicator */}
        <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm text-xs mt-6">
          <div className={`w-2 h-2 rounded-full ${health ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
          <span className="text-gray-500 dark:text-gray-400">
            Backend RESTful API: {health ? 'Trực tuyến (Healthy)' : 'Đang kết nối...'}
          </span>
        </div>
      </main>

      <footer className="max-w-6xl mx-auto w-full border-t border-gray-200 dark:border-gray-800 pt-6 text-center text-xs text-gray-400">
        © 2026 SpeakingAI — Đồ án chuyên ngành Công Nghệ Thông Tin.
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <Router>
            <Routes>
              {/* Trang chủ công khai */}
              <Route path="/" element={<LandingPage />} />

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

              {/* Onboarding & Placement Test */}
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
                element={
                  <ProtectedRoute>
                    <PlacementTestPage />
                  </ProtectedRoute>
                }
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

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Router>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
