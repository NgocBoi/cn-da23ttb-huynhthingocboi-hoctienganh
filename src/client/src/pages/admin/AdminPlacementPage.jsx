import React, { useEffect, useState, useCallback } from 'react';
import {
  Plus,
  Search,
  Eye,
  Edit3,
  Trash2,
  CheckCircle2,
  Archive,
  Volume2,
  Save,
  Sliders,
  History,
  FileCheck2,
  ChevronLeft,
  ChevronRight,
  X,
  AlertTriangle
} from 'lucide-react';
import AdminShell from '../../components/layout/AdminShell';
import {
  getAdminPlacementQuestionsApi,
  createAdminPlacementQuestionApi,
  updateAdminPlacementQuestionApi,
  updateAdminPlacementQuestionStatusApi,
  deleteAdminPlacementQuestionApi,
  getAdminPlacementConfigApi,
  updateAdminPlacementConfigApi,
  getAdminPlacementAttemptsApi,
  getAdminPlacementAttemptDetailApi
} from '../../services/adminService';

const PART_LABELS = {
  1: 'Phần 1: Từ vựng & Ngữ pháp',
  2: 'Phần 2: Nghe hiểu',
  3: 'Phần 3: Kỹ năng Nói'
};

const SKILL_LABELS = {
  vocabulary: 'Vocabulary',
  grammar: 'Grammar',
  reading: 'Reading',
  listening: 'Listening',
  speaking: 'Speaking'
};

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

const EMPTY_QUESTION_FORM = {
  part: 1,
  skill: 'grammar',
  cefrLevel: 'A2',
  status: 'draft',
  order: 0,
  questionText: '',
  audioText: '',
  contextPrompt: '',
  explanation: '',
  options: [
    { id: 'A', text: '' },
    { id: 'B', text: '' },
    { id: 'C', text: '' },
    { id: 'D', text: '' }
  ],
  correctOptionId: 'A'
};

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

