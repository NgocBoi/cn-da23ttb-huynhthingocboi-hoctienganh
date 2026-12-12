import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  Cpu,
  AlertTriangle,
  Clock,
  Zap,
  RefreshCw,
  Search,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import AdminShell from '../../components/layout/AdminShell';
import {
  getAdminAiMonitorOverviewApi,
  getAdminAiUsageLogsApi
} from '../../services/adminService';

const RANGE_OPTIONS = [
  { value: '7d', label: '7 ngày gần nhất' },
  { value: '30d', label: '30 ngày gần nhất' },
  { value: '90d', label: '90 ngày gần nhất' }
];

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

function AiDailyChart({ series = [] }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const width = 760;
  const height = 220;
  const pad = { top: 18, right: 16, bottom: 32, left: 40 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const { maxY, totalPts, errorPts, ticks } = useMemo(() => {
    if (!series.length) {
      return { maxY: 4, totalPts: [], errorPts: [], ticks: [0, 1, 2, 3, 4] };
    }
    const maxVal = Math.max(...series.map((s) => s.totalCalls || 0), 4);
    const niceMax = Math.ceil(maxVal / 4) * 4;
    const xStep = series.length > 1 ? plotW / (series.length - 1) : 0;

    const mapPts = (key) =>
      series.map((item, idx) => {
        const x = pad.left + (series.length > 1 ? idx * xStep : plotW / 2);
        const val = Number(item[key] || 0);
        const y = pad.top + plotH - (val / niceMax) * plotH;
        return { x, y, val, item, idx };
      });

    return {
      maxY: niceMax,
      totalPts: mapPts('totalCalls'),
      errorPts: mapPts('errorCalls'),
      ticks: [0, niceMax * 0.25, niceMax * 0.5, niceMax * 0.75, niceMax]
    };
  }, [series, plotW, plotH, pad.left, pad.top]);

  const toPath = (pts) =>
    pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

  const labelStep = series.length > 45 ? 10 : series.length > 15 ? 5 : 1;
  const hovered = hoveredIdx !== null ? totalPts[hoveredIdx] : null;
  const hoveredErr = hoveredIdx !== null ? errorPts[hoveredIdx] : null;

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-56 overflow-visible">
        {ticks.map((tVal) => {
          const y = pad.top + plotH - (tVal / maxY) * plotH;
          return (
            <g key={tVal}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={y}
                y2={y}
                stroke="currentColor"
                className="text-gray-200 dark:text-gray-700"
                strokeDasharray="4 4"
              />
              <text
                x={pad.left - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-gray-400 dark:fill-gray-500 text-[11px]"
              >
                {Math.round(tVal)}
              </text>
            </g>
          );
        })}

        {totalPts.length > 1 && (
          <path
            d={toPath(totalPts)}
            fill="none"
            stroke="#4f46e5"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {errorPts.length > 1 && (
          <path
            d={toPath(errorPts)}
            fill="none"
            stroke="#e11d48"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
        )}

        {totalPts.map((pt) => {
          const showLabel =
            pt.idx === 0 || pt.idx === totalPts.length - 1 || pt.idx % labelStep === 0;
          return (
            <g key={pt.item.date}>
              {showLabel && (
                <text
                  x={pt.x}
                  y={height - 8}
                  textAnchor="middle"
                  className="fill-gray-400 dark:fill-gray-500 text-[11px]"
                >
                  {pt.item.label}
                </text>
              )}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={hoveredIdx === pt.idx ? 5 : series.length <= 14 ? 3.5 : 2}
                fill="#4f46e5"
              />
              <rect
                x={pt.x - Math.max(plotW / Math.max(series.length, 1) / 2, 6)}
                y={pad.top}
                width={Math.max(plotW / Math.max(series.length, 1), 12)}
                height={plotH}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(pt.idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            </g>
          );
        })}
      </svg>

      {hovered && (
        <div className="pointer-events-none absolute top-2 right-3 rounded-xl bg-white/95 dark:bg-gray-900/95 border border-gray-200 dark:border-gray-700 shadow-lg px-3.5 py-2.5 text-xs z-10">
          <p className="font-bold text-gray-900 dark:text-white mb-1">
            Ngày {hovered.item.date}
          </p>
          <p className="text-indigo-600 dark:text-indigo-400">
            Tổng lượt gọi: <strong>{hovered.val}</strong>
          </p>
          <p className="text-rose-600 dark:text-rose-400">
            Lượt lỗi: <strong>{hoveredErr?.val || 0}</strong>
          </p>
          <p className="text-gray-500 dark:text-gray-400">
            Latency TB: <strong>{hovered.item.avgLatencyMs} ms</strong>
          </p>
        </div>
      )}
    </div>
  );
}

export default function AdminAiMonitorPage() {
  const [range, setRange] = useState('30d');
  const [overview, setOverview] = useState(null);
  const [overviewLoading, setOverviewLoading] = useState(true);

  const [logs, setLogs] = useState([]);
  const [facets, setFacets] = useState({ features: [], models: [] });
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [logsLoading, setLogsLoading] = useState(true);
  const [error, setError] = useState('');

  // Log filters
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [featureFilter, setFeatureFilter] = useState('');
  const [modelFilter, setModelFilter] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setSearchQuery(searchInput.trim());
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const fetchOverview = useCallback(async () => {
    try {
      setOverviewLoading(true);
      setError('');
      const res = await getAdminAiMonitorOverviewApi(range);
      setOverview(res.data);
    } catch (err) {
      setError(err.message || 'Không thể tải thống kê AI Monitor.');
    } finally {
      setOverviewLoading(false);
    }
  }, [range]);

  const fetchLogs = useCallback(async () => {
    try {
      setLogsLoading(true);
      const res = await getAdminAiUsageLogsApi({
        page,
        limit: 15,
        status: statusFilter,
        feature: featureFilter,
        model: modelFilter,
        search: searchQuery
      });
      setLogs(res.data.items || []);
      setPagination(res.data.pagination || { page: 1, limit: 15, total: 0, totalPages: 1 });
      if (res.data.facets) setFacets(res.data.facets);
    } catch (err) {
      setError(err.message || 'Không thể tải nhật ký Gemini.');
    } finally {
      setLogsLoading(false);
    }
  }, [page, statusFilter, featureFilter, modelFilter, searchQuery]);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const kpis = overview?.kpis;

  return (
    <AdminShell
      title="05. Giám sát hệ thống AI"
      subtitle="Theo dõi lượt gọi Gemini API, tỷ lệ lỗi, độ trễ phản hồi và tiêu thụ token"
    >
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="inline-flex p-1 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-xs">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRange(opt.value)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                range === opt.value
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/60'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            fetchOverview();
            fetchLogs();
          }}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-200 hover:border-emerald-500 transition cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${overviewLoading ? 'animate-spin' : ''}`} />
          <span>Làm mới dữ liệu</span>
        </button>
      </div>

      {error && (
        <div className="mb-5 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {kpis && (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs">
              <div className="flex items-center justify-between text-xs font-bold text-gray-500 dark:text-gray-400 mb-2">
                <span>TỔNG LƯỢT GỌI GEMINI</span>
                <Cpu className="w-4 h-4 text-indigo-500" />
              </div>
              <p className="text-3xl font-black text-gray-900 dark:text-white">
                {kpis.totalCalls.current}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
                Thành công: <strong>{kpis.successCalls.current}</strong> • Kỳ trước:{' '}
                {kpis.totalCalls.previous}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs">
              <div className="flex items-center justify-between text-xs font-bold text-gray-500 dark:text-gray-400 mb-2">
                <span>TỶ LỆ LỖI API</span>
                <AlertTriangle className="w-4 h-4 text-rose-500" />
              </div>
              <p className="text-3xl font-black text-rose-600 dark:text-rose-400">
                {kpis.errorRate.current}%
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
                Số lượt lỗi: <strong>{kpis.errorCalls.current}</strong> • Kỳ trước:{' '}
                {kpis.errorRate.previous}%
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs">
              <div className="flex items-center justify-between text-xs font-bold text-gray-500 dark:text-gray-400 mb-2">
                <span>THỜI GIAN PHẢN HỒI TB</span>
                <Clock className="w-4 h-4 text-emerald-500" />
              </div>
              <p className="text-3xl font-black text-gray-900 dark:text-white">
                {kpis.avgLatencyMs.current} <span className="text-sm font-semibold text-gray-400">ms</span>
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
                P95: <strong>{kpis.p95LatencyMs} ms</strong> • Max: {kpis.maxLatencyMs} ms
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs">
              <div className="flex items-center justify-between text-xs font-bold text-gray-500 dark:text-gray-400 mb-2">
                <span>TỔNG TOKEN TIÊU THỤ</span>
                <Zap className="w-4 h-4 text-amber-500" />
              </div>
              <p className="text-3xl font-black text-gray-900 dark:text-white">
                {kpis.totalTokens.current.toLocaleString('vi-VN')}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
                In: {kpis.promptTokens.toLocaleString('vi-VN')} • Out:{' '}
                {kpis.completionTokens.toLocaleString('vi-VN')}
              </p>
            </div>
          </div>

          {/* Chart + Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            <div className="lg:col-span-2 p-5 sm:p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="text-base font-extrabold text-gray-900 dark:text-white">
                    Tần suất gọi Gemini & Lỗi theo ngày
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Đường xanh: Tổng lượt gọi • Đường đỏ nét đứt: Lượt lỗi
                  </p>
                </div>
              </div>
              <AiDailyChart series={overview.dailySeries} />
            </div>

            {/* Feature & Model Breakdown */}
            <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs space-y-5">
              <div>
                <h2 className="text-sm font-extrabold text-gray-900 dark:text-white mb-2.5">
                  Theo tính năng
                </h2>
                {overview.byFeature.length === 0 ? (
                  <p className="text-xs text-gray-400">Chưa có dữ liệu gọi AI trong kỳ.</p>
                ) : (
                  <div className="space-y-2.5">
                    {overview.byFeature.map((f) => (
                      <div key={f.feature} className="text-xs">
                        <div className="flex items-center justify-between font-semibold text-gray-700 dark:text-gray-200">
                          <span className="truncate">{f.label}</span>
                          <span>
                            {f.totalCalls} lượt ({f.avgLatencyMs}ms)
                          </span>
                        </div>
                        {f.errorCalls > 0 && (
                          <p className="text-[11px] text-rose-500">
                            {f.errorCalls} lỗi ({f.errorRate}%)
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
                <h2 className="text-sm font-extrabold text-gray-900 dark:text-white mb-2.5">
                  Theo Model Gemini
                </h2>
                {overview.byModel.length === 0 ? (
                  <p className="text-xs text-gray-400">Chưa có dữ liệu model.</p>
                ) : (
                  <div className="space-y-2">
                    {overview.byModel.map((m) => (
                      <div
                        key={m.model}
                        className="flex items-center justify-between text-xs text-gray-700 dark:text-gray-200"
                      >
                        <span className="font-mono text-[11px] truncate">{m.model}</span>
                        <span className="font-semibold shrink-0">
                          {m.totalCalls} ({m.avgLatencyMs}ms)
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Raw Usage Logs Table */}
      <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex flex-col lg:flex-row gap-3 justify-between">
          <div>
            <h2 className="text-sm font-extrabold text-gray-900 dark:text-white">
              Nhật ký từng lượt gọi Gemini API
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Tự động ghi lại mỗi lượt sinh hội thoại, chấm điểm, gợi ý và AI Preview
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Tìm model, lỗi..."
                className="pl-8 pr-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-xs outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setPage(1);
                setStatusFilter(e.target.value);
              }}
              className="px-2.5 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-xs font-semibold outline-none"
            >
              <option value="">Mọi trạng thái</option>
              <option value="success">Thành công</option>
              <option value="error">Lỗi</option>
            </select>

            <select
              value={featureFilter}
              onChange={(e) => {
                setPage(1);
                setFeatureFilter(e.target.value);
              }}
              className="px-2.5 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-xs font-semibold outline-none"
            >
              <option value="">Mọi tính năng</option>
              {facets.features.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>

            <select
              value={modelFilter}
              onChange={(e) => {
                setPage(1);
                setModelFilter(e.target.value);
              }}
              className="px-2.5 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-xs font-semibold outline-none"
            >
              <option value="">Mọi model</option>
              {facets.models.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-900/40 text-[11px] font-bold uppercase text-gray-500 dark:text-gray-400">
                <th className="py-3 px-4">Thời gian</th>
                <th className="py-3 px-3">Tính năng</th>
                <th className="py-3 px-3">Model</th>
                <th className="py-3 px-3">Trạng thái</th>
                <th className="py-3 px-3">Latency / Token</th>
                <th className="py-3 px-4">Chi tiết / Lỗi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
              {logsLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="p-4">
                      <div className="h-7 rounded-lg bg-gray-100 dark:bg-gray-700/60 animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-gray-400">
                    Chưa có nhật ký gọi Gemini nào.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log._id} className="hover:bg-gray-50/70 dark:hover:bg-gray-700/30">
                    <td className="py-3 px-4 text-gray-500 whitespace-nowrap">
                      {formatDateTime(log.createdAt)}
                    </td>
                    <td className="py-3 px-3 font-semibold text-gray-900 dark:text-white">
                      {log.featureLabel}
                      {log.userId?.email && (
                        <span className="block text-[11px] font-normal text-gray-400">
                          {log.userId.email}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-gray-700 dark:text-gray-300">
                      {log.model || '-'}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      {log.status === 'error' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 font-bold">
                          <XCircle className="w-3 h-3" />
                          Lỗi
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-bold">
                          <CheckCircle2 className="w-3 h-3" />
                          OK
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap text-gray-700 dark:text-gray-300">
                      <strong>{log.latencyMs} ms</strong>
                      {log.totalTokens > 0 && (
                        <span className="text-gray-400 ml-1.5">({log.totalTokens} tok)</span>
                      )}
                    </td>
                    <td className="py-3 px-4 max-w-xs truncate text-gray-500 dark:text-gray-400" title={log.errorMessage || ''}>
                      {log.status === 'error'
                        ? `${log.errorCode ? `[${log.errorCode}] ` : ''}${log.errorMessage || 'Lỗi gọi Gemini'}`
                        : 'Phản hồi hợp lệ'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>
            Trang <strong className="text-gray-800 dark:text-gray-200">{pagination.page}</strong> /{' '}
            {pagination.totalPages} ({pagination.total} lượt)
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
