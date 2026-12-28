import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  BookOpen,
  MessageSquare,
  Cpu,
  RefreshCw,
  Trophy,
  Award
} from 'lucide-react';
import AdminShell from '../../components/layout/AdminShell';
import { getAdminDashboardApi } from '../../services/adminService';
import { getScenarioCategoryLabel } from '../../utils/scenarioCategories';

const RANGE_OPTIONS = [
  { value: '7d', label: '7 ngày gần nhất' },
  { value: '30d', label: '30 ngày gần nhất' },
  { value: '90d', label: '90 ngày gần nhất' }
];

const CHART_MODES = [
  {
    key: 'totalActivities',
    label: 'Tổng hoạt động học',
    color: '#059669'
  },
  {
    key: 'completedSessions',
    label: 'Hội thoại hoàn thành',
    subtitle: 'Số phiên hội thoại AI được học viên hoàn thành theo từng ngày',
    color: '#d97706'
  },
  {
    key: 'incompleteSessions',
    label: 'Chưa hoàn thành',
    subtitle: 'Số phiên hội thoại bắt đầu nhưng chưa hoàn thành theo từng ngày',
    color: '#f97316'
  }
];

function PracticeFrequencyChart({ series = [], mode }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const modeCfg = CHART_MODES.find((m) => m.key === mode) || CHART_MODES[0];

  const width = 760;
  const height = 250;
  const pad = { top: 20, right: 20, bottom: 32, left: 40 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const { maxY, points, ticks } = useMemo(() => {
    if (!series.length) {
      return { maxY: 4, points: [], ticks: [0, 1, 2, 3, 4] };
    }
    const vals = series.map((item) => Number(item[modeCfg.key] || 0));
    const rawMax = Math.max(...vals, 4);
    const niceMax = Math.ceil(rawMax / 4) * 4;
    const xStep = series.length > 1 ? plotW / (series.length - 1) : 0;

    const coords = series.map((item, idx) => {
      const x = pad.left + (series.length > 1 ? idx * xStep : plotW / 2);
      const yVal = Number(item[modeCfg.key] || 0);
      const y = pad.top + plotH - (yVal / niceMax) * plotH;
      return { x, y, val: yVal, item, idx };
    });

    return {
      maxY: niceMax,
      points: coords,
      ticks: [0, niceMax * 0.25, niceMax * 0.5, niceMax * 0.75, niceMax]
    };
  }, [series, modeCfg, plotW, plotH, pad.left, pad.top]);

  const toPath = (pts) =>
    pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

  const areaPath =
    points.length > 1
      ? `${toPath(points)} L ${points[points.length - 1].x.toFixed(1)} ${(
          pad.top + plotH
        ).toFixed(1)} L ${points[0].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`
      : '';

  const labelStep = series.length > 45 ? 10 : series.length > 15 ? 5 : 1;
  const hoveredPoint = hoveredIdx !== null ? points[hoveredIdx] : null;

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-60 overflow-visible">
        <defs>
          <linearGradient id="adminPracticeArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={modeCfg.color} stopOpacity="0.22" />
            <stop offset="100%" stopColor={modeCfg.color} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines + Y labels */}
        {ticks.map((tickVal) => {
          const y = pad.top + plotH - (tickVal / maxY) * plotH;
          return (
            <g key={tickVal}>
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
                className="fill-gray-400 dark:fill-gray-500 text-[11px] font-medium"
              >
                {Math.round(tickVal)}
              </text>
            </g>
          );
        })}

        {/* Area fill */}
        {areaPath && <path d={areaPath} fill="url(#adminPracticeArea)" />}

        {/* Main curve */}
        {points.length > 1 && (
          <path
            d={toPath(points)}
            fill="none"
            stroke={modeCfg.color}
            strokeWidth="2.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* X axis labels & hover targets */}
        {points.map((pt) => {
          const showLabel =
            pt.idx === 0 || pt.idx === points.length - 1 || pt.idx % labelStep === 0;
          const isHovered = hoveredIdx === pt.idx;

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

              {isHovered && (
                <line
                  x1={pt.x}
                  x2={pt.x}
                  y1={pad.top}
                  y2={pad.top + plotH}
                  stroke={modeCfg.color}
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
              )}

              <circle
                cx={pt.x}
                cy={pt.y}
                r={isHovered ? 5.5 : series.length <= 14 ? 3.5 : 2.25}
                fill={modeCfg.color}
                className="transition-all"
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

      {/* Hover Tooltip */}
      {hoveredPoint && (
        <div className="pointer-events-none absolute top-2 right-3 rounded-xl bg-white/95 dark:bg-gray-900/95 border border-gray-200 dark:border-gray-700 shadow-lg px-3.5 py-2.5 text-xs z-10">
          <p className="font-bold text-gray-900 dark:text-white mb-1">
            Ngày {hoveredPoint.item.date}
          </p>
          <p className="flex items-center gap-2 text-gray-700 dark:text-gray-200">
            <span
              className="w-2.5 h-2.5 rounded-full inline-block"
              style={{ backgroundColor: modeCfg.color }}
            />
            <span>{modeCfg.label}:</span>
            <strong className="font-extrabold">{hoveredPoint.val}</strong>
          </p>
          {mode === 'totalActivities' && (
            <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
              Hội thoại: {hoveredPoint.item.completedSessions || 0} • Trò chơi:{' '}
              {hoveredPoint.item.gamesPlayed || 0}
            </p>
          )}
          {mode === 'incompleteSessions' && (
            <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
              Hoàn thành cùng ngày: {hoveredPoint.item.completedSessions || 0}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default function AdminDashboardPage() {
  const [range, setRange] = useState('30d');
  const [chartMode, setChartMode] = useState('totalActivities');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = async (selectedRange) => {
    try {
      setLoading(true);
      setError('');
      const res = await getAdminDashboardApi(selectedRange);
      setData(res.data);
    } catch (err) {
      setError(err.message || 'Không thể tải dữ liệu Dashboard quản trị.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard(range);
  }, [range]);

  const kpis = data?.kpis;
  const summary = data?.summary;
  const topScenarios = data?.topScenarios || [];
  const topLearners = data?.topLearners || [];
  const activeChartCfg = CHART_MODES.find((m) => m.key === chartMode) || CHART_MODES[0];

  const aiAvgLatencySeconds =
    kpis?.aiAvgLatencyMs != null ? (Number(kpis.aiAvgLatencyMs) / 1000).toFixed(1) : '0.0';

  return (
    <AdminShell>
      {/* Top Toolbar */}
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
          onClick={() => fetchDashboard(range)}
          disabled={loading}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-200 hover:border-emerald-500 transition cursor-pointer disabled:opacity-60 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Làm mới số liệu</span>
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {loading && !data ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-32 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 animate-pulse"
            />
          ))}
        </div>
      ) : (
        data && (
          <div className="space-y-6">
            {/* TẦNG 1: 4 THẺ KPI TỔNG QUAN GỌN GÀNG */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Thẻ 1 — Tổng học viên */}
              <div className="p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-500 dark:text-gray-400 mb-3">
                  <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </div>
                  <span className="uppercase tracking-wide">Tổng học viên</span>
                </div>
                <p className="text-3xl font-black text-gray-900 dark:text-white">
                  {summary.totalUsers}
                </p>
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                  <strong className="text-gray-800 dark:text-gray-200">
                    {kpis.newUsers.current}
                  </strong>{' '}
                  học viên mới trong {data.days} ngày qua
                  {summary.lockedUsers > 0 && (
                    <span className="text-rose-600 dark:text-rose-400">
                      {' '}• {summary.lockedUsers} đang khóa
                    </span>
                  )}
                </p>
              </div>

              {/* Thẻ 2 — Tình huống học tập */}
              <div className="p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-500 dark:text-gray-400 mb-3">
                  <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <span className="uppercase tracking-wide">Tình huống học tập</span>
                </div>
                <p className="text-3xl font-black text-gray-900 dark:text-white">
                  {summary.publishedScenarios ?? 0}
                </p>
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                  Đã xuất bản trên hệ thống
                </p>
              </div>

              {/* Thẻ 3 — Phiên hội thoại hoàn thành */}
              <div className="p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-500 dark:text-gray-400 mb-3">
                  <div className="w-7 h-7 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <span className="uppercase tracking-wide">Phiên hội thoại hoàn thành</span>
                </div>
                <p className="text-3xl font-black text-gray-900 dark:text-white">
                  {kpis.completedSessions.current}
                </p>
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                  Trên tổng số{' '}
                  <strong className="text-gray-800 dark:text-gray-200">
                    {kpis.startedSessions.current}
                  </strong>{' '}
                  phiên bắt đầu ({kpis.conversationCompletionRate.current}%)
                </p>
              </div>

              {/* Thẻ 4 — Trạng thái hệ thống AI */}
              <div className="p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-500 dark:text-gray-400 mb-3">
                  <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                    <Cpu className="w-4 h-4" />
                  </div>
                  <span className="uppercase tracking-wide">Trạng thái hệ thống AI</span>
                </div>
                <p className="text-3xl font-black text-gray-900 dark:text-white">
                  {kpis.aiCalls.current}
                  <span className="text-sm font-semibold text-gray-400 ml-1.5">lượt gọi</span>
                </p>
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                  Tỷ lệ lỗi:{' '}
                  <strong className="text-gray-800 dark:text-gray-200">
                    {kpis.aiErrorRate.current}%
                  </strong>{' '}
                  • Phản hồi TB:{' '}
                  <strong className="text-gray-800 dark:text-gray-200">
                    {aiAvgLatencySeconds}s
                  </strong>
                </p>
              </div>
            </div>

            {/* TẦNG 2: BIỂU ĐỒ TẦN SUẤT LUYỆN TẬP & PHÂN BỐ CEFR */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Biểu đồ đường bên trái */}
              <div className="lg:col-span-2 p-5 sm:p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div>
                    <h2 className="text-base font-extrabold text-gray-900 dark:text-white">
                      Tần suất luyện tập theo ngày
                    </h2>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {CHART_MODES.map((m) => (
                      <button
                        key={m.key}
                        type="button"
                        onClick={() => setChartMode(m.key)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                          chartMode === m.key
                            ? m.key === 'incompleteSessions'
                              ? 'bg-orange-500 text-white shadow-xs'
                              : 'bg-emerald-600 text-white shadow-xs'
                            : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <PracticeFrequencyChart series={data.growthSeries} mode={chartMode} />
              </div>

              {/* Phân bố trình độ CEFR bên phải */}
              <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-base font-extrabold text-gray-900 dark:text-white">
                      Phân bố trình độ CEFR
                    </h2>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      Thống kê trình độ đầu vào của học viên
                    </p>
                  </div>
                  <Users className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                </div>

                <div className="space-y-3.5">
                  {data.cefrDistribution.map((item) => (
                    <div key={item.level}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-bold text-gray-700 dark:text-gray-200">
                          {item.label}
                        </span>
                        <span className="font-semibold text-gray-500 dark:text-gray-400">
                          {item.count} ({item.percentage}%)
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            item.level === 'UNSET'
                              ? 'bg-gray-400 dark:bg-gray-500'
                              : 'bg-gradient-to-r from-emerald-500 to-teal-500'
                          }`}
                          style={{ width: `${Math.min(100, item.percentage)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* TẦNG 3: TOP TÌNH HUỐNG ĐƯỢC LUYỆN TẬP NHIỀU NHẤT */}
            <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700/80 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                    <Trophy className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-gray-900 dark:text-white leading-tight">
                      Top tình huống được luyện tập nhiều nhất
                    </h2>
                  </div>
                </div>
                <Link
                  to="/admin/scenarios"
                  className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline shrink-0"
                >
                  Quản lý tình huống
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-gray-50/80 dark:bg-gray-900/50 text-[11px] font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700/80">
                      <th className="py-3 px-4 w-12">#</th>
                      <th className="py-3 px-4">Tình huống</th>
                      <th className="py-3 px-4">Chủ đề</th>
                      <th className="py-3 px-4">CEFR</th>
                      <th className="py-3 px-4 text-right">Lượt luyện</th>
                      <th className="py-3 px-4 text-right">Hoàn thành</th>
                      <th className="py-3 px-4 text-right">Điểm TB</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                    {topScenarios.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="py-8 text-center text-gray-400 dark:text-gray-500"
                        >
                          Chưa có dữ liệu phiên luyện tập từ học viên.
                        </td>
                      </tr>
                    ) : (
                      topScenarios.map((item, idx) => (
                        <tr
                          key={item.scenarioId || item.title}
                          className="hover:bg-gray-50/70 dark:hover:bg-gray-700/30 transition"
                        >
                          <td className="py-3 px-4 font-black text-gray-400">
                            {idx + 1}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2.5">
                              <span className="text-base shrink-0">{item.icon}</span>
                              <span className="font-bold text-gray-900 dark:text-white">
                                {item.title}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-gray-600 dark:text-gray-300 font-medium">
                            {getScenarioCategoryLabel(item.category, false)}
                          </td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-extrabold">
                              {item.cefrLevel}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right font-extrabold text-gray-900 dark:text-white">
                            {item.totalSessions}
                          </td>
                          <td className="py-3 px-4 text-right text-gray-600 dark:text-gray-300">
                            {item.completedSessions} ({item.completionRate}%)
                          </td>
                          <td className="py-3 px-4 text-right font-bold text-emerald-700 dark:text-emerald-400">
                            {item.avgScore !== null ? `${item.avgScore}/100` : '—'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* TẦNG 3B: TOP HỌC VIÊN HỌC NHIỀU NHẤT */}
            <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700/80 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <Award className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-gray-900 dark:text-white leading-tight">
                      Top học viên học nhiều nhất
                    </h2>
                  </div>
                </div>
                <Link
                  to="/admin/users"
                  className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline shrink-0"
                >
                  Quản lý người dùng
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-gray-50/80 dark:bg-gray-900/50 text-[11px] font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700/80">
                      <th className="py-3 px-4 w-12">#</th>
                      <th className="py-3 px-4">Học viên</th>
                      <th className="py-3 px-4">CEFR</th>
                      <th className="py-3 px-4 text-right">Hội thoại</th>
                      <th className="py-3 px-4 text-right">Thời gian nói</th>
                      <th className="py-3 px-4 text-right">Chuỗi ngày</th>
                      <th className="py-3 px-4 text-right">Tổng XP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                    {topLearners.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="py-8 text-center text-gray-400 dark:text-gray-500"
                        >
                          Chưa có dữ liệu hoạt động học tập từ học viên.
                        </td>
                      </tr>
                    ) : (
                      topLearners.map((item, idx) => (
                        <tr
                          key={item.userId}
                          className="hover:bg-gray-50/70 dark:hover:bg-gray-700/30 transition"
                        >
                          <td className="py-3 px-4 font-black text-gray-400">
                            {idx + 1}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2.5">
                              {item.avatarUrl ? (
                                <img
                                  src={item.avatarUrl}
                                  alt={item.fullName}
                                  className="w-8 h-8 rounded-full object-cover shrink-0 border border-gray-200 dark:border-gray-700"
                                />
                              ) : (
                                <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 font-extrabold text-xs flex items-center justify-center shrink-0">
                                  {(item.fullName || 'H').trim().charAt(0).toUpperCase()}
                                </div>
                              )}
                              <div className="min-w-0">
                                <Link
                                  to={`/admin/users/${item.userId}`}
                                  className="font-bold text-gray-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 transition block truncate"
                                >
                                  {item.fullName}
                                </Link>
                                <span className="text-[11px] text-gray-500 dark:text-gray-400 block truncate">
                                  {item.email}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            {item.cefrLevel ? (
                              <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-extrabold">
                                {item.cefrLevel}
                              </span>
                            ) : (
                              <span className="text-gray-400 font-medium">—</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="font-extrabold text-gray-900 dark:text-white">
                              {item.totalSessions} phiên
                            </div>
                            <div className="text-[11px] text-gray-500 dark:text-gray-400">
                              {item.completedSessions} hoàn thành
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right font-semibold text-gray-700 dark:text-gray-200">
                            {item.speakingMinutes} phút
                          </td>
                          <td className="py-3 px-4 text-right font-semibold text-gray-700 dark:text-gray-200">
                            {item.streakDays} ngày
                          </td>
                          <td className="py-3 px-4 text-right font-bold text-emerald-700 dark:text-emerald-400">
                            {item.xp.toLocaleString('vi-VN')} XP
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )
      )}
    </AdminShell>
  );
}