const speakPreviewAudio = (text) => {
  if (!text || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
};

export default function AdminPlacementPage() {
  const [activeTab, setActiveTab] = useState('questions');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Tab 1: Question Bank state
  const [questions, setQuestions] = useState([]);
  const [counts, setCounts] = useState({
    total: 0,
    published: 0,
    draft: 0,
    archived: 0,
    publishedByPart: { part1: 0, part2: 0, part3: 0 }
  });
  const [qPagination, setQPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [qLoading, setQLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [partFilter, setPartFilter] = useState('');
  const [cefrFilter, setCefrFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [qPage, setQPage] = useState(1);

  // Preview Modal
  const [previewTarget, setPreviewTarget] = useState(null);

  // Create / Edit Modal
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingTarget, setEditingTarget] = useState(null);
  const [qForm, setQForm] = useState(EMPTY_QUESTION_FORM);
  const [qSaving, setQSaving] = useState(false);
  const [qModalError, setQModalError] = useState('');

  // Tab 2: Config state
  const [configLoading, setConfigLoading] = useState(false);
  const [configSaving, setConfigSaving] = useState(false);
  const [configData, setConfigData] = useState(null);
  const [publishedInventory, setPublishedInventory] = useState({ part1: 0, part2: 0, part3: 0 });

  // Tab 3: Attempts state
  const [attempts, setAttempts] = useState([]);
  const [aPagination, setAPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [aLoading, setALoading] = useState(false);
  const [aSearchInput, setASearchInput] = useState('');
  const [aSearchQuery, setASearchQuery] = useState('');
  const [aLevelFilter, setALevelFilter] = useState('');
  const [aPage, setAPage] = useState(1);
  const [attemptSnapshot, setAttemptSnapshot] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setQPage(1);
      setSearchQuery(searchInput.trim());
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    const t = setTimeout(() => {
      setAPage(1);
      setASearchQuery(aSearchInput.trim());
    }, 300);
    return () => clearTimeout(t);
  }, [aSearchInput]);

  const fetchQuestions = useCallback(async () => {
    try {
      setQLoading(true);
      setError('');
      const res = await getAdminPlacementQuestionsApi({
        page: qPage,
        limit: 15,
        search: searchQuery,
        part: partFilter,
        cefrLevel: cefrFilter,
        status: statusFilter
      });
      setQuestions(res.data.items || []);
      setQPagination(res.data.pagination || { page: 1, limit: 15, total: 0, totalPages: 1 });
      if (res.data.counts) setCounts(res.data.counts);
    } catch (err) {
      setError(err.message || 'Không thể tải ngân hàng câu hỏi.');
    } finally {
      setQLoading(false);
    }
  }, [qPage, searchQuery, partFilter, cefrFilter, statusFilter]);

  const fetchConfig = useCallback(async () => {
    try {
      setConfigLoading(true);
      setError('');
      const res = await getAdminPlacementConfigApi();
      setConfigData(res.data.config);
      setPublishedInventory(res.data.publishedInventory || { part1: 0, part2: 0, part3: 0 });
    } catch (err) {
      setError(err.message || 'Không thể tải cấu hình Placement Test.');
    } finally {
      setConfigLoading(false);
    }
  }, []);

  const fetchAttempts = useCallback(async () => {
    try {
      setALoading(true);
      setError('');
      const res = await getAdminPlacementAttemptsApi({
        page: aPage,
        limit: 15,
        search: aSearchQuery,
        estimatedLevel: aLevelFilter
      });
      setAttempts(res.data.items || []);
      setAPagination(res.data.pagination || { page: 1, limit: 15, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Không thể tải lịch sử làm bài.');
    } finally {
      setALoading(false);
    }
  }, [aPage, aSearchQuery, aLevelFilter]);

  useEffect(() => {
    if (activeTab === 'questions') fetchQuestions();
    else if (activeTab === 'config') fetchConfig();
    else if (activeTab === 'attempts') fetchAttempts();
  }, [activeTab, fetchQuestions, fetchConfig, fetchAttempts]);

  const openCreateModal = () => {
    setEditingTarget(null);
    setQForm(EMPTY_QUESTION_FORM);
    setQModalError('');
    setEditorOpen(true);
  };

  const openEditModal = (q) => {
    setEditingTarget(q);
    const paddedOptions = ['A', 'B', 'C', 'D'].map((letter, idx) => {
      const found = q.options?.[idx] || q.options?.find((o) => o.id === letter);
      return { id: letter, text: found?.text || '' };
    });
    setQForm({
      part: q.part || 1,
      skill: q.skill || 'grammar',
      cefrLevel: q.cefrLevel || 'A2',
      status: q.status || 'published',
      order: q.order || 1,
      questionText: q.questionText || '',
      audioText: q.audioText || '',
      contextPrompt: q.contextPrompt || '',
      explanation: q.explanation || '',
      options: paddedOptions,
      correctOptionId: q.correctOptionId || 'A'
    });
    setQModalError('');
    setEditorOpen(true);
  };

  const handleSaveQuestion = async (e) => {
    e.preventDefault();
    try {
      setQSaving(true);
      setQModalError('');
      setNotice('');

      const payload = {
        part: Number(qForm.part),
        skill: qForm.skill,
        cefrLevel: qForm.cefrLevel,
        status: qForm.status,
        order: Number(qForm.order) || undefined,
        questionText: qForm.questionText,
        audioText: qForm.audioText,
        contextPrompt: qForm.contextPrompt,
        explanation: qForm.explanation,
        options:
          Number(qForm.part) === 3
            ? []
            : qForm.options.filter((o) => o.text && o.text.trim()),
        correctOptionId: Number(qForm.part) === 3 ? '' : qForm.correctOptionId
      };

      if (editingTarget) {
        const res = await updateAdminPlacementQuestionApi(editingTarget._id, payload);
        if (res.data.createdNewVersion) {
          setNotice(
            `Đã tạo phiên bản mới v${res.data.question?.version} và lưu trữ phiên bản cũ để bảo toàn dữ liệu bài thi của học viên.`
          );
        } else {
          setNotice('Đã cập nhật câu hỏi thành công.');
        }
      } else {
        await createAdminPlacementQuestionApi(payload);
        setNotice('Đã tạo câu hỏi mới thành công.');
      }

      setEditorOpen(false);
      await fetchQuestions();
    } catch (err) {
      setQModalError(err.message || 'Không thể lưu câu hỏi.');
    } finally {
      setQSaving(false);
    }
  };

  const handleQuickStatus = async (q, nextStatus) => {
    try {
      setError('');
      await updateAdminPlacementQuestionStatusApi(q._id, nextStatus);
      await fetchQuestions();
    } catch (err) {
      setError(err.message || 'Không thể đổi trạng thái câu hỏi.');
    }
  };

  const handleDeleteQuestion = async (q) => {
    if (q.attemptsCount > 0) {
      setError(
        `Câu hỏi đã xuất hiện trong ${q.attemptsCount} lượt làm bài. Hãy chuyển sang "Lưu trữ" thay vì xóa.`
      );
      return;
    }
    if (!window.confirm('Bạn có chắc muốn xóa vĩnh viễn câu hỏi này?')) return;
    try {
      setError('');
      await deleteAdminPlacementQuestionApi(q._id);
      await fetchQuestions();
    } catch (err) {
      setError(err.message || 'Không thể xóa câu hỏi.');
    }
  };

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    if (!configData) return;
    try {
      setConfigSaving(true);
      setError('');
      setNotice('');
      const res = await updateAdminPlacementConfigApi(configData);
      setConfigData(res.data.config);
      setPublishedInventory(res.data.publishedInventory || publishedInventory);
      setNotice(`Đã lưu cấu hình kiểm tra đầu vào (Phiên bản v${res.data.config?.version}).`);
    } catch (err) {
      setError(err.message || 'Không thể lưu cấu hình.');
    } finally {
      setConfigSaving(false);
    }
  };

  const handleOpenAttemptSnapshot = async (attemptId) => {
    try {
      setError('');
      const res = await getAdminPlacementAttemptDetailApi(attemptId);
      setAttemptSnapshot(res.data.attempt);
    } catch (err) {
      setError(err.message || 'Không thể tải chi tiết bài làm.');
    }
  };

  return (
    <AdminShell
      title="04. Quản lý Kiểm tra đầu vào (Placement Test)"
      subtitle="Quản lý ngân hàng câu hỏi theo kỹ năng/CEFR, cấu hình phân bổ & chấm điểm A1–C1 và lịch sử làm bài"
    >
      {/* Top Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          type="button"
          onClick={() => {
            setNotice('');
            setActiveTab('questions');
          }}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === 'questions'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'
          }`}
        >
          <FileCheck2 className="w-4 h-4" />
          <span>Ngân hàng câu hỏi ({counts.total})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setNotice('');
            setActiveTab('config');
          }}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === 'config'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Cấu hình đề & Chấm điểm</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setNotice('');
            setActiveTab('attempts');
          }}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === 'attempts'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Lịch sử làm bài (Snapshot)</span>
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-medium text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {notice && (
        <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          {notice}
        </div>
      )}

      {/* TAB 1: QUESTION BANK */}
      {activeTab === 'questions' && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
            <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80">
              <p className="text-xs font-semibold text-gray-500">Tổng câu hỏi</p>
              <p className="text-2xl font-black mt-1">{counts.total}</p>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80">
              <p className="text-xs font-semibold text-gray-500">Đã xuất bản</p>
              <p className="text-2xl font-black text-emerald-600 mt-1">{counts.published}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">
                P1: {counts.publishedByPart?.part1 || 0} • P2: {counts.publishedByPart?.part2 || 0} • P3:{' '}
                {counts.publishedByPart?.part3 || 0}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80">
              <p className="text-xs font-semibold text-gray-500">Bản nháp</p>
              <p className="text-2xl font-black text-amber-600 mt-1">{counts.draft}</p>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80">
              <p className="text-xs font-semibold text-gray-500">Lưu trữ</p>
              <p className="text-2xl font-black text-gray-500 mt-1">{counts.archived}</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 mb-5 flex flex-col xl:flex-row gap-3 justify-between">
            <div className="flex flex-col lg:flex-row gap-3 flex-1">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Tìm theo nội dung câu hỏi hoặc lời thoại..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-sm outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <select
                  value={partFilter}
                  onChange={(e) => {
                    setQPage(1);
                    setPartFilter(e.target.value);
                  }}
                  className="px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-xs font-semibold outline-none"
                >
                  <option value="">Mọi phần thi</option>
                  <option value="1">Phần 1 (Từ vựng/Ngữ pháp)</option>
                  <option value="2">Phần 2 (Nghe hiểu)</option>
                  <option value="3">Phần 3 (Nói)</option>
                </select>

                <select
                  value={cefrFilter}
                  onChange={(e) => {
                    setQPage(1);
                    setCefrFilter(e.target.value);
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
                  value={statusFilter}
                  onChange={(e) => {
                    setQPage(1);
                    setStatusFilter(e.target.value);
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

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm câu hỏi</span>
            </button>
          </div>

          <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-900/40 text-[11px] font-bold uppercase text-gray-500">
                    <th className="py-3.5 px-4">Phần & Kỹ năng</th>
                    <th className="py-3.5 px-3">CEFR</th>
                    <th className="py-3.5 px-3">Nội dung câu hỏi</th>
                    <th className="py-3.5 px-3">Phiên bản & Lượt thi</th>
                    <th className="py-3.5 px-3">Trạng thái</th>
                    <th className="py-3.5 px-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                  {qLoading ? (
                    [...Array(5)].map((_, i) => (
                      <tr key={i}>
                        <td colSpan={6} className="p-4">
                          <div className="h-8 rounded-lg bg-gray-100 dark:bg-gray-700/60 animate-pulse" />
                        </td>
                      </tr>
                    ))
                  ) : questions.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-gray-400">
                        Chưa có câu hỏi nào phù hợp.
                      </td>
                    </tr>
                  ) : (
                    questions.map((q) => {
                      const badge = STATUS_BADGES[q.status] || STATUS_BADGES.published;
                      return (
                        <tr key={q._id} className="hover:bg-gray-50/70 dark:hover:bg-gray-700/30">
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <p className="font-bold text-gray-900 dark:text-white">
                              Phần {q.part}
                            </p>
                            <p className="text-[11px] text-gray-500">
                              {SKILL_LABELS[q.skill] || q.skill}
                            </p>
                          </td>
                          <td className="py-3.5 px-3 whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-bold">
                              {q.cefrLevel}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 max-w-md">
                            <p className="font-semibold text-gray-900 dark:text-white line-clamp-2">
                              {q.questionText}
                            </p>
                            {q.correctOptionId && (
                              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-0.5">
                                Đáp án đúng: <strong>{q.correctOptionId}</strong>
                              </p>
                            )}
                          </td>
                          <td className="py-3.5 px-3 whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-bold">
                              v{q.version || 1}
                            </span>
                            <span className="text-gray-500 ml-2">{q.attemptsCount} lượt thi</span>
                          </td>
                          <td className="py-3.5 px-3 whitespace-nowrap">
                            <span className={`px-2 py-1 rounded-lg font-bold ${badge.cls}`}>
                              {badge.label}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setPreviewTarget(q)}
                                className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:border-emerald-500 cursor-pointer"
                                title="Xem trước câu hỏi & đáp án"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditModal(q)}
                                className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:border-blue-500 cursor-pointer"
                                title="Chỉnh sửa (tự tạo phiên bản mới nếu đã dùng)"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              {q.status !== 'published' ? (
                                <button
                                  type="button"
                                  onClick={() => handleQuickStatus(q, 'published')}
                                  className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 cursor-pointer"
                                  title="Xuất bản câu hỏi"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleQuickStatus(q, 'archived')}
                                  className="p-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 cursor-pointer"
                                  title="Lưu trữ"
                                >
                                  <Archive className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={q.attemptsCount > 0}
                                onClick={() => handleDeleteQuestion(q)}
                                title={
                                  q.attemptsCount > 0
                                    ? 'Không thể xóa câu hỏi đã có học viên làm bài'
                                    : 'Xóa vĩnh viễn'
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

            <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between text-xs text-gray-500">
              <span>
                Trang <strong>{qPagination.page}</strong> / {qPagination.totalPages} ({qPagination.total} câu)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={qPagination.page <= 1}
                  onClick={() => setQPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={qPagination.page >= qPagination.totalPages}
                  onClick={() => setQPage((p) => p + 1)}
                  className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* TAB 2: PLACEMENT CONFIG */}
      {activeTab === 'config' && (
        <div className="max-w-4xl">
          {configLoading || !configData ? (
            <div className="h-72 rounded-2xl bg-white dark:bg-gray-800 animate-pulse" />
          ) : (
            <form onSubmit={handleSaveConfig} className="space-y-6">
              {/* Phân bổ câu hỏi */}
              <div className="p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-extrabold text-gray-900 dark:text-white">
                      1. Phân bổ số lượng câu hỏi mỗi bài thi
                    </h2>
                    <p className="text-xs text-gray-500">
                      Cấu hình hiện tại: Phiên bản v{configData.version || 1}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { key: 'part1Count', label: 'Phần 1: Từ vựng & Ngữ pháp', inv: publishedInventory.part1 },
                    { key: 'part2Count', label: 'Phần 2: Nghe hiểu', inv: publishedInventory.part2 },
                    { key: 'part3Count', label: 'Phần 3: Kỹ năng Nói', inv: publishedInventory.part3 }
                  ].map((item) => {
                    const val = configData.distribution?.[item.key] ?? 0;
                    const lack = val > item.inv;
                    return (
                      <div
                        key={item.key}
                        className="p-4 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700"
                      >
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2">
                          {item.label}
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={30}
                          value={val}
                          onChange={(e) =>
                            setConfigData((prev) => ({
                              ...prev,
                              distribution: {
                                ...prev.distribution,
                                [item.key]: Math.max(0, Number(e.target.value))
                              }
                            }))
                          }
                          className="w-full px-3 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm font-bold outline-none"
                        />
                        <p
                          className={`text-[11px] mt-1.5 font-semibold ${
                            lack ? 'text-amber-600' : 'text-gray-500'
                          }`}
                        >
                          Hiện có {item.inv} câu đã xuất bản
                          {lack ? ' (chưa đủ theo phân bổ)' : ''}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Chống lặp câu & Trọng số */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 space-y-4">
                  <h2 className="text-base font-extrabold text-gray-900 dark:text-white">
                    2. Chống lặp lại câu hỏi
                  </h2>
                  <label className="flex items-center gap-2.5 text-xs font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(configData.antiRepeat?.enabled)}
                      onChange={(e) =>
                        setConfigData((prev) => ({
                          ...prev,
                          antiRepeat: { ...prev.antiRepeat, enabled: e.target.checked }
                        }))
                      }
                      className="w-4 h-4 accent-emerald-600"
                    />
                    <span>Ưu tiên chọn câu hỏi chưa gặp khi học viên làm lại</span>
                  </label>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                      Số lượt thi gần nhất dùng để tránh lặp lại
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={configData.antiRepeat?.recentAttemptsWindow ?? 3}
                      onChange={(e) =>
                        setConfigData((prev) => ({
                          ...prev,
                          antiRepeat: {
                            ...prev.antiRepeat,
                            recentAttemptsWindow: Math.max(0, Math.min(20, Number(e.target.value)))
                          }
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-sm font-bold outline-none"
                    />
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 space-y-4">
                  <h2 className="text-base font-extrabold text-gray-900 dark:text-white">
                    3. Trọng số chấm điểm (%)
                  </h2>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                        Trắc nghiệm & Nghe (%)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={configData.scoringWeights?.objectiveWeight ?? 80}
                        onChange={(e) => {
                          const obj = Math.max(0, Math.min(100, Number(e.target.value)));
                          setConfigData((prev) => ({
                            ...prev,
                            scoringWeights: { objectiveWeight: obj, speakingWeight: 100 - obj }
                          }));
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-sm font-bold outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                        Kỹ năng Nói (%)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={configData.scoringWeights?.speakingWeight ?? 20}
                        onChange={(e) => {
                          const spk = Math.max(0, Math.min(100, Number(e.target.value)));
                          setConfigData((prev) => ({
                            ...prev,
                            scoringWeights: { objectiveWeight: 100 - spk, speakingWeight: spk }
                          }));
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-sm font-bold outline-none"
                      />
                    </div>
                  </div>
                  <p className="text-[11px] text-gray-400">
                    Tổng 2 trọng số luôn tự cân bằng bằng 100%.
                  </p>
                </div>
              </div>

              {/* Ngưỡng 5 mức A1-C1 */}
              <div className="p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 space-y-4">
                <div>
                  <h2 className="text-base font-extrabold text-gray-900 dark:text-white">
                    4. Ngưỡng phần trăm quy đổi 5 mức CEFR (A1 – C1)
                  </h2>
                  <p className="text-xs text-gray-500">
                    Điểm tối thiểu (%) để đạt từng cấp độ (tăng dần chặt: A1 &lt; A2 &lt; B1 &lt; B2 &lt; C1).
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {['A1', 'A2', 'B1', 'B2', 'C1'].map((lvl) => (
                    <div
                      key={lvl}
                      className="p-3.5 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700"
                    >
                      <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-black mb-2">
                        {lvl}
                      </span>
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-gray-500">&ge;</span>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={configData.cefrThresholds?.[lvl]?.minPercent ?? 0}
                          onChange={(e) => {
                            const val = Math.max(0, Math.min(100, Number(e.target.value)));
                            setConfigData((prev) => ({
                              ...prev,
                              cefrThresholds: {
                                ...prev.cefrThresholds,
                                [lvl]: { minPercent: val }
                              }
                            }));
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm font-bold outline-none"
                        />
                        <span className="text-xs text-gray-500">%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={configSaving}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-md transition cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  <span>{configSaving ? 'Đang lưu...' : 'Lưu cấu hình Placement'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* TAB 3: PLACEMENT ATTEMPTS */}
      {activeTab === 'attempts' && (
        <>
          <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 mb-5 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={aSearchInput}
                onChange={(e) => setASearchInput(e.target.value)}
                placeholder="Tìm theo tên hoặc email học viên..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-sm outline-none"
              />
            </div>

            <select
              value={aLevelFilter}
              onChange={(e) => {
                setAPage(1);
                setALevelFilter(e.target.value);
              }}
              className="px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-xs font-semibold outline-none"
            >
              <option value="">Mọi kết quả CEFR</option>
              <option value="A1">A1</option>
              <option value="A2">A2</option>
              <option value="B1">B1</option>
              <option value="B2">B2</option>
              <option value="C1">C1</option>
            </select>
          </div>

          <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-900/40 text-[11px] font-bold uppercase text-gray-500">
                    <th className="py-3.5 px-4">Thời gian</th>
                    <th className="py-3.5 px-3">Học viên</th>
                    <th className="py-3.5 px-3">Chi tiết điểm</th>
                    <th className="py-3.5 px-3">Tổng % / Kết quả</th>
                    <th className="py-3.5 px-4 text-right">Snapshot</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                  {aLoading ? (
                    [...Array(5)].map((_, i) => (
                      <tr key={i}>
                        <td colSpan={5} className="p-4">
                          <div className="h-8 rounded-lg bg-gray-100 dark:bg-gray-700/60 animate-pulse" />
                        </td>
                      </tr>
                    ))
                  ) : attempts.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-gray-400">
                        Chưa có lượt làm bài kiểm tra đầu vào nào.
                      </td>
                    </tr>
                  ) : (
                    attempts.map((a) => (
                      <tr key={a._id} className="hover:bg-gray-50/70 dark:hover:bg-gray-700/30">
                        <td className="py-3.5 px-4 text-gray-500 whitespace-nowrap">
                          {formatDateTime(a.completedAt)}
                        </td>
                        <td className="py-3.5 px-3">
                          <p className="font-bold text-gray-900 dark:text-white">
                            {a.userId?.fullName || 'Học viên'}
                          </p>
                          <p className="text-[11px] text-gray-400">{a.userId?.email}</p>
                        </td>
                        <td className="py-3.5 px-3 text-gray-600 dark:text-gray-300">
                          P1: <strong>{a.scores?.part1Correct}/{a.scores?.part1Total}</strong> • P2:{' '}
                          <strong>{a.scores?.part2Correct}/{a.scores?.part2Total}</strong> • Nói:{' '}
                          <strong>{a.scores?.speakingRating}</strong>
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <strong className="text-gray-900 dark:text-white mr-2">
                            {a.scores?.totalPercent ?? 0}%
                          </strong>
                          <span className="px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-bold">
                            {a.estimatedLevel}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleOpenAttemptSnapshot(a._id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 font-bold hover:border-emerald-500 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Xem bài làm</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between text-xs text-gray-500">
              <span>
                Trang <strong>{aPagination.page}</strong> / {aPagination.totalPages} ({aPagination.total} lượt)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={aPagination.page <= 1}
                  onClick={() => setAPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={aPagination.page >= aPagination.totalPages}
                  onClick={() => setAPage((p) => p + 1)}
                  className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* PREVIEW QUESTION MODAL */}
      {previewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-2xl p-6 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                  {previewTarget.cefrLevel} • v{previewTarget.version || 1}
                </span>
                <span className="text-xs font-bold text-gray-500">
                  {PART_LABELS[previewTarget.part]}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewTarget(null)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700">
              <p className="text-sm font-bold text-gray-900 dark:text-white">
                {previewTarget.questionText}
              </p>
              {previewTarget.audioText && (
                <div className="mt-3 p-3 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-start justify-between gap-3">
                  <p className="text-xs italic text-gray-600 dark:text-gray-300">
                    &quot;{previewTarget.audioText}&quot;
                  </p>
                  <button
                    type="button"
                    onClick={() => speakPreviewAudio(previewTarget.audioText)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-bold shrink-0 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Nghe thử</span>
                  </button>
                </div>
              )}
            </div>

            {previewTarget.options?.length > 0 && (
              <div className="space-y-2">
                {previewTarget.options.map((opt) => {
                  const isCorrect = opt.id === previewTarget.correctOptionId;
                  return (
                    <div
                      key={opt.id}
                      className={`p-3 rounded-xl border text-xs flex items-center justify-between ${
                        isCorrect
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-900 dark:text-emerald-200 font-bold'
                          : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                      }`}
                    >
                      <span>
                        <strong>{opt.id}.</strong> {opt.text}
                      </span>
                      {isCorrect && (
                        <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">
                          Đáp án đúng
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {previewTarget.contextPrompt && (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200">
                <strong>Gợi ý nói:</strong> {previewTarget.contextPrompt}
              </div>
            )}

            {previewTarget.explanation && (
              <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-xs text-blue-900 dark:text-blue-200">
                <strong>Giải thích đáp án:</strong> {previewTarget.explanation}
              </div>
            )}
          </div>
        </div>
      )}

      {/* CREATE / EDIT QUESTION MODAL */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-2xl p-6 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-gray-900 dark:text-white">
                {editingTarget
                  ? `Chỉnh sửa câu hỏi (v${editingTarget.version || 1})`
                  : 'Thêm câu hỏi Placement Test mới'}
              </h3>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {editingTarget?.attemptsCount > 0 && (
              <div className="mb-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-start gap-2 text-xs text-amber-900 dark:text-amber-200">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <span>
                  Câu hỏi này đã được sử dụng trong <strong>{editingTarget.attemptsCount}</strong> bài thi.
                  Nếu thay đổi nội dung hoặc đáp án, hệ thống sẽ tự lưu trữ bản v{editingTarget.version || 1} và
                  tạo phiên bản mới để bảo toàn kết quả cũ.
                </span>
              </div>
            )}

            <form onSubmit={handleSaveQuestion} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-bold mb-1">Phần thi</label>
                  <select
                    value={qForm.part}
                    onChange={(e) => {
                      const nextPart = Number(e.target.value);
                      setQForm((prev) => ({
                        ...prev,
                        part: nextPart,
                        skill: nextPart === 2 ? 'listening' : nextPart === 3 ? 'speaking' : 'grammar'
                      }));
                    }}
                    className="w-full px-2.5 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 font-semibold"
                  >
                    <option value={1}>Phần 1</option>
                    <option value={2}>Phần 2</option>
                    <option value={3}>Phần 3</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1">Kỹ năng</label>
                  <select
                    value={qForm.skill}
                    onChange={(e) => setQForm({ ...qForm, skill: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 font-semibold"
                  >
                    <option value="vocabulary">Vocabulary</option>
                    <option value="grammar">Grammar</option>
                    <option value="reading">Reading</option>
                    <option value="listening">Listening</option>
                    <option value="speaking">Speaking</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1">CEFR</label>
                  <select
                    value={qForm.cefrLevel}
                    onChange={(e) => setQForm({ ...qForm, cefrLevel: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 font-semibold"
                  >
                    <option value="A1">A1</option>
                    <option value="A2">A2</option>
                    <option value="B1">B1</option>
                    <option value="B2">B2</option>
                    <option value="C1">C1</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1">Trạng thái</label>
                  <select
                    value={qForm.status}
                    onChange={(e) => setQForm({ ...qForm, status: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 font-semibold"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">Nội dung câu hỏi *</label>
                <textarea
                  rows={2}
                  required
                  value={qForm.questionText}
                  onChange={(e) => setQForm({ ...qForm, questionText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-sm outline-none"
                />
              </div>

              {(Number(qForm.part) === 2 || Number(qForm.part) === 3) && (
                <div>
                  <label className="block font-bold mb-1">Lời thoại AI đọc (Audio TTS)</label>
                  <textarea
                    rows={2}
                    value={qForm.audioText}
                    onChange={(e) => setQForm({ ...qForm, audioText: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-xs outline-none"
                  />
                </div>
              )}

              {Number(qForm.part) !== 3 ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="font-bold">Các phương án & Đáp án đúng</label>
                    <div className="flex items-center gap-1.5">
                      <span>Đáp án đúng:</span>
                      <select
                        value={qForm.correctOptionId}
                        onChange={(e) => setQForm({ ...qForm, correctOptionId: e.target.value })}
                        className="px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 font-bold text-emerald-700 dark:text-emerald-300"
                      >
                        {qForm.options.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.id}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {qForm.options.map((opt, idx) => (
                      <div key={opt.id} className="flex items-center gap-2">
                        <span className="font-bold w-5">{opt.id}.</span>
                        <input
                          type="text"
                          placeholder={`Phương án ${opt.id}`}
                          value={opt.text}
                          onChange={(e) => {
                            const next = [...qForm.options];
                            next[idx] = { ...next[idx], text: e.target.value };
                            setQForm({ ...qForm, options: next });
                          }}
                          className="flex-1 px-3 py-2 rounded-lg bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block font-bold mb-1">Gợi ý ngữ cảnh trả lời (Phần Nói)</label>
                  <input
                    type="text"
                    value={qForm.contextPrompt}
                    onChange={(e) => setQForm({ ...qForm, contextPrompt: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block font-bold mb-1">Giải thích đáp án (lưu vào ngân hàng & snapshot)</label>
                <textarea
                  rows={2}
                  value={qForm.explanation}
                  onChange={(e) => setQForm({ ...qForm, explanation: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 outline-none"
                />
              </div>

              {qModalError && <p className="text-rose-600 font-semibold">{qModalError}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 font-bold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={qSaving}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer disabled:opacity-60"
                >
                  {qSaving ? 'Đang lưu...' : 'Lưu câu hỏi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ATTEMPT SNAPSHOT MODAL */}
      {attemptSnapshot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-3xl rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-2xl p-6 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-gray-900 dark:text-white">
                  Snapshot bài làm Placement Test (Config v{attemptSnapshot.configVersion || 1})
                </h3>
                <p className="text-xs text-gray-500">
                  {attemptSnapshot.userId?.fullName} ({attemptSnapshot.userId?.email}) • Kết quả:{' '}
                  <strong>{attemptSnapshot.estimatedLevel}</strong> ({attemptSnapshot.scores?.totalPercent ?? 0}%)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAttemptSnapshot(null)}
                className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {(attemptSnapshot.questionSnapshots || []).map((qs, idx) => (
                <div
                  key={`${qs.questionId}-${idx}`}
                  className="p-4 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-600 dark:text-gray-300">
                      Câu {idx + 1} • Phần {qs.part} • {qs.cefrLevel} • v{qs.version || 1}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md font-bold ${
                        qs.isCorrect
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                      }`}
                    >
                      {qs.part === 3 ? (qs.isCorrect ? 'Đạt' : 'Cần cải thiện') : qs.isCorrect ? 'Đúng' : 'Sai'}
                    </span>
                  </div>
                  <p className="font-semibold text-gray-900 dark:text-white">{qs.questionText}</p>
                  <p className="text-gray-600 dark:text-gray-300">
                    Học viên trả lời: <strong>{qs.userAnswer || '(Bỏ trống)'}</strong>
                    {qs.correctOptionId ? ` • Đáp án đúng: ${qs.correctOptionId}` : ''}
                  </p>
                  {qs.explanation && (
                    <p className="text-blue-600 dark:text-blue-400">Giải thích: {qs.explanation}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
