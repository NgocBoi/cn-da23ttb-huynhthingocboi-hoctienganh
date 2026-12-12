import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Lock,
  Unlock,
  Zap,
  Flame,
  Clock,
  MessageSquare,
  BookOpen,
  Gamepad2,
  Award,
  X
} from 'lucide-react';
import AdminShell from '../../components/layout/AdminShell';
import {
  getAdminUserDetailApi,
  updateAdminUserStatusApi
} from '../../services/adminService';

const formatDateTime = (val) => {
  if (!val) return 'Chưa có';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return 'Chưa có';
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const SESSION_STATUS_BADGE = {
  completed: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
  in_progress: 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300',
  abandoned: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300',
  failed: 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
};

export default function AdminUserDetailPage() {
  const { id } = useParams();

  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('sessions');

  // Lock modal
  const [lockModalOpen, setLockModalOpen] = useState(false);
  const [lockReason, setLockReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState('');

  const fetchDetail = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getAdminUserDetailApi(id);
      setDetail(res.data);
    } catch (err) {
      setError(err.message || 'Không thể tải chi tiết người dùng.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const targetUser = detail?.user;
  const stats = detail?.learningStats;

  const handleToggleLock = async (e) => {
    e.preventDefault();
    if (!targetUser) return;
    const nextIsActive = targetUser.isActive === false;
    try {
      setActionLoading(true);
      setActionError('');
      await updateAdminUserStatusApi(targetUser._id, {
        isActive: nextIsActive,
        lockReason: nextIsActive ? '' : lockReason.trim()
      });
      setLockModalOpen(false);
      await fetchDetail();
    } catch (err) {
      setActionError(err.message || 'Không thể cập nhật trạng thái tài khoản.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <AdminShell
      title="Hồ sơ học tập người dùng"
      subtitle="Xem chi tiết tài khoản, tiến độ CEFR/XP/Streak, lịch sử hội thoại và hoạt động học tập"
    >
      <div className="mb-5">
        <Link
          to="/admin/users"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-600 dark:text-gray-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại danh sách người dùng</span>
        </Link>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {loading && !detail ? (
        <div className="space-y-4">
          <div className="h-36 rounded-2xl bg-white dark:bg-gray-800 animate-pulse" />
          <div className="h-64 rounded-2xl bg-white dark:bg-gray-800 animate-pulse" />
        </div>
      ) : targetUser && (
        <>
          {/* Profile Header Card */}
          <div className="p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs mb-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white font-black text-xl shrink-0">
                  {targetUser.fullName?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-black text-gray-900 dark:text-white">
                      {targetUser.fullName}
                    </h2>
                    <span
                      className={`px-2 py-0.5 rounded-lg text-[11px] font-bold ${
                        targetUser.isActive === false
                          ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                          : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                      }`}
                    >
                      {targetUser.isActive === false ? 'Đã khóa' : 'Đang hoạt động'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                    {targetUser.email}
                  </p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-gray-500 dark:text-gray-400">
                    <span>Ngày tham gia: {formatDateTime(targetUser.createdAt)}</span>
                    <span>•</span>
                    <span>
                      Hoạt động học gần nhất:{' '}
                      <strong className="text-gray-800 dark:text-gray-200">
                        {formatDateTime(stats?.lastLearningAt)}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => {
                    setLockReason(targetUser.lockReason || '');
                    setActionError('');
                    setLockModalOpen(true);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    targetUser.isActive === false
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  {targetUser.isActive === false ? (
                    <>
                      <Unlock className="w-4 h-4" />
                      <span>Mở khóa tài khoản</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Khóa tài khoản</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {targetUser.isActive === false && (
              <div className="mt-4 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200">
                <p className="font-bold">
                  Tài khoản đã bị khóa lúc {formatDateTime(targetUser.lockedAt)}
                </p>
                {targetUser.lockReason && (
                  <p className="mt-1">Lý do: {targetUser.lockReason}</p>
                )}
                <p className="mt-1 opacity-80">
                  Mọi dữ liệu học tập (hội thoại, từ vựng, XP, điểm trò chơi) vẫn được giữ nguyên.
                </p>
              </div>
            )}

            {actionError && (
              <p className="mt-3 text-xs font-semibold text-rose-600 dark:text-rose-400">
                {actionError}
              </p>
            )}
          </div>

          {targetUser.onboardingProfile?.completed && (
            <div className="p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs mb-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-sm font-extrabold text-gray-900 dark:text-white">
                  Hồ sơ Khảo sát Onboarding
                </h3>
                <span className="text-xs text-gray-400">
                  Mục tiêu ngày: <strong className="text-emerald-600 dark:text-emerald-400">{targetUser.onboardingProfile.dailyGoalMinutes || 15} phút/ngày</strong>
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/50">
                  <span className="text-gray-400 block mb-1">Tự đánh giá ban đầu</span>
                  <strong className="text-gray-800 dark:text-gray-200">
                    {targetUser.onboardingProfile.selfAssessedLevel || '-'}
                  </strong>
                </div>
                <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/50">
                  <span className="text-gray-400 block mb-1">Kỹ năng ưu tiên</span>
                  <div className="flex flex-wrap gap-1">
                    {(targetUser.onboardingProfile.focusSkills || []).map((sk) => (
                      <span
                        key={sk}
                        className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-semibold"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/50">
                  <span className="text-gray-400 block mb-1">Chủ đề yêu thích</span>
                  <div className="flex flex-wrap gap-1">
                    {(targetUser.onboardingProfile.favoriteTopics || []).map((tp) => (
                      <span
                        key={tp}
                        className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-semibold"
                      >
                        {tp}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Learning Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 mb-6">
            <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80">
              <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500 dark:text-gray-400">
                <Award className="w-4 h-4 text-emerald-500" />
                <span>Độ khó đang luyện</span>
              </div>
              <p className="text-2xl font-black text-gray-900 dark:text-white mt-1.5">
                {targetUser.cefrLevel || 'Chưa khảo sát'}
              </p>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Mục tiêu: {targetUser.learningGoal || 'Daily Life'}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80">
              <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500 dark:text-gray-400">
                <Zap className="w-4 h-4 text-amber-500" />
                <span>Tổng XP & Streak</span>
              </div>
              <p className="text-2xl font-black text-gray-900 dark:text-white mt-1.5">
                {targetUser.xp ?? 0} XP
              </p>
              <p className="text-xs text-orange-600 dark:text-orange-400 font-bold flex items-center gap-1 mt-0.5">
                <Flame className="w-3.5 h-3.5" />
                {targetUser.streakDays ?? 0} ngày liên tiếp
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80">
              <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500 dark:text-gray-400">
                <MessageSquare className="w-4 h-4 text-blue-500" />
                <span>Hội thoại AI</span>
              </div>
              <p className="text-2xl font-black text-gray-900 dark:text-white mt-1.5">
                {stats.completedSessions}
                <span className="text-sm font-semibold text-gray-400">/{stats.totalSessions}</span>
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Hoàn thành {stats.completionRate}%
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80">
              <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500 dark:text-gray-400">
                <BookOpen className="w-4 h-4 text-teal-500" />
                <span>Sổ từ vựng</span>
              </div>
              <p className="text-2xl font-black text-gray-900 dark:text-white mt-1.5">
                {stats.totalVocab} từ
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Thuộc tốt: {stats.vocabCounts?.mastered || 0}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80">
              <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500 dark:text-gray-400">
                <Clock className="w-4 h-4 text-violet-500" />
                <span>Luyện nói & Game</span>
              </div>
              <p className="text-2xl font-black text-gray-900 dark:text-white mt-1.5">
                {stats.totalSpeakingMinutes} phút
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 flex items-center gap-1">
                <Gamepad2 className="w-3.5 h-3.5" />
                {stats.totalGamesPlayed} lượt chơi game
              </p>
            </div>
          </div>

          {/* Detail Tabs */}
          <div className="flex flex-wrap gap-2 mb-4">
            <button
              type="button"
              onClick={() => setActiveTab('sessions')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === 'sessions'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'
              }`}
            >
              Lịch sử hội thoại ({detail.recentSessions?.length || 0})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('activity')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === 'activity'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'
              }`}
            >
              Dòng thời gian học tập ({detail.activityTimeline?.length || 0})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('audit')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === 'audit'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'
              }`}
            >
              Nhật ký tác động quản trị ({detail.auditHistory?.length || 0})
            </button>
          </div>

          <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs overflow-hidden">
            {activeTab === 'sessions' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-900/40 text-[11px] font-bold uppercase text-gray-500">
                      <th className="py-3 px-4">Tình huống</th>
                      <th className="py-3 px-3">CEFR</th>
                      <th className="py-3 px-3">Trạng thái</th>
                      <th className="py-3 px-3">Điểm / XP</th>
                      <th className="py-3 px-4">Thời gian</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                    {!detail.recentSessions?.length ? (
                      <tr>
                        <td colSpan={5} className="py-10 text-center text-xs text-gray-500">
                          Học viên chưa có phiên hội thoại nào.
                        </td>
                      </tr>
                    ) : (
                      detail.recentSessions.map((s) => (
                        <tr key={s._id}>
                          <td className="py-3 px-4 font-semibold text-gray-900 dark:text-white">
                            {s.scenarioTitle}
                          </td>
                          <td className="py-3 px-3 text-xs font-bold">{s.cefrLevel || '-'}</td>
                          <td className="py-3 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-lg text-[11px] font-bold ${
                                SESSION_STATUS_BADGE[s.status] || SESSION_STATUS_BADGE.abandoned
                              }`}
                            >
                              {s.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-xs">
                            {s.overallScore != null ? `${Math.round(s.overallScore)}/100` : '-'} • +
                            {s.xpEarned || 0} XP
                          </td>
                          <td className="py-3 px-4 text-xs text-gray-500">
                            {formatDateTime(s.startedAt)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'activity' && (
              <div className="divide-y divide-gray-100 dark:divide-gray-700/60">
                {!detail.activityTimeline?.length ? (
                  <p className="py-10 text-center text-xs text-gray-500">
                    Chưa ghi nhận hoạt động học tập nào.
                  </p>
                ) : (
                  detail.activityTimeline.map((ev) => (
                    <div key={ev.id} className="px-5 py-3.5 flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-bold text-gray-900 dark:text-white">
                          {ev.title}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                          {ev.detail}
                        </p>
                      </div>
                      <span className="text-xs text-gray-400 shrink-0">
                        {formatDateTime(ev.timestamp)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'audit' && (
              <div className="divide-y divide-gray-100 dark:divide-gray-700/60">
                {!detail.auditHistory?.length ? (
                  <p className="py-10 text-center text-xs text-gray-500">
                    Chưa có thao tác quản trị nào lên tài khoản này.
                  </p>
                ) : (
                  detail.auditHistory.map((log) => (
                    <div key={log._id} className="px-5 py-3.5 flex items-start justify-between gap-4">
                      <div>
                        <span className="px-2 py-0.5 rounded-md bg-gray-100 dark:bg-gray-700 text-[11px] font-bold text-gray-700 dark:text-gray-200">
                          {log.action}
                        </span>
                        <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1">
                          {log.summary}
                        </p>
                      </div>
                      <span className="text-xs text-gray-400 shrink-0">
                        {formatDateTime(log.createdAt)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </>
      )}

      {/* Lock Modal */}
      {lockModalOpen && targetUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-gray-900 dark:text-white">
                {targetUser.isActive === false ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
              </h3>
              <button
                type="button"
                onClick={() => setLockModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleToggleLock} className="space-y-4">
              {targetUser.isActive !== false && (
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                    Lý do khóa tài khoản
                  </label>
                  <textarea
                    rows={3}
                    value={lockReason}
                    onChange={(e) => setLockReason(e.target.value)}
                    placeholder="Nhập lý do khóa tài khoản..."
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-xs outline-none focus:border-rose-500"
                  />
                </div>
              )}

              {actionError && <p className="text-xs text-rose-600">{actionError}</p>}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setLockModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-xs font-bold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className={`px-4 py-2 rounded-xl text-xs font-bold text-white cursor-pointer disabled:opacity-60 ${
                    targetUser.isActive === false
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  {actionLoading
                    ? 'Đang xử lý...'
                    : targetUser.isActive === false
                      ? 'Mở khóa'
                      : 'Khóa tài khoản'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
