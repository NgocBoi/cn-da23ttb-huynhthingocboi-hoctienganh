import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mic, TrendingUp, TrendingDown, Minus, ArrowRight } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

const RANGE_OPTIONS = [
  {
    key: 'week',
    labelVi: 'Tuần',
    labelEn: 'Week',
    subtitleVi: '7 ngày gần nhất',
    subtitleEn: 'Last 7 days'
  },
  {
    key: 'month',
    labelVi: 'Tháng',
    labelEn: 'Month',
    subtitleVi: '30 ngày gần nhất',
    subtitleEn: 'Last 30 days'
  },
  {
    key: 'year',
    labelVi: 'Năm',
    labelEn: 'Year',
    subtitleVi: '12 tháng gần nhất',
    subtitleEn: 'Last 12 months'
  }
];

const METRIC_OPTIONS = [
  {
    key: 'overallScore',
    labelVi: 'Tổng điểm',
    labelEn: 'Overall',
    color: '#059669'
  },
  {
    key: 'accuracyScore',
    labelVi: 'Chính xác',
    labelEn: 'Accuracy',
    color: '#0284c7'
  },
  {
    key: 'fluencyScore',
    labelVi: 'Trôi chảy',
    labelEn: 'Fluency',
    color: '#d97706'
  },
  {
    key: 'prosodyScore',
    labelVi: 'Ngữ điệu',
    labelEn: 'Prosody',
    color: '#7c3aed'
  }
];

const EN_MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

const toLocalDayKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const toLocalMonthKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
};

