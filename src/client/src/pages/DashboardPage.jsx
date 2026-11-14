import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ArrowRight,
  Flame,
  BookOpen,
  Play,
  Clock,
  Compass,
  BarChart3,
  Sparkles,
  Volume2,
  Languages,
  Trophy
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { getDashboardSummaryApi } from '../services/dashboardService';
import { startSessionApi } from '../services/sessionService';
import { DEFAULT_SCENARIOS } from '../utils/defaultScenarios';
import ScenarioCard from '../components/scenarios/ScenarioCard';
import ScenarioPreviewModal from '../components/scenarios/ScenarioPreviewModal';
import ConversationPreparingOverlay from '../components/chat/ConversationPreparingOverlay';

export default function DashboardPage() {
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const isEnMode = language === 'en';
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [previewScenario, setPreviewScenario] = useState(null);
  const [preparingScenario, setPreparingScenario] = useState(null);
  const [startingHero, setStartingHero] = useState(false);
  const [showHeroVi, setShowHeroVi] = useState(false);

  // Tải dữ liệu tổng quan từ cơ sở dữ liệu
  useEffect(() => {
    let isMounted = true;

    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const res = await getDashboardSummaryApi();
        if (isMounted && res?.data) {
          setDashboardData(res.data);
        }
      } catch (err) {
        console.warn('Sử dụng dữ liệu mặc định cho Dashboard:', err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  // Chuẩn bị dữ liệu Hero Lesson (ưu tiên phiên dở dang từ DB, nếu không có thì đề xuất bài mới)
  const defaultHeroScenario = DEFAULT_SCENARIOS[0];
  const heroLesson = dashboardData?.heroLesson || {
    sessionId: null,
    status: 'recommended',
    completedSteps: 0,
    totalSteps: defaultHeroScenario?.objectives?.length || 5,
    progressPercent: 0,
    scenario: defaultHeroScenario
  };

  const heroScenario = heroLesson.scenario || defaultHeroScenario;

  const categoryLabelMap = {
    'Daily Life': 'Đời sống',
    Travel: 'Du lịch',
    Work: 'Công việc'
  };

  const heroCategoryName =
    categoryLabelMap[heroScenario?.category] || heroScenario?.category || 'Đời sống';

  const heroCoverImage =
    heroScenario?.imageUrl ||
    heroScenario?.image ||
    (heroScenario?.category === 'Travel'
      ? 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&auto=format&fit=crop&q=80'
      : heroScenario?.category === 'Work'
      ? 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&auto=format&fit=crop&q=80'
      : 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&auto=format&fit=crop&q=80');

  // Dữ liệu thống kê tuần này từ DB
  const nowDay = new Date().getDay();
  const defaultTodayIdx = nowDay === 0 ? 6 : nowDay - 1;
  const defaultWeeklyActivity = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((label, idx) => ({
    label,
    minutes: 0,
    hasActivity: false,
    isToday: idx === defaultTodayIdx
  }));

  const stats = dashboardData?.stats || {
    weeklyMinutes: 0,
    weeklyTargetMinutes: 60,
    weeklyActivity: defaultWeeklyActivity,
    streakDays: user?.streakDays || 0,
    xp: user?.xp || 0,
    totalVocabularies: 0,
    weeklyTargetVocab: 40,
    masteredVocabularies: 0,
    reviewingVocabularies: 0
  };

  const weeklyActivity =
    stats.weeklyActivity?.length === 7 ? stats.weeklyActivity : defaultWeeklyActivity;
  const maxDailyMinutes = Math.max(20, ...weeklyActivity.map((d) => d.minutes || 0));

  const vocabProgressPercent = Math.min(
    100,
    Math.round(((stats.totalVocabularies || 0) / (stats.weeklyTargetVocab || 40)) * 100)
  );

  // Danh sách 3 chủ đề đề xuất tiếp theo
  const recommendedScenarios =
    dashboardData?.recommendedScenarios?.length > 0
      ? dashboardData.recommendedScenarios
      : DEFAULT_SCENARIOS.slice(1, 4);

  // Xử lý nhấn vào bài học trên Hero Card
  const handleHeroAction = async () => {
    if (heroLesson.sessionId && heroLesson.status === 'in_progress') {
      setPreparingScenario(heroScenario);
      navigate(`/sessions/${heroLesson.sessionId}/chat`);
      return;
    }
    await handleStartPractice(heroScenario);
  };

  const isCancelledRef = useRef(false);

  const handleCancelPreparing = () => {
    isCancelledRef.current = true;
    setStartingHero(false);
    setPreparingScenario(null);
  };

  // Bắt đầu luyện tập từ Modal hoặc nút
  const handleStartPractice = async (scenario) => {
    isCancelledRef.current = false;
    try {
      setStartingHero(true);
      setPreparingScenario(scenario);
      setPreviewScenario(null);
      const isMongoId = scenario._id && /^[0-9a-fA-F]{24}$/.test(String(scenario._id));
      const scenarioTarget = isMongoId ? scenario._id : (scenario.slug || scenario._id);

      const res = await startSessionApi({
        scenarioId: scenarioTarget,
        cefrLevel: scenario.cefrLevel
      });
      if (isCancelledRef.current) return;
      const sessionId = res?.data?.session?._id;
      if (sessionId) {
        navigate(`/sessions/${sessionId}/chat`, { state: { scenario } });
      } else {
        navigate(`/sessions/${scenario.slug || scenario._id || 'demo'}/chat`, { state: { scenario } });
      }
    } catch (err) {
      if (isCancelledRef.current) return;
      navigate(`/sessions/${scenario.slug || scenario._id || 'demo'}/chat`, { state: { scenario } });
    } finally {
      setStartingHero(false);
      setPreparingScenario(null);
    }
  };

  const statusLabel =
    heroLesson.status === 'in_progress'
      ? isEnMode
        ? 'In Progress'
        : 'Đang học'
      : heroLesson.status === 'completed'
      ? isEnMode
        ? 'Completed'
        : 'Đã hoàn thành'
      : isEnMode
      ? 'Recommended'
      : 'Bài học đề xuất';

  const dayEnLabelMap = {
    T2: 'Mon',
    T3: 'Tue',
    T4: 'Wed',
    T5: 'Thu',
    T6: 'Fri',
    T7: 'Sat',
    CN: 'Sun'
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* 1. TIÊU ĐỀ TRANG ĐỒNG BỘ HỆ THỐNG */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
          {isEnMode ? 'Dashboard' : 'Tổng quan'}
        </h1>
      </div>

      {/* 2. THẺ BÀI HỌC TRỌNG TÂM (HERO SPLIT CARD GỌN GÀNG, CÂN ĐỐI) */}
      <section className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/80 shadow-sm hover:shadow-md transition-all overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Cột trái: Chỉ hiển thị hình ảnh tình huống */}
        <div
          onClick={handleHeroAction}
          className="lg:col-span-5 relative h-44 sm:h-48 lg:h-[210px] bg-gray-100 dark:bg-gray-750 overflow-hidden cursor-pointer group"
        >
          <img
            src={heroCoverImage}
            alt={heroScenario?.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>

        {/* Cột phải: Thông tin bài học & Thanh tiến độ */}
        <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between space-y-3">
          <div className="space-y-2">
            {/* Hàng badge cấp độ & trạng thái */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center space-x-2.5">
                <span className="px-2.5 py-0.5 rounded-lg text-xs font-black bg-gray-900 text-white dark:bg-emerald-500 dark:text-gray-950 tracking-wider">
                  {heroScenario?.cefrLevel || 'A2'}
                </span>
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  {statusLabel}
                </span>
              </div>
            </div>

            {/* Tiêu đề & Mô tả tình huống */}
            <div>
              <h2
                onClick={handleHeroAction}
                className="text-lg sm:text-xl font-extrabold text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 transition-colors cursor-pointer"
              >
                {heroScenario?.title || 'Ordering at Coffee Shop'}
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed line-clamp-1">
                {isEnMode
                  ? showHeroVi
                    ? heroScenario?.contextDescriptionVi || heroScenario?.contextDescription
                    : heroScenario?.contextDescription || heroScenario?.contextDescriptionVi
                  : heroScenario?.contextDescriptionVi ||
                    heroScenario?.contextDescription ||
                    'Thực hành phản xạ giao tiếp tiếng Anh tự nhiên theo tình huống thực tế.'}
              </p>
            </div>
          </div>

          {/* Tiến độ bài học & Nút hành động */}
          <div className="space-y-3 pt-1">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-gray-500 dark:text-gray-400">
                  {isEnMode ? 'Lesson progress' : 'Tiến độ bài học'}
                </span>
                <span className="font-extrabold text-gray-900 dark:text-white">
                  {heroLesson.progressPercent}% {isEnMode ? 'completed' : 'hoàn thành'}
                </span>
              </div>

              <div className="w-full h-2 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary-600 to-emerald-500 transition-all duration-500"
                  style={{ width: `${Math.max(4, heroLesson.progressPercent)}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <div className="text-xs text-gray-500 dark:text-gray-400">
                {isEnMode ? 'AI Role:' : 'Vai trò AI:'}{' '}
                <strong className="text-gray-800 dark:text-gray-200">
                  {heroScenario?.aiRole || 'Barista'}
                </strong>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setPreviewScenario(heroScenario)}
                  className="px-3.5 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-750 transition"
                >
                  {isEnMode ? 'View details' : 'Xem chi tiết'}
                </button>

                <button
                  type="button"
                  onClick={handleHeroAction}
                  disabled={startingHero}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-primary-600 to-emerald-600 hover:from-primary-700 hover:to-emerald-700 text-white text-xs font-extrabold shadow-sm shadow-primary-600/20 flex items-center space-x-1.5 transition"
                >
                  <span>
                    {heroLesson.sessionId && heroLesson.status === 'in_progress'
                      ? isEnMode
                        ? 'Continue lesson'
                        : 'Tiếp tục bài học'
                      : isEnMode
                      ? 'Start speaking'
                      : 'Bắt đầu luyện nói'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. THỐNG KÊ HỌC TẬP TUẦN NÀY (3 THẺ THEO BỐ CỤC) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">
              {isEnMode ? 'Weekly Learning Statistics' : 'Thống kê học tập tuần này'}
            </h2>
          </div>

          <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-800/60 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            {isEnMode ? 'This week' : 'Tuần này'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Thẻ 1: Thời gian luyện nói */}
          <div className="p-6 rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/80 shadow-sm flex flex-col justify-between space-y-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                  {isEnMode ? 'Speaking Time' : 'Thời gian luyện nói'}
                </p>
                <div className="mt-1.5 flex items-baseline space-x-1.5">
                  <span className="text-3xl font-black text-gray-900 dark:text-white">
                    {stats.weeklyMinutes}
                  </span>
                  <span className="text-xs font-semibold text-gray-400">
                    / {stats.weeklyTargetMinutes || 60} {isEnMode ? 'mins goal' : 'phút mục tiêu'}
                  </span>
                </div>
              </div>

              <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-800/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                <Clock className="w-5 h-5" />
              </div>
            </div>

            {/* Biểu đồ cột 7 ngày trong tuần (T2 -> CN / Mon -> Sun) */}
            <div className="pt-2">
              <div className="grid grid-cols-7 gap-2 items-end h-20">
                {weeklyActivity.map((day) => {
                  const barHeightPercent =
                    day.minutes > 0
                      ? Math.max(24, Math.min(100, Math.round((day.minutes / maxDailyMinutes) * 100)))
                      : 12;
                  const displayDay = isEnMode ? dayEnLabelMap[day.label] || day.label : day.label;

                  return (
                    <div
                      key={day.label}
                      className="flex flex-col items-center justify-end h-full space-y-1.5"
                    >
                      <div className="w-full flex items-end justify-center h-14">
                        <div
                          style={{ height: `${barHeightPercent}%` }}
                          title={`${displayDay}: ${day.minutes} ${isEnMode ? 'mins' : 'phút'}`}
                          className={`w-full max-w-[26px] rounded-t-lg transition-all duration-300 ${
                            day.isToday
                              ? 'bg-gray-900 dark:bg-emerald-500 shadow-xs'
                              : day.hasActivity
                              ? 'bg-emerald-500/40 dark:bg-emerald-500/50'
                              : 'bg-gray-100 dark:bg-gray-700/70'
                          }`}
                        />
                      </div>
                      <span
                        className={`text-[10px] font-bold ${
                          day.isToday
                            ? 'text-gray-900 dark:text-emerald-400 font-black'
                            : 'text-gray-400 dark:text-gray-500'
                        }`}
                      >
                        {displayDay}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Thẻ 2: Chuỗi liên tục (Streak) */}
          <div className="p-6 rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/80 shadow-sm flex flex-col justify-between space-y-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                  {isEnMode ? 'Current Streak' : 'Chuỗi liên tục'}
                </p>
                <div className="mt-1.5 flex items-baseline space-x-1.5">
                  <span className="text-3xl font-black text-gray-900 dark:text-white">
                    {stats.streakDays}
                  </span>
                  <span className="text-xs font-semibold text-gray-400">
                    {isEnMode ? 'day streak' : 'ngày liên tiếp'}
                  </span>
                </div>
              </div>

              <div className="w-10 h-10 rounded-2xl bg-orange-50 dark:bg-orange-950/60 border border-orange-100 dark:border-orange-800/60 flex items-center justify-center text-orange-500 shrink-0">
                <Flame className="w-5 h-5" />
              </div>
            </div>

            {/* Dãy 7 ô ngày T2 -> CN / Mon -> Sun */}
            <div className="grid grid-cols-7 gap-1.5 pt-2">
              {weeklyActivity.map((day) => {
                const displayDay = isEnMode ? dayEnLabelMap[day.label] || day.label : day.label;
                return (
                  <div
                    key={day.label}
                    className={`h-9 rounded-xl text-[11px] font-bold flex items-center justify-center border transition-all ${
                      day.isToday
                        ? 'bg-gray-900 text-white border-gray-900 dark:bg-emerald-500 dark:text-gray-950 dark:border-emerald-500 shadow-xs font-black'
                        : day.hasActivity
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                        : 'bg-gray-50/80 text-gray-400 border-gray-200/70 dark:bg-gray-900/40 dark:text-gray-500 dark:border-gray-700/70'
                    }`}
                  >
                    {displayDay}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Thẻ 3: Từ vựng đã học */}
          <div className="p-6 rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/80 shadow-sm flex flex-col justify-between space-y-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                  {isEnMode ? 'Vocabulary Learned' : 'Từ vựng đã học'}
                </p>
                <div className="mt-1.5 flex items-baseline space-x-1.5">
                  <span className="text-3xl font-black text-gray-900 dark:text-white">
                    {stats.totalVocabularies}
                  </span>
                  <span className="text-xs font-semibold text-gray-400">
                    / {stats.weeklyTargetVocab || 40} {isEnMode ? 'words goal' : 'từ mục tiêu'}
                  </span>
                </div>
              </div>

              <Link
                to="/vocabularies"
                className="w-10 h-10 rounded-2xl bg-teal-50 dark:bg-teal-950/60 border border-teal-100 dark:border-teal-800/60 flex items-center justify-center text-teal-600 dark:text-teal-400 hover:scale-105 transition shrink-0"
                title={isEnMode ? 'Open vocabulary notebook' : 'Mở sổ từ vựng'}
              >
                <BookOpen className="w-5 h-5" />
              </Link>
            </div>

            {/* Thanh tiến độ & 2 thẻ trạng thái Thành thạo / Đang ôn */}
            <div className="space-y-3 pt-1">
              <div className="w-full h-2 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gray-900 dark:bg-emerald-500 transition-all duration-500"
                  style={{ width: `${Math.max(4, vocabProgressPercent)}%` }}
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/vocabularies"
                  className="px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-200/70 dark:border-gray-700/80 flex items-center space-x-2 text-xs hover:border-emerald-400 transition"
                >
                  <span className="w-2 h-2 rounded-full bg-gray-900 dark:bg-emerald-400 shrink-0" />
                  <span className="text-gray-600 dark:text-gray-300 truncate">
                    {isEnMode ? 'Mastered:' : 'Thành thạo:'}{' '}
                    <strong className="font-extrabold text-gray-900 dark:text-white">
                      {stats.masteredVocabularies}
                    </strong>
                  </span>
                </Link>

                <Link
                  to="/vocabularies"
                  className="px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-200/70 dark:border-gray-700/80 flex items-center space-x-2 text-xs hover:border-amber-400 transition"
                >
                  <span className="w-2 h-2 rounded-full border-2 border-gray-400 dark:border-amber-400 shrink-0" />
                  <span className="text-gray-600 dark:text-gray-300 truncate">
                    {isEnMode ? 'Reviewing:' : 'Đang ôn:'}{' '}
                    <strong className="font-extrabold text-gray-900 dark:text-white">
                      {stats.reviewingVocabularies}
                    </strong>
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BANNER BẢNG XẾP HẠNG NGƯỜI HỌC (LEADERBOARD) */}
      <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white shadow-md shadow-orange-500/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center shrink-0">
            <Trophy className="w-6 h-6 text-amber-100 fill-amber-100" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-black text-sm sm:text-base">
                {isEnMode ? 'Community Leaderboard' : 'Bảng Xếp Hạng Người Học'}
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-black uppercase">
                {user?.xp || 0} XP
              </span>
            </div>
            <p className="text-xs text-amber-100 mt-0.5">
              {isEnMode
                ? 'Check your rank among top learners and compete for higher leagues!'
                : 'Xem thứ hạng của bạn trong cộng đồng luyện nói và bứt phá thăng hạng!'}
            </p>
          </div>
        </div>

        <Link
          to="/leaderboard"
          className="px-4 py-2 rounded-xl bg-white hover:bg-amber-50 text-gray-900 text-xs font-black shadow-xs transition flex items-center space-x-1.5 shrink-0 self-start sm:self-auto"
        >
          <span>{isEnMode ? 'View Leaderboard' : 'Xem Bảng Xếp Hạng'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* 4. CHỦ ĐỀ ĐỀ XUẤT TIẾP THEO (DÙNG CHUNG COMPONENT SCENARIOCARD CHUẨN HỆ THỐNG) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Compass className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">
              {isEnMode ? 'Recommended' : 'Đề xuất'}
            </h2>
          </div>

          <Link
            to="/scenarios"
            className="text-xs font-bold text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 flex items-center space-x-1 transition"
          >
            <span>{isEnMode ? 'View all scenarios' : 'Xem tất cả chủ đề'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recommendedScenarios.map((scenario) => (
            <ScenarioCard
              key={scenario._id || scenario.slug}
              scenario={scenario}
              onSelect={(sc) => setPreviewScenario(sc)}
            />
          ))}
        </div>
      </section>

      {/* MODAL XEM TRƯỚC KỊCH BẢN (ĐỒNG BỘ VỚI TRANG CHỦ ĐỀ) */}
      <ScenarioPreviewModal
        scenario={previewScenario}
        isOpen={Boolean(previewScenario)}
        onClose={() => setPreviewScenario(null)}
        onStartPractice={handleStartPractice}
        onStart={handleStartPractice}
      />

      {/* OVERLAY CHUẨN BỊ PHÒNG HỘI THOẠI KHI CLICK START SPEAKING */}
      <ConversationPreparingOverlay
        isOpen={Boolean(preparingScenario)}
        scenario={preparingScenario}
        onCancel={handleCancelPreparing}
      />
    </div>
  );
}
