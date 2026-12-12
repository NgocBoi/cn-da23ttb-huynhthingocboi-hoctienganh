import React, { useEffect, useState, useCallback } from 'react';
import {
  Pencil,
  Save,
  RefreshCw,
  CheckCircle2,
  Users,
  X
} from 'lucide-react';
import AdminShell from '../../components/layout/AdminShell';
import {
  getAdminOnboardingConfigApi,
  updateAdminOnboardingConfigApi,
  getAdminOnboardingAnalyticsApi
} from '../../services/adminService';

const formatDateTime = (val) => {
  if (!val) return '';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

function DistributionCard({
  title,
  subtitle,
  rows = [],
  accentClass = 'from-emerald-500 to-teal-500'
}) {
  return (
    <div className="p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs">
      <div className="mb-3.5">
        <h3 className="text-sm font-extrabold text-gray-900 dark:text-white">{title}</h3>
        {subtitle && (
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{subtitle}</p>
        )}
      </div>

      {rows.length === 0 ? (
        <p className="text-xs text-gray-400 py-4">Chưa có dữ liệu phản hồi.</p>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => (
            <div key={r.id}>
              <div className="flex items-center justify-between text-xs mb-1 gap-2">
                <span className="font-semibold text-gray-700 dark:text-gray-200 truncate">
                  {r.icon ? `${r.icon} ` : ''}
                  {r.label}
                </span>
                <span className="font-bold text-gray-500 dark:text-gray-400 shrink-0">
                  {r.count} ({r.percentage}%)
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${accentClass} transition-all`}
                  style={{ width: `${Math.min(100, r.percentage)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminOnboardingSurveyPage() {
  const [analytics, setAnalytics] = useState(null);
  const [config, setConfig] = useState(null);
  const [draftConfig, setDraftConfig] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [anaRes, cfgRes] = await Promise.all([
        getAdminOnboardingAnalyticsApi(),
        getAdminOnboardingConfigApi()
      ]);
      setAnalytics(anaRes.data);
      setConfig(cfgRes.data.config);
    } catch (err) {
      setError(err.message || 'Không thể tải dữ liệu khảo sát Onboarding.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenEditModal = () => {
    if (!config) return;
    setDraftConfig(JSON.parse(JSON.stringify(config)));
    setError('');
    setNotice('');
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    if (saving) return;
    setIsEditModalOpen(false);
    setDraftConfig(null);
  };

  const updateQuestionField = (qIdx, field, value) => {
    setDraftConfig((prev) => {
      if (!prev) return prev;
      const nextQ = [...(prev.questions || [])];
      nextQ[qIdx] = { ...nextQ[qIdx], [field]: value };
      return { ...prev, questions: nextQ };
    });
  };

  const updateOptionField = (qIdx, optIdx, field, value) => {
    setDraftConfig((prev) => {
      if (!prev) return prev;
      const nextQ = [...(prev.questions || [])];
      const nextOpts = [...(nextQ[qIdx].options || [])];
      nextOpts[optIdx] = { ...nextOpts[optIdx], [field]: value };
      nextQ[qIdx] = { ...nextQ[qIdx], options: nextOpts };
      return { ...prev, questions: nextQ };
    });
  };

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    if (!draftConfig) return;
    try {
      setSaving(true);
      setError('');
      setNotice('');
      const res = await updateAdminOnboardingConfigApi({
        questions: draftConfig.questions
      });
      setConfig(res.data.config);
      setIsEditModalOpen(false);
      setDraftConfig(null);
      setNotice(`Đã cập nhật nội dung câu hỏi khảo sát (v${res.data.config?.version}).`);
    } catch (err) {
      setError(err.message || 'Không thể lưu thay đổi câu hỏi khảo sát.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell>
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          {analytics && (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 text-xs font-bold text-gray-700 dark:text-gray-200 shadow-xs">
              <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>
                Đã khảo sát:{' '}
                <strong className="text-gray-900 dark:text-white">
                  {analytics.summary.surveyedCount} / {analytics.summary.totalLearners}
                </strong>{' '}
                học viên ({analytics.summary.completionRate}%)
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleOpenEditModal}
            disabled={loading || !config}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition cursor-pointer disabled:opacity-50"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Chỉnh sửa câu hỏi</span>
          </button>

          <button
            type="button"
            onClick={fetchData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-200 hover:border-emerald-500 transition cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-medium text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {notice && (
        <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-medium text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-44 rounded-2xl bg-white dark:bg-gray-800 animate-pulse" />
          ))}
        </div>
      ) : (
        analytics && (
          <div className="space-y-6">
            {/* Thống kê tỷ lệ % lựa chọn của học viên (Progress bar ngang) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <DistributionCard
                title="1. Mục tiêu học tập"
                subtitle="Tỷ lệ mục tiêu chính học viên lựa chọn"
                rows={analytics.distributions.learningGoals}
              />
              <DistributionCard
                title="2. Kỹ năng muốn ưu tiên cải thiện"
                subtitle="Tỷ lệ kỹ năng học viên muốn tập trung (chọn tối đa 2)"
                rows={analytics.distributions.focusSkills}
                accentClass="from-blue-500 to-indigo-500"
              />
              <DistributionCard
                title="3. Chủ đề yêu thích"
                subtitle="Gợi ý ưu tiên biên tập nội dung tình huống mới"
                rows={analytics.distributions.favoriteTopics}
                accentClass="from-amber-500 to-orange-500"
              />
              <DistributionCard
                title="4. Tự đánh giá khả năng hiện tại"
                subtitle="Phân bổ mức khởi đầu của học viên"
                rows={analytics.distributions.selfAssessedLevels}
                accentClass="from-violet-500 to-purple-500"
              />
            </div>

            <DistributionCard
              title="5. Thời gian cam kết luyện tập mỗi ngày"
              subtitle="Mục tiêu thời lượng học mỗi ngày của học viên"
              rows={analytics.distributions.dailyGoalMinutes}
            />

            {/* Phản hồi khảo sát gần đây */}
            <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 overflow-hidden shadow-xs">
              <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700">
                <h3 className="text-sm font-extrabold text-gray-900 dark:text-white">
                  Phản hồi khảo sát gần đây
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-900/40 text-[11px] font-bold uppercase text-gray-500">
                      <th className="py-3 px-4">Học viên</th>
                      <th className="py-3 px-3">Mục tiêu &amp; Thời gian</th>
                      <th className="py-3 px-3">Chủ đề yêu thích</th>
                      <th className="py-3 px-3">Mức khởi đầu</th>
                      <th className="py-3 px-4">Thời điểm</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                    {analytics.recentResponses.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-10 text-center text-gray-400">
                          Chưa có học viên nào hoàn thành khảo sát.
                        </td>
                      </tr>
                    ) : (
                      analytics.recentResponses.map((r) => (
                        <tr key={r._id}>
                          <td className="py-3 px-4">
                            <p className="font-bold text-gray-900 dark:text-white">{r.fullName}</p>
                            <p className="text-[11px] text-gray-400">{r.email}</p>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <span className="font-bold text-gray-800 dark:text-gray-200">
                              {r.learningGoal}
                            </span>
                            <span className="text-emerald-600 dark:text-emerald-400 font-bold ml-1.5">
                              • {r.dailyGoalMinutes}p/ngày
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <div className="flex flex-wrap gap-1">
                              {r.favoriteTopics.map((tp, idx) => (
                                <span
                                  key={idx}
                                  className="px-2 py-0.5 rounded-md bg-gray-100 dark:bg-gray-700 text-[11px] font-semibold"
                                >
                                  {tp}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-bold mr-1.5">
                              {r.startingDifficulty}
                            </span>
                            <span className="text-gray-500">{r.selfAssessedLevel}</span>
                          </td>
                          <td className="py-3 px-4 text-gray-400 whitespace-nowrap">
                            {formatDateTime(r.completedAt)}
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

      {/* Modal Chỉnh sửa câu hỏi khảo sát (chỉ mở khi Admin bấm nút góc trên) */}
      {isEditModalOpen && draftConfig && (
        <div
          onClick={handleCloseEditModal}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[90vh] rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-black text-gray-900 dark:text-white">
                  Chỉnh sửa nội dung câu hỏi khảo sát (v{draftConfig.version || 1})
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Chỉnh sửa tiêu đề và nhãn hiển thị; mã định danh phương án được giữ cố định để bảo toàn thống kê.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCloseEditModal}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
                aria-label="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveConfig} className="flex flex-col flex-1 min-h-0">
              <div className="p-5 space-y-4 overflow-y-auto flex-1">
                {(draftConfig.questions || []).map((q, qIdx) => (
                  <div
                    key={q.key}
                    className="p-4 rounded-xl bg-gray-50/70 dark:bg-gray-900/50 border border-gray-200/80 dark:border-gray-700 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-black">
                        Câu {qIdx + 1}
                      </span>
                      <span className="text-[11px] text-gray-500">
                        {q.selectionMode === 'multi'
                          ? `Chọn nhiều (tối đa ${q.maxSelect})`
                          : 'Chọn 1'}
                      </span>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 mb-1">
                        Câu hỏi hiển thị *
                      </label>
                      <input
                        type="text"
                        required
                        value={q.title || ''}
                        onChange={(e) => updateQuestionField(qIdx, 'title', e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm font-semibold outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div className="space-y-2">
                      {(q.options || []).map((opt, optIdx) => (
                        <div
                          key={`${opt.id}-${optIdx}`}
                          className="p-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-xs"
                        >
                          <input
                            type="text"
                            value={opt.icon || ''}
                            onChange={(e) => updateOptionField(qIdx, optIdx, 'icon', e.target.value)}
                            placeholder="Icon"
                            className="sm:col-span-1 px-2 py-1.5 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-center"
                          />
                          <input
                            type="text"
                            required
                            value={opt.label || ''}
                            onChange={(e) => updateOptionField(qIdx, optIdx, 'label', e.target.value)}
                            placeholder="Nhãn lựa chọn *"
                            className="sm:col-span-4 px-2.5 py-1.5 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 font-bold"
                          />
                          <input
                            type="text"
                            value={opt.description || ''}
                            onChange={(e) =>
                              updateOptionField(qIdx, optIdx, 'description', e.target.value)
                            }
                            placeholder="Mô tả"
                            className="sm:col-span-5 px-2.5 py-1.5 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700"
                          />
                          <label className="sm:col-span-2 inline-flex items-center justify-end gap-1.5 cursor-pointer text-gray-600 dark:text-gray-300">
                            <input
                              type="checkbox"
                              checked={opt.isActive !== false}
                              onChange={(e) =>
                                updateOptionField(qIdx, optIdx, 'isActive', e.target.checked)
                              }
                              className="accent-emerald-600"
                            />
                            <span>Hiện</span>
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="px-5 py-3.5 border-t border-gray-100 dark:border-gray-700 flex items-center justify-end gap-2 bg-gray-50/70 dark:bg-gray-900/40">
                <button
                  type="button"
                  onClick={handleCloseEditModal}
                  disabled={saving}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-200/70 dark:hover:bg-gray-700 transition cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saving ? 'Đang lưu...' : 'Lưu thay đổi'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
