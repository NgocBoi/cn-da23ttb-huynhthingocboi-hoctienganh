import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  BookOpen,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Archive,
  FileText
} from 'lucide-react';
import AdminShell from '../../components/layout/AdminShell';
import {
  getAdminScenariosApi,
  updateAdminScenarioStatusApi,
  deleteAdminScenarioApi
} from '../../services/adminService';

const STATUS_BADGES = {
  published: {
    label: 'Đã xuất bản',
    cls: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
  },
  draft: {
    label: 'Bản nháp',
    cls: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
  },
  archived: {
    label: 'Lưu trữ',
    cls: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
  }
};

export default function AdminScenariosPage() {
  const [scenarios, setScenarios] = useState([]);
  const [counts, setCounts] = useState({ total: 0, published: 0, draft: 0, archived: 0 });
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionBusyId, setActionBusyId] = useState('');

  // Filters
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('');
  const [cefrLevel, setCefrLevel] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setSearchQuery(searchInput.trim());
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const fetchScenarios = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getAdminScenariosApi({
        page,
        limit: 15,
        search: searchQuery,
        category,
        cefrLevel,
        status
      });
      setScenarios(res.data.items || []);
      setPagination(res.data.pagination || { page: 1, limit: 15, total: 0, totalPages: 1 });
      if (res.data.counts) setCounts(res.data.counts);
    } catch (err) {
      setError(err.message || 'Không thể tải danh sách tình huống.');
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery, category, cefrLevel, status]);

  useEffect(() => {
    fetchScenarios();
  }, [fetchScenarios]);

  const handleQuickStatusChange = async (scenario, nextStatus) => {
    try {
      setActionBusyId(scenario._id);
      setError('');
      await updateAdminScenarioStatusApi(scenario._id, nextStatus);
      await fetchScenarios();
    } catch (err) {
      setError(err.message || 'Không thể cập nhật trạng thái tình huống.');
    } finally {
      setActionBusyId('');
    }
  };

  const handleDelete = async (scenario) => {
    if (scenario.sessionsCount > 0) {
      setError(
        `Tình huống "${scenario.title}" đã có ${scenario.sessionsCount} phiên học. Hãy chuyển sang "Lưu trữ" để bảo toàn lịch sử học viên.`
      );
      return;
    }

    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa vĩnh viễn tình huống "${scenario.title}"?`
    );
    if (!confirmed) return;

    try {
      setActionBusyId(scenario._id);
      setError('');
      await deleteAdminScenarioApi(scenario._id);
      await fetchScenarios();
    } catch (err) {
      setError(err.message || 'Không thể xóa tình huống.');
    } finally {
      setActionBusyId('');
    }
  };

  return (
    <AdminShell
      title="03. Quản lý Nội dung Scenarios"
      subtitle="Biên tập tình huống, từ vựng mẫu, mẫu câu, phiên bản và kiểm thử AI Preview"
    >
      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80">
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">Tổng tình huống</p>
          <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">{counts.total}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80">
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">Đã xuất bản</p>
          <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {counts.published}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80">
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">Bản nháp (Draft)</p>
          <p className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">
            {counts.draft}
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80">
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">Lưu trữ (Archived)</p>
          <p className="text-2xl font-black text-gray-600 dark:text-gray-300 mt-1">
            {counts.archived}
          </p>
        </div>
      </div>

      {/* Filters & Create CTA */}
      <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 mb-5 flex flex-col xl:flex-row gap-3 justify-between">
        <div className="flex flex-col lg:flex-row gap-3 flex-1">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm theo tiêu đề, slug hoặc ngữ cảnh..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <select
              value={category}
              onChange={(e) => {
                setPage(1);
                setCategory(e.target.value);
              }}
              className="px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-xs font-semibold outline-none"
            >
              <option value="">Mọi chủ đề</option>
              <option value="Daily Life">Đời sống (Daily Life)</option>
              <option value="Food & Dining">Ẩm thực (Food &amp; Dining)</option>
              <option value="Shopping">Mua sắm (Shopping)</option>
              <option value="Travel">Du lịch (Travel)</option>
              <option value="Social & Hobbies">Sở thích &amp; Xã giao</option>
              <option value="Health">Sức khỏe (Health)</option>
              <option value="Work">Công việc (Work)</option>
            </select>

            <select
              value={cefrLevel}
              onChange={(e) => {
                setPage(1);
                setCefrLevel(e.target.value);
              }}
              className="px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-xs font-semibold outline-none"
            >
              <option value="">Mọi CEFR</option>
              <option value="A1">A1</option>
              <option value="A2">A2</option>
              <option value="B1">B1</option>
              <option value="B2">B2</option>
              <option value="C1">C1</option>
            </select>

            <select
              value={status}
              onChange={(e) => {
                setPage(1);
                setStatus(e.target.value);
              }}
              className="px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-xs font-semibold outline-none"
            >
              <option value="">Mọi trạng thái</option>
              <option value="published">Đã xuất bản</option>
              <option value="draft">Bản nháp</option>
              <option value="archived">Lưu trữ</option>
            </select>
          </div>
        </div>

        <Link
          to="/admin/scenarios/new"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Tạo tình huống mới</span>
        </Link>
      </div>

      {error && (
        <div className="mb-4 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-medium text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-900/40 text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                <th className="py-3.5 px-4">Tình huống</th>
                <th className="py-3.5 px-3">Chủ đề / CEFR</th>
                <th className="py-3.5 px-3">Nội dung mẫu</th>
                <th className="py-3.5 px-3">Phiên bản & Lượt học</th>
                <th className="py-3.5 px-3">Trạng thái</th>
                <th className="py-3.5 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60 text-sm">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="p-4">
                      <div className="h-9 rounded-lg bg-gray-100 dark:bg-gray-700/60 animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : scenarios.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-xs text-gray-500">
                    Chưa có tình huống nào phù hợp với bộ lọc.
                  </td>
                </tr>
              ) : (
                scenarios.map((item) => {
                  const statusMeta = STATUS_BADGES[item.status] || STATUS_BADGES.published;
                  const busy = actionBusyId === item._id;

                  return (
                    <tr
                      key={item._id}
                      className="hover:bg-gray-50/80 dark:hover:bg-gray-700/30 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <span className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-700/70 flex items-center justify-center text-lg shrink-0">
                            {item.icon || '💬'}
                          </span>
                          <div className="min-w-0">
                            <Link
                              to={`/admin/scenarios/${item._id}`}
                              className="font-bold text-gray-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 truncate block"
                            >
                              {item.title}
                            </Link>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                              {item.titleVi || item.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-xs font-semibold text-gray-700 dark:text-gray-200">
                            {item.category}
                          </span>
                          <span className="px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                            {item.cefrLevel}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 text-xs text-gray-600 dark:text-gray-300 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1">
                            <BookOpen className="w-3.5 h-3.5 text-teal-500" />
                            <strong>{item.vocabCount}</strong> từ
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MessageSquare className="w-3.5 h-3.5 text-blue-500" />
                            <strong>{item.patternCount}</strong> mẫu câu
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 text-xs whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-bold">
                          v{item.version || 1}
                        </span>
                        <span className="text-gray-500 dark:text-gray-400 ml-2">
                          {item.sessionsCount} phiên học
                        </span>
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${statusMeta.cls}`}>
                          {statusMeta.label}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            to={`/admin/scenarios/${item._id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-200 hover:border-emerald-500 hover:text-emerald-600 transition"
                            title="Sửa & Chạy thử AI Preview"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Biên tập</span>
                          </Link>

                          {item.status !== 'published' ? (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleQuickStatusChange(item, 'published')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-100 cursor-pointer disabled:opacity-50"
                              title="Xuất bản cho học viên"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Xuất bản</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleQuickStatusChange(item, 'archived')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 text-xs font-bold hover:bg-gray-200 cursor-pointer disabled:opacity-50"
                              title="Lưu trữ (ẩn khỏi học viên nhưng giữ lịch sử)"
                            >
                              <Archive className="w-3.5 h-3.5" />
                              <span>Lưu trữ</span>
                            </button>
                          )}

                          {item.status === 'archived' && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleQuickStatusChange(item, 'draft')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 text-xs font-bold hover:bg-amber-100 cursor-pointer disabled:opacity-50"
                              title="Đưa về bản nháp"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>Nháp</span>
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={busy || item.sessionsCount > 0}
                            onClick={() => handleDelete(item)}
                            title={
                              item.sessionsCount > 0
                                ? 'Không thể xóa tình huống đã có học viên học (chỉ được Lưu trữ)'
                                : 'Xóa vĩnh viễn tình huống'
                            }
                            className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 hover:bg-rose-100 cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
            {pagination.totalPages} ({pagination.total} tình huống)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