const formatDayLabel = (date) => {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${d}/${m}`;
};

const avgRounded = (nums = []) => {
  const valid = nums.filter((n) => typeof n === 'number' && !Number.isNaN(n));
  if (valid.length === 0) return null;
  return Math.round(valid.reduce((sum, n) => sum + n, 0) / valid.length);
};

export default function PronunciationLineChart({ pronunciationStats, loading = false }) {
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const text = (vi, en) => (isEnMode ? en : vi);

  const [range, setRange] = useState('week');
  const [selectedMetric, setSelectedMetric] = useState('overallScore');
  const [hoveredSlotIdx, setHoveredSlotIdx] = useState(null);

  const history = Array.isArray(pronunciationStats?.history)
    ? pronunciationStats.history
    : [];

  const availableMetrics = useMemo(() => {
    return METRIC_OPTIONS.filter((opt) => {
      if (opt.key === 'overallScore') return true;
      return history.some((item) => typeof item[opt.key] === 'number');
    });
  }, [history]);

  const activeMetric =
    availableMetrics.find((m) => m.key === selectedMetric) || availableMetrics[0];
  const activeRangeCfg =
    RANGE_OPTIONS.find((r) => r.key === range) || RANGE_OPTIONS[0];

  // Gom dữ liệu theo từng khung thời gian (Tuần: 7 ngày, Tháng: 30 ngày, Năm: 12 tháng)
  const { slots, rangeSummary } = useMemo(() => {
    const now = new Date();
    const bucketDefs = [];

    if (range === 'week' || range === 'month') {
      const daysCount = range === 'week' ? 7 : 30;
      for (let offset = daysCount - 1; offset >= 0; offset -= 1) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
        const label = formatDayLabel(d);
        bucketDefs.push({
          key: toLocalDayKey(d),
          label,
          tooltipTitle: label,
          sessions: []
        });
      }
    } else {
      for (let offset = 11; offset >= 0; offset -= 1) {
        const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
        const monthNum = d.getMonth();
        const yearNum = d.getFullYear();
        const viLabel = `T${monthNum + 1}`;
        const enLabel = EN_MONTH_SHORT[monthNum];
        bucketDefs.push({
          key: toLocalMonthKey(d),
          label: isEnMode ? enLabel : viLabel,
          tooltipTitle: isEnMode ? `${enLabel} ${yearNum}` : `Tháng ${monthNum + 1}/${yearNum}`,
          sessions: []
        });
      }
    }

    const bucketMap = new Map(bucketDefs.map((b) => [b.key, b]));

    for (const item of history) {
      if (!item?.date) continue;
      const d = new Date(item.date);
      if (Number.isNaN(d.getTime())) continue;
      const key = range === 'year' ? toLocalMonthKey(d) : toLocalDayKey(d);
      const targetBucket = bucketMap.get(key);
      if (targetBucket) {
        targetBucket.sessions.push(item);
      }
    }

    const computedSlots = bucketDefs.map((b, slotIdx) => {
      const count = b.sessions.length;
      if (count === 0) {
        return {
          ...b,
          slotIdx,
          count: 0,
          overallScore: null,
          accuracyScore: null,
          fluencyScore: null,
          prosodyScore: null
        };
      }
      return {
        ...b,
        slotIdx,
        count,
        overallScore: avgRounded(b.sessions.map((s) => s.overallScore)),
        accuracyScore: avgRounded(b.sessions.map((s) => s.accuracyScore)),
        fluencyScore: avgRounded(b.sessions.map((s) => s.fluencyScore)),
        prosodyScore: avgRounded(b.sessions.map((s) => s.prosodyScore))
      };
    });

    const sessionsInRange = bucketDefs.flatMap((b) => b.sessions);
    const overallList = sessionsInRange
      .map((s) => s.overallScore)
      .filter((n) => typeof n === 'number' && !Number.isNaN(n));
    const metricBuckets = computedSlots.filter(
      (s) => typeof s[activeMetric.key] === 'number' && !Number.isNaN(s[activeMetric.key])
    );

    const avgInRange = avgRounded(
      sessionsInRange.map((s) => s[activeMetric.key])
    );
    const metricVals = sessionsInRange
      .map((s) => s[activeMetric.key])
      .filter((n) => typeof n === 'number' && !Number.isNaN(n));

    const latestBucketVal =
      metricBuckets.length > 0 ? metricBuckets[metricBuckets.length - 1][activeMetric.key] : null;
    const prevBucketVal =
      metricBuckets.length >= 2 ? metricBuckets[metricBuckets.length - 2][activeMetric.key] : null;

    return {
      slots: computedSlots,
      rangeSummary: {
        sessionCount: sessionsInRange.length,
        averageScore: avgInRange ?? avgRounded(overallList),
        bestScore: metricVals.length > 0 ? Math.max(...metricVals) : null,
        trendDelta:
          typeof latestBucketVal === 'number' && typeof prevBucketVal === 'number'
            ? latestBucketVal - prevBucketVal
            : null
      }
    };
  }, [history, range, activeMetric.key, isEnMode]);

  const width = 720;
  const height = 240;
  const pad = { top: 20, right: 20, bottom: 32, left: 40 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const { slotCoords, scoredPoints, polylinePath, areaPath } = useMemo(() => {
    const xStep = slots.length > 1 ? plotW / (slots.length - 1) : 0;

    const allCoords = slots.map((slot, idx) => {
      const rawVal = slot[activeMetric.key];
      const hasValue = typeof rawVal === 'number' && !Number.isNaN(rawVal);
      const val = hasValue ? Math.max(0, Math.min(100, rawVal)) : null;
      const x = pad.left + (slots.length > 1 ? idx * xStep : plotW / 2);
      const y = hasValue ? pad.top + plotH - (val / 100) * plotH : null;
      return { ...slot, x, y, val, hasValue };
    });

    const pts = allCoords.filter((c) => c.hasValue);
    const line = pts
      .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(' ');
    const area =
      pts.length > 1
        ? `${line} L ${pts[pts.length - 1].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`
        : '';

    return {
      slotCoords: allCoords,
      scoredPoints: pts,
      polylinePath: line,
      areaPath: area
    };
  }, [slots, activeMetric.key, pad.left, pad.top, plotH, plotW]);

  const yTicks = [0, 25, 50, 75, 100];
  const labelStep = range === 'month' ? 5 : 1;
  const hoveredPoint =
    hoveredSlotIdx !== null
      ? slotCoords.find((c) => c.slotIdx === hoveredSlotIdx && c.hasValue) || null
      : null;

  if (loading) {
    return (
      <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="h-5 w-48 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
          <div className="h-8 w-44 bg-gray-100 dark:bg-gray-700/60 rounded-xl animate-pulse" />
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 bg-gray-100 dark:bg-gray-900/50 rounded-xl animate-pulse" />
          ))}
        </div>
        <div className="h-56 w-full bg-gray-100/80 dark:bg-gray-900/50 rounded-xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs p-4 sm:p-5 space-y-4">
      {/* TẦNG 1: Header tiêu đề + Bộ lọc Tuần / Tháng / Năm */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-800/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-gray-900 dark:text-white leading-tight">
              {text('Thống kê điểm phát âm', 'Pronunciation Statistics')}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {isEnMode ? activeRangeCfg.subtitleEn : activeRangeCfg.subtitleVi}
              {rangeSummary.sessionCount > 0 && (
                <>
                  {' '}•{' '}
                  {text(
                    `${rangeSummary.sessionCount} phiên đã chấm`,
                    `${rangeSummary.sessionCount} assessed`
                  )}
                </>
              )}
            </p>
          </div>
        </div>

        {/* Chuyển đổi Tuần / Tháng / Năm */}
        <div
          role="tablist"
          aria-label={text('Chọn khoảng thời gian', 'Select timeframe')}
          className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-gray-900/80 border border-slate-200/80 dark:border-gray-700"
        >
          {RANGE_OPTIONS.map((opt) => {
            const isActive = opt.key === range;
            return (
              <button
                key={opt.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setRange(opt.key);
                  setHoveredSlotIdx(null);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  isActive
                    ? 'bg-white dark:bg-gray-800 text-emerald-700 dark:text-emerald-300 shadow-xs'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
                }`}
              >
                {isEnMode ? opt.labelEn : opt.labelVi}
              </button>
            );
          })}
        </div>
      </div>

      {/* TẦNG 2: 3 thẻ KPI tóm tắt + Thanh chọn chỉ số */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-xl bg-slate-50/90 dark:bg-gray-900/50 border border-slate-200/70 dark:border-gray-700/70 px-3 py-2.5">
          <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
            {text('Điểm trung bình', 'Average')}
          </p>
          <div className="mt-1 flex items-center gap-1.5 flex-wrap">
            <span className="text-base sm:text-lg font-black text-gray-900 dark:text-white leading-none">
              {typeof rangeSummary.averageScore === 'number'
                ? `${rangeSummary.averageScore}/100`
                : '—'}
            </span>
            {typeof rangeSummary.trendDelta === 'number' && (
              <span
                className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                  rangeSummary.trendDelta > 0
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : rangeSummary.trendDelta < 0
                    ? 'bg-rose-100 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400'
                    : 'bg-gray-200 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
                }`}
              >
                {rangeSummary.trendDelta > 0 ? (
                  <TrendingUp className="w-3 h-3" />
                ) : rangeSummary.trendDelta < 0 ? (
                  <TrendingDown className="w-3 h-3" />
                ) : (
                  <Minus className="w-3 h-3" />
                )}
                <span>
                  {rangeSummary.trendDelta > 0
                    ? `+${rangeSummary.trendDelta}`
                    : rangeSummary.trendDelta}
                </span>
              </span>
            )}
          </div>
        </div>

        <div className="rounded-xl bg-slate-50/90 dark:bg-gray-900/50 border border-slate-200/70 dark:border-gray-700/70 px-3 py-2.5">
          <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
            {text('Điểm cao nhất', 'Best Score')}
          </p>
          <div className="mt-1 text-base sm:text-lg font-black text-emerald-700 dark:text-emerald-400 leading-none">
            {typeof rangeSummary.bestScore === 'number'
              ? `${rangeSummary.bestScore}/100`
              : '—'}
          </div>
        </div>

        <div className="rounded-xl bg-slate-50/90 dark:bg-gray-900/50 border border-slate-200/70 dark:border-gray-700/70 px-3 py-2.5">
          <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
            {text('Phiên đã chấm', 'Assessed')}
          </p>
          <div className="mt-1 text-base sm:text-lg font-black text-gray-900 dark:text-white leading-none">
            {rangeSummary.sessionCount}
          </div>
        </div>
      </div>

      {scoredPoints.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {availableMetrics.map((metric) => {
              const isActive = metric.key === activeMetric.key;
              return (
                <button
                  key={metric.key}
                  type="button"
                  onClick={() => {
                    setSelectedMetric(metric.key);
                    setHoveredSlotIdx(null);
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${
                    isActive
                      ? 'text-white border-transparent shadow-xs'
                      : 'bg-gray-50 dark:bg-gray-900/60 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700/60'
                  }`}
                  style={isActive ? { backgroundColor: metric.color } : undefined}
                >
                  {isEnMode ? metric.labelEn : metric.labelVi}
                </button>
              );
            })}
          </div>
          <span className="text-[11px] font-medium text-gray-400 dark:text-gray-500">
            {text('Thang điểm 0–100', 'Scale 0–100')}
          </span>
        </div>
      )}

      {/* TẦNG 3: Biểu đồ đường SVG hoặc trạng thái trống */}
      {scoredPoints.length > 0 ? (
        <div
          className="relative w-full pt-1"
          onMouseLeave={() => setHoveredSlotIdx(null)}
        >
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-56 sm:h-60 overflow-visible select-none"
            role="img"
            aria-label={text('Biểu đồ đường điểm phát âm', 'Pronunciation score line chart')}
          >
            <defs>
              <linearGradient id="profilePronAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={activeMetric.color} stopOpacity="0.2" />
                <stop offset="100%" stopColor={activeMetric.color} stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {/* Lưới ngang & nhãn trục Y */}
            {yTicks.map((tickVal) => {
              const y = pad.top + plotH - (tickVal / 100) * plotH;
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
                    {tickVal}
                  </text>
                </g>
              );
            })}

            {/* Đường tham chiếu ngang khi mới có 1 điểm có dữ liệu */}
            {scoredPoints.length === 1 && (
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={scoredPoints[0].y}
                y2={scoredPoints[0].y}
                stroke={activeMetric.color}
                strokeOpacity="0.35"
                strokeWidth="2"
                strokeDasharray="5 5"
              />
            )}

            {/* Vùng tô dưới đường */}
            {areaPath && <path d={areaPath} fill="url(#profilePronAreaGrad)" />}

            {/* Đường nối các mốc thời gian có dữ liệu */}
            {scoredPoints.length > 1 && (
              <path
                d={polylinePath}
                fill="none"
                stroke={activeMetric.color}
                strokeWidth="2.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Nhãn trục X theo lịch + Điểm dữ liệu */}
            {slotCoords.map((slot) => {
              const showLabel =
                slot.slotIdx === 0 ||
                slot.slotIdx === slotCoords.length - 1 ||
                slot.slotIdx % labelStep === 0;
              const isHovered = hoveredSlotIdx === slot.slotIdx;

              return (
                <g key={slot.key}>
                  {showLabel && (
                    <text
                      x={slot.x}
                      y={height - 8}
                      textAnchor="middle"
                      className="fill-gray-400 dark:fill-gray-500 text-[11px]"
                    >
                      {slot.label}
                    </text>
                  )}

                  {slot.hasValue && isHovered && (
                    <line
                      x1={slot.x}
                      x2={slot.x}
                      y1={pad.top}
                      y2={pad.top + plotH}
                      stroke={activeMetric.color}
                      strokeWidth="1.25"
                      strokeDasharray="3 3"
                    />
                  )}

                  {slot.hasValue && (
                    <>
                      <circle
                        cx={slot.x}
                        cy={slot.y}
                        r={isHovered ? 6 : 4.25}
                        fill="#ffffff"
                        stroke={activeMetric.color}
                        strokeWidth={isHovered ? 3 : 2.5}
                        className="transition-all duration-150"
                      />
                      <circle
                        cx={slot.x}
                        cy={slot.y}
                        r={18}
                        fill="transparent"
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredSlotIdx(slot.slotIdx)}
                        onClick={() => setHoveredSlotIdx(slot.slotIdx)}
                      />
                    </>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Tooltip chi tiết khi hover hoặc chạm vào điểm */}
          {hoveredPoint && (
            <div
              className="absolute z-10 pointer-events-none -translate-x-1/2 -translate-y-full px-3 py-2 rounded-xl bg-gray-900 dark:bg-gray-950 text-white text-[11px] shadow-lg border border-white/10 whitespace-nowrap space-y-1"
              style={{
                left: `${Math.min(82, Math.max(18, (hoveredPoint.x / width) * 100))}%`,
                top: `${Math.max(14, ((hoveredPoint.y - 10) / height) * 100)}%`
              }}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-bold text-white">{hoveredPoint.tooltipTitle}</span>
                <span className="text-gray-400">
                  {text(`${hoveredPoint.count} phiên`, `${hoveredPoint.count} sessions`)}
                </span>
              </div>
              <div className="font-extrabold text-emerald-300">
                {isEnMode ? activeMetric.labelEn : activeMetric.labelVi}: {hoveredPoint.val}/100
              </div>
              <div className="text-[10px] text-gray-300 flex items-center gap-2">
                {typeof hoveredPoint.accuracyScore === 'number' && (
                  <span>
                    {text('CX', 'Acc')}: {hoveredPoint.accuracyScore}
                  </span>
                )}
                {typeof hoveredPoint.fluencyScore === 'number' && (
                  <span>
                    {text('TC', 'Flu')}: {hoveredPoint.fluencyScore}
                  </span>
                )}
                {typeof hoveredPoint.prosodyScore === 'number' && (
                  <span>
                    {text('NĐ', 'Pro')}: {hoveredPoint.prosodyScore}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      ) : history.length > 0 ? (
        <div className="rounded-xl bg-slate-50 dark:bg-gray-900/50 border border-dashed border-gray-200 dark:border-gray-700 p-6 text-center space-y-3">
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            {text(
              `Không có dữ liệu chấm điểm phát âm trong ${activeRangeCfg.subtitleVi.toLowerCase()}.`,
              `No scored pronunciation sessions in the ${activeRangeCfg.subtitleEn.toLowerCase()}.`
            )}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {range !== 'month' && (
              <button
                type="button"
                onClick={() => setRange('month')}
                className="px-3.5 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs font-bold text-gray-700 dark:text-gray-200 hover:border-emerald-500 hover:text-emerald-600 transition cursor-pointer"
              >
                {text('Xem theo Tháng', 'View Month')}
              </button>
            )}
            {range !== 'year' && (
              <button
                type="button"
                onClick={() => setRange('year')}
                className="px-3.5 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs font-bold text-gray-700 dark:text-gray-200 hover:border-emerald-500 hover:text-emerald-600 transition cursor-pointer"
              >
                {text('Xem theo Năm', 'View Year')}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-xl bg-slate-50 dark:bg-gray-900/50 border border-dashed border-gray-200 dark:border-gray-700 p-6 text-center space-y-2.5">
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            {text(
              'Hãy luyện hội thoại bằng giọng nói để hệ thống chấm điểm và vẽ biểu đồ tiến bộ phát âm của bạn.',
              'Practice voice conversations so the system can score your speech and chart your pronunciation progress.'
            )}
          </p>
          <Link
            to="/scenarios"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
          >
            <span>{text('Luyện hội thoại ngay', 'Start practicing')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
