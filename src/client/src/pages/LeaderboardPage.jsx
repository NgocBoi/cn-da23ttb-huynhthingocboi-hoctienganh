import React, { useState, useEffect } from 'react';
import {
  Trophy,
  Crown,
  Flame,
  Zap,
  Sparkles,
  HelpCircle
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { getLeaderboardApi } from '../services/leaderboardService';

export default function LeaderboardPage() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const isEnMode = language === 'en';

  const [activeTab, setActiveTab] = useState('all_time'); // 'all_time' | 'weekly'
  const [leaderboardData, setLeaderboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showXpGuide, setShowXpGuide] = useState(false);
  const [failedAvatarIds, setFailedAvatarIds] = useState(() => new Set());

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    getLeaderboardApi(activeTab)
      .then((res) => {
        if (isMounted && res?.data) {
          setLeaderboardData(res.data);
        }
      })
      .catch((err) => {
        console.warn('Không thể tải bảng xếp hạng:', err.message);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [activeTab]);

  const topThree = leaderboardData?.topThree || [];
  const rankings = leaderboardData?.rankings || [];
  const currentUser = leaderboardData?.currentUser || null;

  const markAvatarFailed = (id) => {
    if (!id) return;
    setFailedAvatarIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const renderAvatar = (person, { sizeClass, fallbackClass, fallbackChar }) => {
    const hasAvatar = person?.avatarUrl && !failedAvatarIds.has(person.id);
    if (hasAvatar) {
      return (
        <img
          src={person.avatarUrl}
          alt={person.fullName || 'Avatar'}
          onError={() => markAvatarFailed(person.id)}
          className={`${sizeClass} object-cover shrink-0`}
        />
      );
    }
    return (
      <div className={`${sizeClass} flex items-center justify-center shrink-0 ${fallbackClass}`}>
        {person?.fullName?.trim()?.charAt(0)?.toUpperCase() || fallbackChar}
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fadeIn pb-16">
      {/* =========================================================================
          1. HEADER & PERIOD TABS
         ========================================================================= */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-gray-200/80 dark:border-gray-800">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">
            {isEnMode ? 'Top Learners Ranking' : 'Bảng Xếp Hạng'}
          </h1>
        </div>

        {/* Tab chuyển đổi: Tổng điểm XP | Tuần này */}
        <div className="flex items-center space-x-2">
          <div className="bg-gray-100 dark:bg-gray-800 p-1 rounded-2xl flex items-center space-x-1 border border-gray-200/70 dark:border-gray-700">
            <button
              type="button"
              onClick={() => setActiveTab('all_time')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition flex items-center space-x-1.5 ${
                activeTab === 'all_time'
                  ? 'bg-white dark:bg-emerald-600 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Trophy className="w-3.5 h-3.5 text-amber-500" />
              <span>{isEnMode ? 'All-Time' : 'Toàn thời gian'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('weekly')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition flex items-center space-x-1.5 ${
                activeTab === 'weekly'
                  ? 'bg-white dark:bg-emerald-600 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>{isEnMode ? 'This Week' : 'Tuần này'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowXpGuide(!showXpGuide)}
            className="p-2.5 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:text-emerald-600 transition"
            title={isEnMode ? 'How to earn XP' : 'Cách tính điểm XP'}
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* =========================================================================
          HỘP HƯỚNG DẪN TÍCH LŨY XP (Mở khi nhấn vào icon trợ giúp)
         ========================================================================= */}
      {showXpGuide && (
        <div className="p-5 rounded-3xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 space-y-3 animate-fadeIn">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase text-emerald-800 dark:text-emerald-300 flex items-center space-x-1.5">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>{isEnMode ? 'How to earn XP & Climb Ranks' : 'Quy tắc tích lũy XP & Thăng hạng'}</span>
            </h3>
            <button
              type="button"
              onClick={() => setShowXpGuide(false)}
              className="text-xs font-bold text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 text-xs text-gray-700 dark:text-gray-300">
            <div className="p-2.5 rounded-xl bg-white/80 dark:bg-gray-800 border border-emerald-100 dark:border-emerald-900/40">
              <span className="font-mono font-black text-emerald-600 block">+30 XP</span>
              <span className="text-[11px]">{isEnMode ? 'Complete session' : 'Xong phiên hội thoại'}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white/80 dark:bg-gray-800 border border-emerald-100 dark:border-emerald-900/40">
              <span className="font-mono font-black text-emerald-600 block">+20 XP</span>
              <span className="text-[11px]">{isEnMode ? 'Score 80-100 pts' : 'Điểm tốt (80-100)'}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white/80 dark:bg-gray-800 border border-emerald-100 dark:border-emerald-900/40">
              <span className="font-mono font-black text-emerald-600 block">+10 XP</span>
              <span className="text-[11px]">{isEnMode ? 'All objectives met' : 'Đạt 100% mục tiêu'}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white/80 dark:bg-gray-800 border border-emerald-100 dark:border-emerald-900/40">
              <span className="font-mono font-black text-emerald-600 block">+10 XP</span>
              <span className="text-[11px]">{isEnMode ? '3+ voice turns' : '3 lượt nói giọng thật'}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white/80 dark:bg-gray-800 border border-emerald-100 dark:border-emerald-900/40">
              <span className="font-mono font-black text-emerald-600 block">+5 XP</span>
              <span className="text-[11px]">{isEnMode ? 'Master a flashcard' : 'Thuộc 1 thẻ từ vựng'}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white/80 dark:bg-gray-800 border border-emerald-100 dark:border-emerald-900/40">
              <span className="font-mono font-black text-emerald-600 block">+2 XP</span>
              <span className="text-[11px]">{isEnMode ? 'Save new word' : 'Lưu 1 từ mới vào sổ'}</span>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          3. KHỐI THỐNG NHẤT: BỤC VINH QUANG TOP 3 + DANH SÁCH XẾP HẠNG
         ========================================================================= */}
      <div className="rounded-3xl bg-white dark:bg-gray-900 border border-gray-200/90 dark:border-gray-800 shadow-sm overflow-hidden">
        {/* BỤC VINH QUANG TOP 3 (NỐI LIỀN PHÍA TRÊN DANH SÁCH) */}
        {!loading && topThree.length >= 3 && (
          <div className="pt-10 pb-0 px-4 sm:px-6 bg-gradient-to-b from-slate-50/70 to-white dark:from-gray-900/80 dark:to-gray-900 border-b border-gray-200/80 dark:border-gray-800">
            <div className="grid grid-cols-3 gap-2 sm:gap-4 max-w-2xl mx-auto items-end text-center">
              {/* HẠNG 2: BẠC (SILVER) */}
              <div className="order-1 flex flex-col items-center space-y-2">
                <div className="relative">
                  {renderAvatar(topThree[1], {
                    sizeClass: 'w-14 h-14 sm:w-16 sm:h-16 rounded-3xl border-2 border-slate-300 dark:border-slate-600 shadow-md',
                    fallbackClass: 'bg-gradient-to-br from-slate-200 to-slate-400 text-slate-800 dark:from-slate-700 dark:to-slate-900 dark:text-slate-100 font-black text-xl',
                    fallbackChar: '2'
                  })}
                  <span className="absolute -bottom-2 -right-1 w-6 h-6 rounded-full bg-slate-300 dark:bg-slate-700 border-2 border-white dark:border-gray-900 text-slate-800 dark:text-slate-200 text-xs font-black flex items-center justify-center shadow-xs">
                    2
                  </span>
                </div>
                <div className="space-y-0.5 max-w-[110px] truncate">
                  <p className="font-extrabold text-xs sm:text-sm text-gray-900 dark:text-white truncate">
                    {topThree[1]?.fullName}
                  </p>
                  <div className="inline-flex items-center space-x-1 text-xs font-black text-amber-600 dark:text-amber-400">
                    <Zap className="w-3 h-3 fill-amber-500" />
                    <span>{activeTab === 'weekly' ? topThree[1]?.weeklyXp : topThree[1]?.xp}</span>
                  </div>
                </div>
                <div className="w-full h-20 sm:h-24 rounded-t-2xl bg-gradient-to-t from-slate-200 to-slate-100 dark:from-slate-800 dark:to-gray-900 border-t-2 border-slate-300 dark:border-slate-700 flex items-center justify-center font-black text-slate-400 dark:text-slate-300 text-lg">
                  🥈 2nd
                </div>
              </div>

              {/* HẠNG 1: VÀNG (GOLD CHAMPION) */}
              <div className="order-2 flex flex-col items-center space-y-2 -mt-4">
                <div className="relative">
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2">
                    <Crown className="w-6 h-6 text-amber-400 fill-amber-400 animate-bounce" />
                  </div>
                  {renderAvatar(topThree[0], {
                    sizeClass: 'w-18 h-18 sm:w-20 sm:h-20 rounded-3xl border-4 border-amber-200 dark:border-amber-600 shadow-xl shadow-amber-500/25',
                    fallbackClass: 'bg-gradient-to-br from-amber-400 via-amber-500 to-yellow-600 text-white font-black text-2xl',
                    fallbackChar: '1'
                  })}
                  <span className="absolute -bottom-2 -right-1 w-7 h-7 rounded-full bg-amber-400 border-2 border-white dark:border-gray-900 text-amber-950 text-sm font-black flex items-center justify-center shadow-xs">
                    1
                  </span>
                </div>
                <div className="space-y-0.5 max-w-[130px] truncate">
                  <p className="font-black text-sm sm:text-base text-gray-900 dark:text-white truncate">
                    {topThree[0]?.fullName}
                  </p>
                  <div className="inline-flex items-center space-x-1 text-sm font-black text-amber-600 dark:text-amber-400">
                    <Zap className="w-4 h-4 fill-amber-500 text-amber-500" />
                    <span>{activeTab === 'weekly' ? topThree[0]?.weeklyXp : topThree[0]?.xp} XP</span>
                  </div>
                </div>
                <div className="w-full h-28 sm:h-32 rounded-t-2xl bg-gradient-to-t from-amber-100 via-amber-50 to-amber-100/60 dark:from-amber-950/80 dark:via-gray-900 dark:to-gray-900 border-t-4 border-amber-400 flex items-center justify-center font-black text-amber-600 dark:text-amber-400 text-xl">
                  👑 1st
                </div>
              </div>

              {/* HẠNG 3: ĐỒNG (BRONZE) */}
              <div className="order-3 flex flex-col items-center space-y-2">
                <div className="relative">
                  {renderAvatar(topThree[2], {
                    sizeClass: 'w-14 h-14 sm:w-16 sm:h-16 rounded-3xl border-2 border-amber-600 shadow-md',
                    fallbackClass: 'bg-gradient-to-br from-amber-700 to-amber-900 text-white font-black text-xl',
                    fallbackChar: '3'
                  })}
                  <span className="absolute -bottom-2 -right-1 w-6 h-6 rounded-full bg-amber-800 border-2 border-white dark:border-gray-900 text-amber-100 text-xs font-black flex items-center justify-center shadow-xs">
                    3
                  </span>
                </div>
                <div className="space-y-0.5 max-w-[110px] truncate">
                  <p className="font-extrabold text-xs sm:text-sm text-gray-900 dark:text-white truncate">
                    {topThree[2]?.fullName}
                  </p>
                  <div className="inline-flex items-center space-x-1 text-xs font-black text-amber-600 dark:text-amber-400">
                    <Zap className="w-3 h-3 fill-amber-500" />
                    <span>{activeTab === 'weekly' ? topThree[2]?.weeklyXp : topThree[2]?.xp}</span>
                  </div>
                </div>
                <div className="w-full h-16 sm:h-20 rounded-t-2xl bg-gradient-to-t from-amber-900/20 to-amber-900/10 dark:from-amber-950/70 dark:to-gray-900 border-t-2 border-amber-700/60 flex items-center justify-center font-black text-amber-700 dark:text-amber-400 text-base">
                  🥉 3rd
                </div>
              </div>
            </div>
          </div>
        )}

        {/* DANH SÁCH XẾP HẠNG */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-3">
            <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-semibold text-gray-400">
              {isEnMode ? 'Loading leaderboard...' : 'Đang tải bảng xếp hạng...'}
            </p>
          </div>
        ) : rankings.length === 0 ? (
          <div className="py-16 text-center text-xs text-gray-400">
            {isEnMode ? 'No ranking data yet.' : 'Chưa có dữ liệu bảng xếp hạng.'}
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {rankings.map((item) => {
              const isUser = item.isCurrentUser;
              const xpDisplay = activeTab === 'weekly' ? item.weeklyXp : item.xp;

              return (
                <div
                  key={item.id}
                  className={`px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3 transition-colors ${
                    isUser
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-l-4 border-l-emerald-500'
                      : 'hover:bg-gray-50/70 dark:hover:bg-gray-800/50'
                  }`}
                >
                  <div className="flex items-center space-x-3 sm:space-x-4 min-w-0">
                    {/* Rank Number */}
                    <div className="w-7 text-center shrink-0">
                      {item.rank === 1 ? (
                        <span className="text-lg">🥇</span>
                      ) : item.rank === 2 ? (
                        <span className="text-lg">🥈</span>
                      ) : item.rank === 3 ? (
                        <span className="text-lg">🥉</span>
                      ) : (
                        <span className="font-mono text-xs font-black text-gray-500 dark:text-gray-400">
                          #{item.rank}
                        </span>
                      )}
                    </div>

                    {/* Avatar */}
                    {renderAvatar(item, {
                      sizeClass: `w-10 h-10 rounded-2xl shadow-2xs ${
                        isUser
                          ? 'ring-2 ring-emerald-500/30'
                          : 'border border-gray-200/70 dark:border-gray-700'
                      }`,
                      fallbackClass: `font-black text-sm ${
                        isUser
                          ? 'bg-emerald-600 text-white'
                          : item.rank <= 3
                          ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                      }`,
                      fallbackChar: 'U'
                    })}

                    {/* Name & Title */}
                    <div className="min-w-0">
                      <div className="flex items-center space-x-1.5 flex-wrap">
                        <span
                          className={`font-black text-sm truncate ${
                            isUser
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : 'text-gray-900 dark:text-white'
                          }`}
                        >
                          {item.fullName}
                        </span>
                        {isUser && (
                          <span className="px-1.5 py-0.2 rounded bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 text-[9px] font-black uppercase">
                            {isEnMode ? 'You' : 'Bạn'}
                          </span>
                        )}
                        <span className="px-1.5 py-0.2 rounded bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-[10px] font-bold">
                          {item.cefrLevel}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-400 dark:text-gray-500 truncate flex items-center space-x-1.5">
                        <span>{item.tier?.icon}</span>
                        <span>{isEnMode ? item.tier?.titleEn : item.tier?.titleVi}</span>
                        <span>•</span>
                        <span className="inline-flex items-center space-x-0.5 text-orange-500">
                          <Flame className="w-3 h-3 fill-orange-500" />
                          <span>{item.streakDays}</span>
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* XP Score */}
                  <div className="text-right shrink-0">
                    <div className="inline-flex items-center space-x-1 font-mono font-black text-sm sm:text-base text-gray-900 dark:text-white">
                      <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
                      <span>{xpDisplay}</span>
                      <span className="text-xs text-gray-400 font-bold font-sans">XP</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
