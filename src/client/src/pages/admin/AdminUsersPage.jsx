import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Lock,
  Unlock,
  Eye,
  ChevronLeft,
  ChevronRight,
  Zap,
  Flame,
  X
} from 'lucide-react';
import AdminShell from '../../components/layout/AdminShell';
import {
  getAdminUsersApi,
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

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [counts, setCounts] = useState({
    totalAllUsers: 0,
    activeAllUsers: 0,
    lockedAllUsers: 0
  });
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [cefrLevel, setCefrLevel] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  // Lock/Unlock Modal state
  const [modalTarget, setModalTarget] = useState(null);
  const [lockReason, setLockReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');
  const [failedAvatarIds, setFailedAvatarIds] = useState(() => new Set());

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      setSearchQuery(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getAdminUsersApi({
        page,
        limit: 15,
        search: searchQuery,
        cefrLevel,
        status
      });
      setUsers(res.data.items || []);
      setPagination(res.data.pagination || { page: 1, limit: 15, total: 0, totalPages: 1 });
      if (res.data.counts) setCounts(res.data.counts);
    } catch (err) {
      setError(err.message || 'Không thể tải danh sách người dùng.');
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery, cefrLevel, status]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const openLockModal = (target) => {
    setModalTarget(target);
    setLockReason(target.isActive === false ? '' : target.lockReason || '');
    setModalError('');
  };

  const handleConfirmLockToggle = async (e) => {
    e.preventDefault();
    if (!modalTarget) return;
    const nextIsActive = modalTarget.isActive === false;

    try {
      setSubmitting(true);
      setModalError('');
      await updateAdminUserStatusApi(modalTarget._id, {
        isActive: nextIsActive,
        lockReason: nextIsActive ? '' : lockReason.trim()
      });
      setModalTarget(null);
      await fetchUsers();
    } catch (err) {
      setModalError(err.message || 'Không thể cập nhật trạng thái tài khoản.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminShell
      title="02. Quản lý Người dùng"
      subtitle="Tìm kiếm, theo dõi hồ sơ học tập và quản lý trạng thái khóa/mở khóa tài khoản"
    >
      {/* Summary Chips */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80">
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">Tổng học viên</p>
          <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">
            {counts.totalAllUsers}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80">
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">Đang hoạt động</p>
          <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {counts.activeAllUsers}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80">
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">Đang bị khóa</p>
          <p className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">
            {counts.lockedAllUsers}
          </p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 mb-5 flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Tìm theo tên hoặc email người dùng..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 lg:w-auto">
          <select
            value={cefrLevel}
            onChange={(e) => {
              setPage(1);
              setCefrLevel(e.target.value);
            }}
            className="px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-xs font-semibold outline-none focus:border-emerald-500"
          >
            <option value="">Tất cả CEFR</option>
            <option value="A1">A1</option>
            <option value="A2">A2</option>
            <option value="B1">B1</option>
            <option value="B2">B2</option>
            <option value="C1">C1</option>
            <option value="UNSET">Chưa xác định</option>
          </select>

          <select
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
            className="px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-xs font-semibold outline-none focus:border-emerald-500"
          >
            <option value="">Mọi trạng thái</option>
            <option value="active">Đang hoạt động</option>
            <option value="locked">Đang bị khóa</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-medium text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Users Table */}
      <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-900/40 text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                <th className="py-3.5 px-4">Người dùng</th>
                <th className="py-3.5 px-3">CEFR</th>
                <th className="py-3.5 px-3">XP / Streak</th>
                <th className="py-3.5 px-3">Hoạt động học</th>
                <th className="py-3.5 px-3">Trạng thái</th>
                <th className="py-3.5 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60 text-sm">
              {loading ? (
                [...Array(5)].map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={6} className="p-4">
                      <div className="h-8 rounded-lg bg-gray-100 dark:bg-gray-700/60 animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-sm text-gray-500 dark:text-gray-400">
                    Không tìm thấy người dùng phù hợp với bộ lọc.
                  </td>
                </tr>
              ) : (
                users.map((item) => {
                  const isLocked = item.isActive === false;
                  return (
                    <tr
                      key={item._id}
                      className="hover:bg-gray-50/80 dark:hover:bg-gray-700/30 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {item.avatarUrl && !failedAvatarIds.has(item._id) ? (
                            <img
                              src={item.avatarUrl}
                              alt={item.fullName || 'Avatar'}
                              onError={() =>
                                setFailedAvatarIds((prev) => {
                                  const next = new Set(prev);
                                  next.add(item._id);
                                  return next;
                                })
                              }
                              className="w-9 h-9 rounded-full object-cover border border-gray-200 dark:border-gray-700 shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white font-bold text-xs shrink-0">
                              {item.fullName?.charAt(0)?.toUpperCase() || 'U'}
                            </div>
                          )}
                          <div className="min-w-0">
                            <Link
                              to={`/admin/users/${item._id}`}
                              className="font-bold text-gray-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 truncate block"
                            >
                              {item.fullName}
                            </Link>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                              {item.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-lg text-xs font-bold ${
                            item.cefrLevel
                              ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                              : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                          }`}
                        >
                          {item.cefrLevel || 'Chưa khảo sát'}
                        </span>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2.5 text-xs font-bold">
                          <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                            <Zap className="w-3.5 h-3.5" />
                            {item.xp ?? 0}
                          </span>
                          <span className="inline-flex items-center gap-1 text-orange-600 dark:text-orange-400">
                            <Flame className="w-3.5 h-3.5" />
                            {item.streakDays ?? 0}d
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="text-xs text-gray-700 dark:text-gray-300">
                          <strong>{item.stats?.completedSessions || 0}</strong>/{item.stats?.totalSessions || 0} phiên •{' '}
                          <strong>{item.stats?.totalVocab || 0}</strong> từ
                        </div>
                        <p className="text-[11px] text-gray-400 mt-0.5">
                          Gần nhất: {formatDateTime(item.stats?.lastLearningAt)}
                        </p>
                      </td>

                      <td className="py-3.5 px-3">
                        {isLocked ? (
                          <div>
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 text-xs font-bold">
                              <Lock className="w-3 h-3" />
                              Đã khóa
                            </span>
                            {item.lockReason && (
                              <p
                                className="text-[11px] text-rose-600/80 dark:text-rose-400/80 mt-1 max-w-[180px] truncate"
                                title={item.lockReason}
                              >
                                {item.lockReason}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                            Hoạt động
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            to={`/admin/users/${item._id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-200 hover:border-emerald-500 hover:text-emerald-600 transition"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Chi tiết</span>
                          </Link>

                          <button
                            type="button"
                            onClick={() => openLockModal(item)}
                            title={isLocked ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                              isLocked
                                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100'
                                : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 hover:bg-rose-100'
                            }`}
                          >
                            {isLocked ? (
                              <>
                                <Unlock className="w-3.5 h-3.5" />
                                <span>Mở</span>
                              </>
                            ) : (
                              <>
                                <Lock className="w-3.5 h-3.5" />
                                <span>Khóa</span>
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>
            Trang <strong className="text-gray-800 dark:text-gray-200">{pagination.page}</strong> /{' '}
            {pagination.totalPages} ({pagination.total} kết quả)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 disabled:opacity-40 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 disabled:opacity-40 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Lock / Unlock Confirmation Modal */}
      {modalTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-gray-900 dark:text-white">
                {modalTarget.isActive === false ? 'Mở khóa tài khoản' : 'Khóa tài khoản người dùng'}
              </h3>
              <button
                type="button"
                onClick={() => setModalTarget(null)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-gray-600 dark:text-gray-300 mb-3">
              Tài khoản: <strong>{modalTarget.fullName}</strong> ({modalTarget.email})
            </p>

            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200 mb-4">
              {modalTarget.isActive === false
                ? 'Khi mở khóa, người dùng có thể đăng nhập lại và tiếp tục học với toàn bộ tiến độ trước đó.'
                : 'Khi khóa: người dùng bị chặn đăng nhập và các API cần xác thực ngay lập tức. Toàn bộ lịch sử học tập và từ vựng vẫn được bảo toàn.'}
            </div>

            <form onSubmit={handleConfirmLockToggle} className="space-y-4">
              {modalTarget.isActive !== false && (
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                    Lý do khóa tài khoản
                  </label>
                  <textarea
                    rows={3}
                    value={lockReason}
                    onChange={(e) => setLockReason(e.target.value)}
                    placeholder="Ví dụ: Vi phạm điều khoản sử dụng / Tạm khóa theo yêu cầu..."
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-xs outline-none focus:border-rose-500"
                  />
                </div>
              )}

              {modalError && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{modalError}</p>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalTarget(null)}
                  className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className={`px-4 py-2 rounded-xl text-xs font-bold text-white cursor-pointer disabled:opacity-60 ${
                    modalTarget.isActive === false
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  {submitting
                    ? 'Đang xử lý...'
                    : modalTarget.isActive === false
                      ? 'Xác nhận mở khóa'
                      : 'Xác nhận khóa tài khoản'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
