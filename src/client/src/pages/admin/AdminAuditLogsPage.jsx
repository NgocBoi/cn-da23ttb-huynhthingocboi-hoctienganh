import React, { useEffect, useState, useCallback } from 'react';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  RotateCcw
} from 'lucide-react';
import AdminShell from '../../components/layout/AdminShell';
import { getAdminAuditLogsApi } from '../../services/adminService';

const formatDateTime = (val) => {
  if (!val) return '';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

const ACTION_BADGE_MAP = {
  USER_LOCKED: 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
  USER_UNLOCKED: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
  USER_ROLE_UPDATED: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300',
  SCENARIO_CREATED: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
  SCENARIO_UPDATED: 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300',
  SCENARIO_STATUS_UPDATED: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  SCENARIO_DELETED: 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
  PLACEMENT_QUESTION_CREATED: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
  PLACEMENT_QUESTION_UPDATED: 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300',
  PLACEMENT_QUESTION_VERSIONED: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300',
  PLACEMENT_QUESTION_STATUS_UPDATED: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  PLACEMENT_QUESTION_DELETED: 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
  PLACEMENT_CONFIG_UPDATED: 'bg-violet-50 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300',
  ONBOARDING_SURVEY_UPDATED: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
};

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [facets, setFacets] = useState({ actions: [], targetTypes: [] });
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  // Filters
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [action, setAction] = useState('');
  const [targetType, setTargetType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setSearchQuery(searchInput.trim());
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getAdminAuditLogsApi({
        page,
        limit: 20,
        search: searchQuery,
        action,
        targetType,
        startDate,
        endDate
      });
      setLogs(res.data.items || []);
      setPagination(res.data.pagination || { page: 1, limit: 20, total: 0, totalPages: 1 });
      if (res.data.facets) setFacets(res.data.facets);
    } catch (err) {
      setError(err.message || 'Không thể tải nhật ký quản trị.');
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery, action, targetType, startDate, endDate]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const handleResetFilters = () => {
    setSearchInput('');
    setSearchQuery('');
    setAction('');
    setTargetType('');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  return (
    <AdminShell
      title="06. Nhật ký quản trị (Audit Log)"
      subtitle="Theo dõi thời gian, đối tượng và nội dung thay đổi của mọi thao tác quản trị"
    >
      {/* Filters */}
      <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 mb-5 space-y-3">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm theo đối tượng, hành động hoặc nội dung thay đổi..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <select
              value={action}
              onChange={(e) => {
                setPage(1);
                setAction(e.target.value);
              }}
              className="px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-xs font-semibold outline-none"
            >
              <option value="">Mọi hành động</option>
              {facets.actions.map((act) => (
                <option key={act} value={act}>
                  {act}
                </option>
              ))}
            </select>

            <select
              value={targetType}
              onChange={(e) => {
                setPage(1);
                setTargetType(e.target.value);
              }}
              className="px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-xs font-semibold outline-none"
            >
              <option value="">Mọi đối tượng</option>
              {facets.targetTypes.map((tt) => (
                <option key={tt} value={tt}>
                  {tt}
                </option>
              ))}
            </select>

            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setPage(1);
                setStartDate(e.target.value);
              }}
              title="Từ ngày"
              className="px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-xs font-semibold outline-none"
            />

            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setPage(1);
                setEndDate(e.target.value);
              }}
              title="Đến ngày"
              className="px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-xs font-semibold outline-none"
            />
          </div>
        </div>

        {(searchInput || action || targetType || startDate || endDate) && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-emerald-600 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Đặt lại bộ lọc</span>
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Logs Table */}
      <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-900/40 text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                <th className="py-3.5 px-4">Thời gian</th>
                <th className="py-3.5 px-3">Hành động</th>
                <th className="py-3.5 px-3">Đối tượng</th>
                <th className="py-3.5 px-3">Nội dung thay đổi</th>
                <th className="py-3.5 px-4 text-right">Diff Trước/Sau</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60 text-sm">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={5} className="p-4">
                      <div className="h-8 rounded-lg bg-gray-100 dark:bg-gray-700/60 animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-xs text-gray-500">
                    Chưa có nhật ký quản trị nào phù hợp.
                  </td>
                </tr>
              ) : (
                logs.map((log) => {
                  const isExpanded = expandedId === log._id;
                  return (
                    <React.Fragment key={log._id}>
                      <tr className="hover:bg-gray-50/80 dark:hover:bg-gray-700/30 transition-colors">
                        <td className="py-3.5 px-4 text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                          {formatDateTime(log.createdAt)}
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <span
                            className={`px-2 py-1 rounded-lg text-[11px] font-bold ${
                              ACTION_BADGE_MAP[log.action] ||
                              'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200'
                            }`}
                          >
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3.5 px-3">
                          <p className="text-xs font-semibold text-gray-900 dark:text-white">
                            {log.targetLabel || '-'}
                          </p>
                          {log.targetType && (
                            <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                              {log.targetType}
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-3">
                          <p className="text-xs font-semibold text-gray-900 dark:text-white">
                            {log.summary}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setExpandedId(isExpanded ? null : log._id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-600 dark:text-gray-300 hover:border-emerald-500 cursor-pointer"
                          >
                            <span>Diff</span>
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr className="bg-gray-50/70 dark:bg-gray-900/50">
                          <td colSpan={5} className="p-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                              <div className="p-3 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                                <p className="font-bold text-gray-500 mb-1.5">Trước thay đổi (Before)</p>
                                <pre className="text-[11px] overflow-x-auto text-gray-700 dark:text-gray-300">
                                  {JSON.stringify(log.changes?.before ?? null, null, 2)}
                                </pre>
                              </div>
                              <div className="p-3 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                                <p className="font-bold text-emerald-600 dark:text-emerald-400 mb-1.5">
                                  Sau thay đổi (After)
                                </p>
                                <pre className="text-[11px] overflow-x-auto text-gray-700 dark:text-gray-300">
                                  {JSON.stringify(log.changes?.after ?? null, null, 2)}
                                </pre>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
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
            {pagination.totalPages} ({pagination.total} bản ghi)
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
    </AdminShell>
  );
}
