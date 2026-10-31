import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, Flame, Zap, BookOpen, Clock, PlayCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const { t } = useLanguage();

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* 1. KHU VỰC HERO / TIẾP TỤC HỌC */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary-600 via-emerald-600 to-teal-600 text-white p-6 sm:p-8 shadow-xl shadow-primary-600/20">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Chào mừng trở lại, {user?.fullName}!</span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight mb-3">
            Sẵn sàng cất tiếng nói hôm nay?
          </h1>

          <p className="text-sm sm:text-base text-primary-100 mb-6 leading-relaxed">
            Duy trì thói quen luyện phản xạ mỗi ngày giúp bạn tự tin giao tiếp tiếng Anh tự nhiên và trôi chảy.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/scenarios"
              className="px-6 py-3 rounded-2xl bg-white text-primary-700 font-extrabold text-sm shadow-md hover:bg-gray-50 active:scale-95 transition flex items-center space-x-2"
            >
              <PlayCircle className="w-5 h-5 text-primary-600" />
              <span>Khám phá Chủ đề luyện nói</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>

            <Link
              to="/vocabularies"
              className="px-5 py-3 rounded-2xl bg-primary-700/60 hover:bg-primary-700 text-white font-bold text-sm border border-white/20 backdrop-blur-sm transition flex items-center space-x-2"
            >
              <BookOpen className="w-4 h-4" />
              <span>Ôn tập từ vựng</span>
            </Link>
          </div>
        </div>

        {/* Trang trí nền */}
        <div className="absolute right-0 bottom-0 translate-x-10 translate-y-10 w-72 h-72 bg-white/10 rounded-full blur-2xl pointer-events-none" />
      </section>

      {/* 2. KHU VỰC THỐNG KÊ HOẠT ĐỘNG (LEARNING STATISTICS) */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Streak */}
        <div className="p-6 rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/80 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-orange-100 dark:bg-orange-950/60 flex items-center justify-center text-orange-500">
            <Flame className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-baseline space-x-1">
              <span className="text-2xl font-black text-gray-900 dark:text-white">
                {user?.streakDays || 0}
              </span>
              <span className="text-xs font-bold text-gray-400">ngày</span>
            </div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mt-0.5">
              Chuỗi học liên tiếp (Streak)
            </p>
          </div>
        </div>

        {/* Tổng XP */}
        <div className="p-6 rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/80 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center text-amber-500">
            <Zap className="w-6 h-6 fill-amber-500" />
          </div>
          <div>
            <div className="flex items-baseline space-x-1">
              <span className="text-2xl font-black text-gray-900 dark:text-white">
                {user?.xp || 0}
              </span>
              <span className="text-xs font-bold text-gray-400">XP</span>
            </div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mt-0.5">
              Tổng điểm kinh nghiệm
            </p>
          </div>
        </div>

        {/* Từ vựng đã học */}
        <div className="p-6 rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/80 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-teal-100 dark:bg-teal-950/60 flex items-center justify-center text-teal-500">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-baseline space-x-1">
              <span className="text-2xl font-black text-gray-900 dark:text-white">0</span>
              <span className="text-xs font-bold text-gray-400">từ</span>
            </div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mt-0.5">
              Từ vựng đã tích lũy
            </p>
          </div>
        </div>
      </section>

      {/* 3. KHU VỰC GỢI Ý CHỦ ĐỀ (RECOMMENDED SCENARIOS) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-gray-900 dark:text-white">
              Gợi ý cho trình độ của bạn ({user?.cefrLevel || 'A2'})
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Các tình huống giao tiếp phù hợp với mục tiêu "{user?.learningGoal || 'Giao tiếp đời sống'}"
            </p>
          </div>

          <Link
            to="/scenarios"
            className="text-xs font-bold text-primary-600 dark:text-primary-400 hover:underline flex items-center space-x-1"
          >
            <span>Xem tất cả</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Card 1 */}
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-5 border border-gray-100 dark:border-gray-700/80 shadow-sm hover:shadow-md transition">
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">☕</span>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                A2 - Sơ cấp
              </span>
            </div>
            <h3 className="font-bold text-base text-gray-900 dark:text-white mb-1">
              Ordering at a Coffee Shop
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-4 leading-relaxed">
              Bạn là khách hàng, gọi món cà phê với barista tại quán. Rèn luyện gọi đồ uống, tùy chọn đường/đá.
            </p>
            <Link
              to="/scenarios"
              className="w-full py-2.5 rounded-xl bg-gray-50 dark:bg-gray-700/60 hover:bg-primary-50 dark:hover:bg-primary-950 text-primary-600 dark:text-primary-400 font-bold text-xs transition flex items-center justify-center space-x-1.5"
            >
              <span>Vào luyện tập</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 2 */}
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-5 border border-gray-100 dark:border-gray-700/80 shadow-sm hover:shadow-md transition">
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">✈️</span>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                B1 - Trung cấp
              </span>
            </div>
            <h3 className="font-bold text-base text-gray-900 dark:text-white mb-1">
              Airport Check-in Counter
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-4 leading-relaxed">
              Làm thủ tục gửi hành lý, chọn ghế ngồi cạnh cửa sổ và hỏi giờ lên máy bay với nhân viên hãng hàng không.
            </p>
            <Link
              to="/scenarios"
              className="w-full py-2.5 rounded-xl bg-gray-50 dark:bg-gray-700/60 hover:bg-primary-50 dark:hover:bg-primary-950 text-primary-600 dark:text-primary-400 font-bold text-xs transition flex items-center justify-center space-x-1.5"
            >
              <span>Vào luyện tập</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 3 */}
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-5 border border-gray-100 dark:border-gray-700/80 shadow-sm hover:shadow-md transition">
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">💼</span>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-800">
                B2 - Tự tin
              </span>
            </div>
            <h3 className="font-bold text-base text-gray-900 dark:text-white mb-1">
              Job Interview: Tell Me About Yourself
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-4 leading-relaxed">
              Phỏng vấn xin việc với nhà tuyển dụng AI. Giới thiệu bản thân, điểm mạnh và kinh nghiệm nổi bật.
            </p>
            <Link
              to="/scenarios"
              className="w-full py-2.5 rounded-xl bg-gray-50 dark:bg-gray-700/60 hover:bg-primary-50 dark:hover:bg-primary-950 text-primary-600 dark:text-primary-400 font-bold text-xs transition flex items-center justify-center space-x-1.5"
            >
              <span>Vào luyện tập</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

