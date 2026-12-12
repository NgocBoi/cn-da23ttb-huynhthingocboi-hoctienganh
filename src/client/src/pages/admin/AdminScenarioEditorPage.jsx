import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  Sparkles,
  Send,
  RotateCcw,
  BookOpen,
  MessageSquare,
  FileText,
  Play,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import AdminShell from '../../components/layout/AdminShell';
import {
  getAdminScenarioDetailApi,
  createAdminScenarioApi,
  updateAdminScenarioApi,
  previewAdminScenarioAiApi
} from '../../services/adminService';

const SURVEY_TOPIC_OPTIONS = [
  { id: 'food', label: '🍽️ Ẩm thực' },
  { id: 'shopping', label: '🛍️ Mua sắm' },
  { id: 'travel', label: '🗺️ Du lịch' },
  { id: 'hobbies', label: '🎨 Sở thích' },
  { id: 'office', label: '🏢 Công sở' },
  { id: 'technology', label: '💻 Công nghệ' },
  { id: 'health', label: '🩺 Sức khỏe' }
];

const EMPTY_FORM = {
  title: '',
  titleVi: '',
  slug: '',
  category: 'Daily Life',
  topicTags: [],
  cefrLevel: 'A2',
  status: 'draft',
  icon: '💬',
  imageUrl: '',
  contextDescription: '',
  contextDescriptionVi: '',
  aiRole: '',
  userRole: '',
  openingMessage: '',
  objectivesText: '',
  fallbackRepliesText: '',
  sampleVocabularies: [],
  sentencePatterns: []
};

const NEW_VOCAB_ROW = () => ({
  wordOrPhrase: '',
  partOfSpeech: '',
  phonetic: '',
  meaning: '',
  exampleSentence: '',
  exampleTranslation: '',
  visualIcon: '✨'
});

const NEW_PATTERN_ROW = () => ({
  pattern: '',
  sentence: '',
  translation: '',
  purposeVi: '',
  purposeEn: '',
  example: '',
  structure: '',
  situation: '',
  visualIcon: '💬'
});

export default function AdminScenarioEditorPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY_FORM);
  const [version, setVersion] = useState(1);
  const [sessionsCount, setSessionsCount] = useState(0);
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saveNotice, setSaveNotice] = useState('');

  // AI Preview Sandbox State
  const [previewPhase, setPreviewPhase] = useState('guided');
  const [previewMessages, setPreviewMessages] = useState([]);
  const [previewInput, setPreviewInput] = useState('');
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewMeta, setPreviewMeta] = useState(null);
  const [previewError, setPreviewError] = useState('');

  useEffect(() => {
    if (!isEditMode) return;
    const loadDetail = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await getAdminScenarioDetailApi(id);
        const s = res.data.scenario;
        setVersion(s.version || 1);
        setSessionsCount(res.data.sessionsCount || 0);
        setForm({
          title: s.title || '',
          titleVi: s.titleVi || '',
          slug: s.slug || '',
          category: s.category || 'Daily Life',
          topicTags: Array.isArray(s.topicTags) ? s.topicTags : [],
          cefrLevel: s.cefrLevel || 'A2',
          status: s.status || 'published',
          icon: s.icon || '💬',
          imageUrl: s.imageUrl || '',
          contextDescription: s.contextDescription || '',
          contextDescriptionVi: s.contextDescriptionVi || '',
          aiRole: s.aiRole || '',
          userRole: s.userRole || '',
          openingMessage: s.openingMessage || '',
          objectivesText: Array.isArray(s.objectives) ? s.objectives.join('\n') : '',
          fallbackRepliesText: Array.isArray(s.fallbackReplies) ? s.fallbackReplies.join('\n') : '',
          sampleVocabularies: Array.isArray(s.sampleVocabularies) ? s.sampleVocabularies : [],
          sentencePatterns: Array.isArray(s.sentencePatterns) ? s.sentencePatterns : []
        });
        setPreviewMessages(
          s.openingMessage
            ? [{ id: 'init', sender: 'ai', content: s.openingMessage }]
            : []
        );
      } catch (err) {
        setError(err.message || 'Không thể tải thông tin tình huống.');
      } finally {
        setLoading(false);
      }
    };
    loadDetail();
  }, [id, isEditMode]);

  const buildPayload = () => ({
    title: form.title,
    titleVi: form.titleVi,
    slug: form.slug,
    category: form.category,
    topicTags: form.topicTags,
    cefrLevel: form.cefrLevel,
    status: form.status,
    icon: form.icon,
    imageUrl: form.imageUrl,
    contextDescription: form.contextDescription,
    contextDescriptionVi: form.contextDescriptionVi,
    aiRole: form.aiRole,
    userRole: form.userRole,
    openingMessage: form.openingMessage,
    objectives: form.objectivesText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean),
    fallbackReplies: form.fallbackRepliesText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean),
    sampleVocabularies: form.sampleVocabularies,
    sentencePatterns: form.sentencePatterns
  });

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError('');
      setSaveNotice('');
      const payload = buildPayload();
      if (isEditMode) {
        const res = await updateAdminScenarioApi(id, payload);
        setVersion(res.data.scenario?.version || version + 1);
        setSaveNotice(`Đã lưu cập nhật (Phiên bản v${res.data.scenario?.version || version + 1}). Các phiên học cũ của học viên vẫn giữ nguyên snapshot trước đó.`);
      } else {
        const res = await createAdminScenarioApi(payload);
        navigate(`/admin/scenarios/${res.data.scenario._id}`, { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Không thể lưu tình huống.');
    } finally {
      setSaving(false);
    }
  };

  // Vocab & Pattern handlers
  const updateVocabRow = (idx, field, value) => {
    setForm((prev) => {
      const next = [...prev.sampleVocabularies];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, sampleVocabularies: next };
    });
  };

  const updatePatternRow = (idx, field, value) => {
    setForm((prev) => {
      const next = [...prev.sentencePatterns];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, sentencePatterns: next };
    });
  };

  // AI Preview Sandbox actions
  const handleStartPreviewOpening = async () => {
    try {
      setPreviewLoading(true);
      setPreviewError('');
      const res = await previewAdminScenarioAiApi({
        scenarioConfig: buildPayload(),
        mode: 'opening'
      });
      setPreviewMessages([
        { id: `ai-${Date.now()}`, sender: 'ai', content: res.data.reply }
      ]);
      setPreviewMeta({
        latencyMs: res.data.latencyMs,
        usedFallback: false,
        modelUsed: 'Gemini Opening'
      });
    } catch (err) {
      setPreviewError(err.message || 'Không thể chạy AI Preview.');
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleSendPreviewMessage = async (e) => {
    e.preventDefault();
    const text = previewInput.trim();
    if (!text || previewLoading) return;

    const userMsg = { id: `user-${Date.now()}`, sender: 'user', content: text };
    const nextHistory = [...previewMessages, userMsg];
    setPreviewMessages(nextHistory);
    setPreviewInput('');

    try {
      setPreviewLoading(true);
      setPreviewError('');
      const res = await previewAdminScenarioAiApi({
        scenarioConfig: buildPayload(),
        mode: 'turn',
        messages: previewMessages,
        userMessage: text,
        currentPhase: previewPhase
      });

      setPreviewMessages((prev) => [
        ...prev,
        { id: `ai-${Date.now()}`, sender: 'ai', content: res.data.reply }
      ]);
      setPreviewMeta({
        modelUsed: res.data.modelUsed,
        latencyMs: res.data.latencyMs,
        usedFallback: res.data.usedFallback,
        completedObjectives: res.data.completedObjectives || [],
        conversationStatus: res.data.conversationStatus
      });
    } catch (err) {
      setPreviewError(err.message || 'Lỗi gọi Gemini AI Preview.');
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleResetPreview = () => {
    setPreviewMessages(
      form.openingMessage.trim()
        ? [{ id: 'init', sender: 'ai', content: form.openingMessage.trim() }]
        : []
    );
    setPreviewMeta(null);
    setPreviewError('');
  };

  return (
    <AdminShell
      title={isEditMode ? `Biên tập Scenario (v${version})` : 'Tạo tình huống mới'}
      subtitle="Quản lý cấu hình hội thoại, từ vựng mẫu, mẫu câu và chạy thử trực tiếp với Gemini Sandbox"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/admin/scenarios"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-600 dark:text-gray-300 hover:text-emerald-600 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại danh sách Scenarios</span>
        </Link>

        {isEditMode && (
          <div className="flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold">
              Phiên bản hiện tại: v{version}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 font-semibold">
              {sessionsCount} phiên đã học (có snapshot)
            </span>
          </div>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-medium text-rose-700 dark:text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {saveNotice && (
        <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-medium text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{saveNotice}</span>
        </div>
      )}

      {loading ? (
        <div className="h-96 rounded-2xl bg-white dark:bg-gray-800 animate-pulse" />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: Form Editor (7 cols) */}
          <form onSubmit={handleSave} className="xl:col-span-7 space-y-5">
            {/* Tabs */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('general')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === 'general'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Thông tin & Vai trò</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('vocab')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === 'vocab'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Từ vựng mẫu ({form.sampleVocabularies.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('patterns')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === 'patterns'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Mẫu câu ({form.sentencePatterns.length})</span>
              </button>
            </div>

            {/* Tab 1: General & Roleplay */}
            {activeTab === 'general' && (
              <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                      Tiêu đề tiếng Anh *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      placeholder="Ordering at a Coffee Shop"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                      Tiêu đề tiếng Việt
                    </label>
                    <input
                      type="text"
                      value={form.titleVi}
                      onChange={(e) => setForm({ ...form, titleVi: e.target.value })}
                      placeholder="Gọi đồ uống tại quán cà phê"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                      Danh mục
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-xs font-semibold outline-none"
                    >
                      <option value="Daily Life">Đời sống (Daily Life)</option>
                      <option value="Food & Dining">Ẩm thực (Food &amp; Dining)</option>
                      <option value="Shopping">Mua sắm (Shopping)</option>
                      <option value="Travel">Du lịch (Travel)</option>
                      <option value="Social & Hobbies">Sở thích &amp; Xã giao</option>
                      <option value="Health">Sức khỏe (Health)</option>
                      <option value="Work">Công việc (Work)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                      Trình độ CEFR
                    </label>
                    <select
                      value={form.cefrLevel}
                      onChange={(e) => setForm({ ...form, cefrLevel: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-xs font-semibold outline-none"
                    >
                      <option value="A1">A1</option>
                      <option value="A2">A2</option>
                      <option value="B1">B1</option>
                      <option value="B2">B2</option>
                      <option value="C1">C1</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                      Trạng thái
                    </label>
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-xs font-semibold outline-none"
                    >
                      <option value="draft">Draft (Nháp)</option>
                      <option value="published">Published (Xuất bản)</option>
                      <option value="archived">Archived (Lưu trữ)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                      Biểu tượng
                    </label>
                    <input
                      type="text"
                      value={form.icon}
                      onChange={(e) => setForm({ ...form, icon: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-sm text-center outline-none"
                    />
                  </div>
                </div>

                {/* Chủ đề khớp Khảo sát Onboarding */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                    Chủ đề liên quan (dùng đề xuất theo Khảo sát Onboarding)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {SURVEY_TOPIC_OPTIONS.map((tp) => {
                      const active = (form.topicTags || []).includes(tp.id);
                      return (
                        <button
                          key={tp.id}
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              topicTags: active
                                ? (prev.topicTags || []).filter((x) => x !== tp.id)
                                : [...(prev.topicTags || []), tp.id]
                            }))
                          }
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                            active
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                              : 'bg-gray-50 dark:bg-gray-900/50 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'
                          }`}
                        >
                          {tp.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                      Vai trò của AI *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.aiRole}
                      onChange={(e) => setForm({ ...form, aiRole: e.target.value })}
                      placeholder="Friendly Barista"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                      Vai trò của Học viên *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.userRole}
                      onChange={(e) => setForm({ ...form, userRole: e.target.value })}
                      placeholder="Customer"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                    Mô tả ngữ cảnh (EN - dùng đưa vào Prompt AI) *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={form.contextDescription}
                    onChange={(e) => setForm({ ...form, contextDescription: e.target.value })}
                    placeholder="You are a customer ordering coffee at a cozy café..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-sm outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                    Mô tả ngữ cảnh (VI - hiển thị cho học viên)
                  </label>
                  <textarea
                    rows={2}
                    value={form.contextDescriptionVi}
                    onChange={(e) => setForm({ ...form, contextDescriptionVi: e.target.value })}
                    placeholder="Bạn đến quán cà phê để gọi đồ uống..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-sm outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                    Câu mở đầu mặc định của AI *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={form.openingMessage}
                    onChange={(e) => setForm({ ...form, openingMessage: e.target.value })}
                    placeholder="Hi there! Welcome to Sunrise Café. What can I get for you today?"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-sm outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                      Mục tiêu hội thoại (mỗi dòng 1 mục tiêu)
                    </label>
                    <textarea
                      rows={4}
                      value={form.objectivesText}
                      onChange={(e) => setForm({ ...form, objectivesText: e.target.value })}
                      placeholder={"Greet the barista\nOrder your drink and size\nAsk about payment"}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-xs outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                      Câu trả lời dự phòng (Fallback, mỗi dòng 1 câu)
                    </label>
                    <textarea
                      rows={4}
                      value={form.fallbackRepliesText}
                      onChange={(e) => setForm({ ...form, fallbackRepliesText: e.target.value })}
                      placeholder={"Got it! Would you like that hot or iced?\nFor here or to go?"}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-xs outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Sample Vocabularies */}
            {activeTab === 'vocab' && (
              <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-extrabold text-gray-900 dark:text-white">
                      Từ vựng mẫu trong tình huống
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Dùng trong bước học từ vựng trước hội thoại và gợi ý cho Gemini.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        sampleVocabularies: [...prev.sampleVocabularies, NEW_VOCAB_ROW()]
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-100 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Thêm từ vựng</span>
                  </button>
                </div>

                {form.sampleVocabularies.length === 0 ? (
                  <p className="py-8 text-center text-xs text-gray-400">
                    Chưa có từ vựng mẫu nào. Nhấn &quot;Thêm từ vựng&quot; để tạo.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {form.sampleVocabularies.map((v, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-gray-500">Từ #{idx + 1}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                sampleVocabularies: prev.sampleVocabularies.filter((_, i) => i !== idx)
                              }))
                            }
                            className="p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <input
                            type="text"
                            placeholder="Từ / cụm từ (EN) *"
                            value={v.wordOrPhrase || ''}
                            onChange={(e) => updateVocabRow(idx, 'wordOrPhrase', e.target.value)}
                            className="px-3 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs outline-none"
                          />
                          <input
                            type="text"
                            placeholder="Phiên âm IPA (vd: /ˈlɑːteɪ/)"
                            value={v.phonetic || ''}
                            onChange={(e) => updateVocabRow(idx, 'phonetic', e.target.value)}
                            className="px-3 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs outline-none"
                          />
                          <input
                            type="text"
                            placeholder="Từ loại (noun, phrase...)"
                            value={v.partOfSpeech || ''}
                            onChange={(e) => updateVocabRow(idx, 'partOfSpeech', e.target.value)}
                            className="px-3 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs outline-none"
                          />
                        </div>

                        <input
                          type="text"
                          placeholder="Nghĩa tiếng Việt *"
                          value={v.meaning || ''}
                          onChange={(e) => updateVocabRow(idx, 'meaning', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs outline-none"
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <input
                            type="text"
                            placeholder="Câu ví dụ (EN)"
                            value={v.exampleSentence || ''}
                            onChange={(e) => updateVocabRow(idx, 'exampleSentence', e.target.value)}
                            className="px-3 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs outline-none"
                          />
                          <input
                            type="text"
                            placeholder="Dịch câu ví dụ (VI)"
                            value={v.exampleTranslation || ''}
                            onChange={(e) => updateVocabRow(idx, 'exampleTranslation', e.target.value)}
                            className="px-3 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: Sentence Patterns */}
            {activeTab === 'patterns' && (
              <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-extrabold text-gray-900 dark:text-white">
                      Mẫu câu giao tiếp trọng tâm
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Hỗ trợ học viên ở phần Gợi ý và Luyện mẫu câu.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        sentencePatterns: [...prev.sentencePatterns, NEW_PATTERN_ROW()]
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-100 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Thêm mẫu câu</span>
                  </button>
                </div>

                {form.sentencePatterns.length === 0 ? (
                  <p className="py-8 text-center text-xs text-gray-400">
                    Chưa có mẫu câu nào. Nhấn &quot;Thêm mẫu câu&quot; để tạo.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {form.sentencePatterns.map((p, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-gray-500">Mẫu câu #{idx + 1}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                sentencePatterns: prev.sentencePatterns.filter((_, i) => i !== idx)
                              }))
                            }
                            className="p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <input
                            type="text"
                            placeholder="Mẫu câu / Cấu trúc (vd: I'd like..., please.) *"
                            value={p.pattern || ''}
                            onChange={(e) => updatePatternRow(idx, 'pattern', e.target.value)}
                            className="px-3 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs outline-none"
                          />
                          <input
                            type="text"
                            placeholder="Mục đích sử dụng (VI) *"
                            value={p.purposeVi || ''}
                            onChange={(e) => updatePatternRow(idx, 'purposeVi', e.target.value)}
                            className="px-3 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <input
                            type="text"
                            placeholder="Câu ví dụ hoàn chỉnh (EN) *"
                            value={p.example || ''}
                            onChange={(e) => updatePatternRow(idx, 'example', e.target.value)}
                            className="px-3 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs outline-none"
                          />
                          <input
                            type="text"
                            placeholder="Dịch nghĩa tiếng Việt"
                            value={p.translation || ''}
                            onChange={(e) => updatePatternRow(idx, 'translation', e.target.value)}
                            className="px-3 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-md shadow-emerald-600/20 transition cursor-pointer disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                <span>
                  {saving
                    ? 'Đang lưu...'
                    : isEditMode
                      ? 'Lưu thay đổi (Tăng Version)'
                      : 'Tạo tình huống'}
                </span>
              </button>
            </div>
          </form>

          {/* Right: Live Gemini AI Preview Sandbox (5 cols) */}
          <div className="xl:col-span-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs overflow-hidden sticky top-20">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-emerald-50 to-teal-50/60 dark:from-emerald-950/40 dark:to-teal-950/20 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-extrabold text-gray-900 dark:text-white truncate">
                      AI Preview Sandbox
                    </h3>
                    <span className="px-1.5 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 text-[10px] font-black">
                      KHÔNG LƯU DB
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                    Chạy thật Gemini API theo cấu hình đang biên tập
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleResetPreview}
                title="Đặt lại hội thoại thử"
                className="p-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-emerald-500 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Sandbox Controls */}
            <div className="px-4 py-2.5 border-b border-gray-100 dark:border-gray-700/60 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-gray-500">Phase:</span>
                <button
                  type="button"
                  onClick={() => setPreviewPhase('guided')}
                  className={`px-2 py-1 rounded-lg font-bold cursor-pointer ${
                    previewPhase === 'guided'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                  }`}
                >
                  Guided
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewPhase('surprise')}
                  className={`px-2 py-1 rounded-lg font-bold cursor-pointer ${
                    previewPhase === 'surprise'
                      ? 'bg-amber-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                  }`}
                >
                  Surprise
                </button>
              </div>

              <button
                type="button"
                disabled={previewLoading || !form.title.trim()}
                onClick={handleStartPreviewOpening}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-bold hover:bg-emerald-100 cursor-pointer disabled:opacity-50"
              >
                <Play className="w-3 h-3" />
                <span>Sinh câu mở đầu AI</span>
              </button>
            </div>

            {/* Chat Messages */}
            <div className="h-80 overflow-y-auto p-4 space-y-3 bg-gray-50/50 dark:bg-gray-900/30">
              {previewMessages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-xs text-gray-400 px-4">
                  <Sparkles className="w-7 h-7 mb-2 text-emerald-500 opacity-60" />
                  <p>
                    Nhấn &quot;Sinh câu mở đầu AI&quot; hoặc nhập tin nhắn bên dưới để chạy thử trực tiếp với Gemini.
                  </p>
                </div>
              ) : (
                previewMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed shadow-xs ${
                        msg.sender === 'user'
                          ? 'bg-emerald-600 text-white rounded-br-sm'
                          : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 border border-gray-200 dark:border-gray-700 rounded-bl-sm'
                      }`}
                    >
                      <span className="block text-[10px] font-bold opacity-70 mb-0.5">
                        {msg.sender === 'user' ? form.userRole || 'Learner' : form.aiRole || 'AI Partner'}
                      </span>
                      {msg.content}
                    </div>
                  </div>
                ))
              )}

              {previewLoading && (
                <div className="flex justify-start">
                  <div className="px-3.5 py-2.5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs text-gray-400">
                    Gemini đang phản hồi...
                  </div>
                </div>
              )}
            </div>

            {/* Telemetry Meta */}
            {previewMeta && (
              <div className="px-4 py-2 border-t border-gray-100 dark:border-gray-700/60 bg-gray-50/80 dark:bg-gray-900/50 flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-500 dark:text-gray-400">
                <span>
                  Nguồn:{' '}
                  <strong className={previewMeta.usedFallback ? 'text-amber-600' : 'text-emerald-600 dark:text-emerald-400'}>
                    {previewMeta.usedFallback ? 'Fallback cục bộ' : previewMeta.modelUsed || 'Gemini Live'}
                  </strong>
                </span>
                <span>Phản hồi: <strong>{previewMeta.latencyMs || 0} ms</strong></span>
              </div>
            )}

            {previewError && (
              <div className="px-4 py-2 bg-rose-50 dark:bg-rose-950/40 text-[11px] text-rose-600 dark:text-rose-300">
                {previewError}
              </div>
            )}

            {/* Input */}
            <form
              onSubmit={handleSendPreviewMessage}
              className="p-3 border-t border-gray-200 dark:border-gray-700 flex items-center gap-2"
            >
              <input
                type="text"
                value={previewInput}
                onChange={(e) => setPreviewInput(e.target.value)}
                placeholder="Nhập câu thoại đóng vai học viên..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 text-xs outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                disabled={previewLoading || !previewInput.trim() || !form.title.trim()}
                className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50 cursor-pointer"
                title="Gửi thử nghiệm"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
