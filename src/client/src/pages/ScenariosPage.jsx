import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Compass,
  Search,
  RotateCcw,
  Plus,
  Sparkles,
  Loader2,
  X,
  BookOpen,
  CheckCircle,
  Clock,
  Layers
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { getScenariosApi, createScenarioApi } from '../services/scenarioService';
import { startSessionApi } from '../services/sessionService';
import { DEFAULT_SCENARIOS } from '../utils/defaultScenarios';
import ScenarioCard from '../components/scenarios/ScenarioCard';
import ScenarioPreviewModal from '../components/scenarios/ScenarioPreviewModal';
import CreateScenarioModal from '../components/scenarios/CreateScenarioModal';
import ScenarioHistoryList from '../components/scenarios/ScenarioHistoryList';

export default function ScenariosPage() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Filter & Search states
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedCefr, setSelectedCefr] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'in_progress' | 'history'

  // Data states
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal states
  const [previewScenario, setPreviewScenario] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // History state (stored in localStorage for seamless offline retention)
  const [historyItems, setHistoryItems] = useState(() => {
    try {
      const saved = localStorage.getItem('speaking_ai_scenario_history');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // fallback
    }
    return [
      {
        id: 'hist_1',
        scenarioId: 'default_scenario_1',
        scenarioTitle: 'Ordering at a Coffee Shop',
        scenarioIcon: '☕',
        cefrLevel: 'A1',
        messageCount: 12,
        score: 85,
        timeFormatted: '30/10/2026 - 14:20'
      },
      {
        id: 'hist_2',
        scenarioId: 'default_scenario_3',
        scenarioTitle: 'Airport Check-in & Baggage Drop',
        scenarioIcon: '✈️',
        cefrLevel: 'A2',
        messageCount: 8,
        score: 78,
        timeFormatted: '29/10/2026 - 20:15'
      }
    ];
  });

  const categories = [
    { id: 'Daily Life', label: t('scenarios.categoryDailyLife') || '☕ Đời sống' },
    { id: 'Travel', label: t('scenarios.categoryTravel') || '✈️ Du lịch' },
    { id: 'Work', label: t('scenarios.categoryWork') || '💼 Công việc' },
  ];

  const cefrLevels = ['A1', 'A2', 'B1', 'B2', 'C1'];

  // Tự động ẩn Toast sau 3.5s
  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Tải danh mục tình huống từ API (có fallback an toàn)
  useEffect(() => {
    let isMounted = true;

    const fetchScenarios = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await getScenariosApi({
          category: selectedCategory || undefined,
          cefrLevel: selectedCefr || undefined,
          search: searchQuery.trim() || undefined
        });

        if (isMounted) {
          if (res?.data?.scenarios && res.data.scenarios.length > 0) {
            setScenarios(res.data.scenarios);
          } else {
            // Nếu API trả về mảng rỗng (ví dụ DB chưa seed), fallback sang bộ dữ liệu mẫu chuẩn
            setScenarios(DEFAULT_SCENARIOS);
          }
        }
      } catch (err) {
        console.warn('[ScenariosPage] API chưa khả dụng hoặc lỗi kết nối, sử dụng bộ dữ liệu mẫu:', err.message);
        if (isMounted) {
          setScenarios(DEFAULT_SCENARIOS);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchScenarios();

    return () => {
      isMounted = false;
    };
  }, [selectedCategory, selectedCefr, searchQuery]);

  // Bộ lọc danh mục trên dữ liệu hiển thị
  const filteredScenarios = useMemo(() => {
    return scenarios.filter((item) => {
      // Lọc theo Tab trạng thái
      if (activeTab === 'in_progress') {
        const isInProgress = historyItems.some((h) => h.scenarioTitle === item.title || h.scenarioId === item._id);
        if (!isInProgress && item.status !== 'in_progress') return false;
      }

      // Lọc theo Category
      if (selectedCategory && item.category !== selectedCategory) {
        return false;
      }

      // Lọc theo CEFR
      if (selectedCefr && item.cefrLevel !== selectedCefr) {
        return false;
      }

      // Lọc theo từ khóa tìm kiếm (search query)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchTitle = item.title?.toLowerCase().includes(q);
        const matchTitleVi = item.titleVi?.toLowerCase().includes(q);
        const matchDesc = item.contextDescription?.toLowerCase().includes(q);
        const matchDescVi = item.contextDescriptionVi?.toLowerCase().includes(q);
        const matchAiRole = item.aiRole?.toLowerCase().includes(q);
        const matchUserRole = item.userRole?.toLowerCase().includes(q);
        return matchTitle || matchTitleVi || matchDesc || matchDescVi || matchAiRole || matchUserRole;
      }

      return true;
    });
  }, [scenarios, activeTab, selectedCategory, selectedCefr, searchQuery, historyItems]);

  const hasActiveFilters = Boolean(selectedCategory || selectedCefr || searchQuery.trim());

  const resetFilters = () => {
    setSelectedCategory(null);
    setSelectedCefr(null);
    setSearchQuery('');
  };

  // Xác định trạng thái học tập của một scenario
  const getScenarioStatus = (scenario) => {
    const history = historyItems.find((h) => h.scenarioTitle === scenario.title || h.scenarioId === scenario._id);
    if (history) {
      return history.score >= 80 ? 'completed' : 'in_progress';
    }
    return scenario.status || 'not_started';
  };

  // Lấy thông số lịch sử đã luyện của scenario
  const getScenarioHistoryStats = (scenario) => {
    const matched = historyItems.filter((h) => h.scenarioTitle === scenario.title || h.scenarioId === scenario._id);
    if (!matched.length) return null;
    const maxScore = Math.max(...matched.map((m) => m.score || 0));
    return {
      count: matched.length,
      maxScore
    };
  };

  // Xử lý tạo tình huống tùy chỉnh thành công
  const handleCreateCustomScenario = async (formData) => {
    try {
      const res = await createScenarioApi(formData);
      const newCreated = res?.data?.scenario || {
        ...formData,
        _id: 'custom_' + Date.now(),
        isCustom: true,
        sampleVocabularies: []
      };

      setScenarios((prev) => [newCreated, ...prev]);
      setToastMessage('🎉 Đã tạo thành công tình huống tùy chỉnh!');
      setPreviewScenario(newCreated);
    } catch (err) {
      // Fallback lưu local nếu backend chưa bật MongoDB
      const fallbackCreated = {
        ...formData,
        _id: 'custom_' + Date.now(),
        isCustom: true,
        sampleVocabularies: []
      };
      setScenarios((prev) => [fallbackCreated, ...prev]);
      setToastMessage('🎉 Đã tạo tình huống tùy chỉnh (Chế độ ngoại tuyến)!');
      setPreviewScenario(fallbackCreated);
    }
  };

  // Xử lý Bắt đầu luyện nói
  const handleStartPractice = async (scenario) => {
    try {
      setPreviewScenario(null);
      setToastMessage('Đang khởi tạo phòng hội thoại AI...');
      const res = await startSessionApi({
        scenarioId: scenario._id || scenario.slug,
        cefrLevel: scenario.cefrLevel
      });
      const sessionId = res?.data?.session?._id;
      if (sessionId) {
        navigate(`/sessions/${sessionId}/chat`);
      } else {
        navigate(`/sessions/${scenario.slug || 'demo'}/chat`);
      }
    } catch (err) {
      console.warn('Lỗi gọi API start session, chuyển sang chế độ phòng chat:', err.message);
      navigate(`/sessions/${scenario.slug || 'demo'}/chat`);
    }
  };

  // Xóa toàn bộ lịch sử
  const handleClearHistory = () => {
    if (window.confirm('Bạn có chắc chắn muốn xóa toàn bộ lịch sử luyện tập không?')) {
      setHistoryItems([]);
      localStorage.removeItem('speaking_ai_scenario_history');
      setToastMessage('Đã dọn sạch toàn bộ lịch sử luyện tập.');
    }
  };

  // Xóa một phiên lịch sử
  const handleDeleteHistoryItem = (id) => {
    const updated = historyItems.filter((item) => item.id !== id);
    setHistoryItems(updated);
    localStorage.setItem('speaking_ai_scenario_history', JSON.stringify(updated));
    setToastMessage('Đã xóa phiên luyện tập khỏi lịch sử.');
  };

  // Luyện lại từ lịch sử
  const handleReplayFromHistory = (item) => {
    const targetScenario = scenarios.find((s) => s.title === item.scenarioTitle || s._id === item.scenarioId);
    if (targetScenario) {
      setPreviewScenario(targetScenario);
    } else {
      setToastMessage('Tình huống này không còn khả dụng.');
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-gray-900 text-white dark:bg-white dark:text-gray-900 px-5 py-3 rounded-2xl shadow-2xl text-xs font-bold flex items-center space-x-2 animate-bounce">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header & Button Tạo tình huống tùy chỉnh */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-primary-600 flex items-center justify-center text-white shadow-md shadow-primary-600/30">
              <Compass className="w-5 h-5" />
            </div>
            <span>{t('scenarios.title') || (language === 'vi' ? 'Chủ đề' : 'Scenarios')}</span>
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {t('scenarios.subtitle') || 'Chọn ngữ cảnh bạn muốn nhập vai để rèn phản xạ giao tiếp tự nhiên'}
          </p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-primary-600 to-emerald-600 hover:from-primary-700 hover:to-emerald-700 text-white font-extrabold text-xs shadow-md shadow-primary-600/20 transition flex items-center justify-center space-x-2 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{t('scenarios.createBtn') || '+ Tạo tình huống'}</span>
        </button>
      </div>

      {/* Thanh công cụ & Bộ lọc nhanh */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/80 shadow-sm space-y-4">
        {/* Hàng 1: Tabs Điều hướng (Khám phá / Đang học / Lịch sử) */}
        <div className="flex items-center space-x-2 border-b border-gray-100 dark:border-gray-700 pb-3">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center space-x-1.5 ${
              activeTab === 'all'
                ? 'bg-primary-50 dark:bg-primary-950/80 text-primary-600 dark:text-primary-400'
                : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700/60'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>{t('scenarios.tabExplore') || 'Khám phá chủ đề'}</span>
          </button>

          <button
            onClick={() => setActiveTab('in_progress')}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center space-x-1.5 ${
              activeTab === 'in_progress'
                ? 'bg-primary-50 dark:bg-primary-950/80 text-primary-600 dark:text-primary-400'
                : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700/60'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{t('scenarios.tabInProgress') || 'Đang học'}</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center space-x-1.5 ${
              activeTab === 'history'
                ? 'bg-primary-50 dark:bg-primary-950/80 text-primary-600 dark:text-primary-400'
                : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700/60'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>{t('scenarios.tabHistory') || 'Lịch sử luyện tập'}</span>
            {historyItems.length > 0 && (
              <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-black bg-primary-600 text-white">
                {historyItems.length}
              </span>
            )}
          </button>
        </div>

        {/* Hàng 2: Thanh tìm kiếm & Bộ lọc linh hoạt (Chỉ hiện khi ở tab Danh mục) */}
        {activeTab !== 'history' && (
          <div className="space-y-3">
            {/* Ô tìm kiếm */}
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('scenarios.searchPlaceholder') || 'Tìm kiếm tình huống, từ khóa, vai trò...'}
                className="w-full pl-11 pr-10 py-2.5 rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900 text-xs sm:text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Bộ lọc Category & CEFR */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                {/* Lọc Category */}
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
                    className={`px-3 py-1.5 rounded-2xl text-xs font-bold border transition ${
                      selectedCategory === cat.id
                        ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
                        : 'bg-gray-50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-primary-500'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}

                <div className="h-4 w-px bg-gray-200 dark:bg-gray-700 mx-1 hidden sm:block" />

                {/* Lọc CEFR */}
                {cefrLevels.map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setSelectedCefr(selectedCefr === lvl ? null : lvl)}
                    className={`px-2.5 py-1.5 rounded-2xl text-xs font-black border transition ${
                      selectedCefr === lvl
                        ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
                        : 'bg-gray-50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-primary-500'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>

              {/* Nút Reset (Bỏ lọc / Khôi phục) */}
              {hasActiveFilters && (
                <button
                  onClick={resetFilters}
                  className="text-xs font-bold text-gray-500 hover:text-primary-600 dark:hover:text-primary-400 flex items-center space-x-1 px-2 py-1 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t('scenarios.resetFilter') || 'Xem lại tất cả'}</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Nội dung chính: Lưới Tình Huống hoặc Lịch Sử */}
      {activeTab === 'history' ? (
        <ScenarioHistoryList
          historyItems={historyItems}
          onClearAll={handleClearHistory}
          onDeleteItem={handleDeleteHistoryItem}
          onReplay={handleReplayFromHistory}
        />
      ) : (
        <div>
          {loading ? (
            <div className="py-16 text-center">
              <Loader2 className="w-8 h-8 text-primary-600 animate-spin mx-auto mb-2" />
              <p className="text-xs text-gray-500">Đang tải danh mục tình huống...</p>
            </div>
          ) : filteredScenarios.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700/80 space-y-3">
              <Compass className="w-8 h-8 text-gray-400 mx-auto" />
              <h3 className="font-extrabold text-sm text-gray-900 dark:text-white">
                {t('scenarios.emptyScenarios') || 'Không tìm thấy tình huống phù hợp với bộ lọc.'}
              </h3>
              <button
                onClick={resetFilters}
                className="px-4 py-2 rounded-2xl bg-primary-50 dark:bg-primary-950 text-primary-600 text-xs font-bold hover:bg-primary-100 transition"
              >
                Khôi phục bộ lọc
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {/* Lưới các thẻ tình huống */}
              {filteredScenarios.map((scenario) => (
                <ScenarioCard
                  key={scenario._id || scenario.slug}
                  scenario={scenario}
                  status={getScenarioStatus(scenario)}
                  onSelect={setPreviewScenario}
                />
              ))}

              {/* Card đặc biệt: Tự tạo tình huống */}
              <div
                onClick={() => setIsCreateModalOpen(true)}
                className="flex flex-col items-center justify-center p-8 bg-gradient-to-br from-primary-50/40 via-white to-emerald-50/30 dark:from-gray-800 dark:via-gray-800 dark:to-primary-950/20 rounded-3xl border-2 border-dashed border-primary-300 dark:border-primary-800 hover:border-primary-500 dark:hover:border-primary-400 hover:shadow-lg transition-all duration-300 cursor-pointer text-center group min-h-[260px]"
              >
                <div className="w-14 h-14 rounded-2xl bg-primary-100 dark:bg-primary-950/80 flex items-center justify-center text-primary-600 dark:text-primary-400 mb-4 group-hover:scale-110 transition-transform">
                  <Plus className="w-7 h-7" />
                </div>
                <h4 className="font-extrabold text-base text-gray-900 dark:text-white mb-1 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                  + Tạo tình huống
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 max-w-xs leading-relaxed">
                  Tự tạo ngữ cảnh giao tiếp theo nhu cầu học tập riêng biệt của bạn với AI
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal Xem trước Tình huống (Scenario Preview Modal) */}
      <ScenarioPreviewModal
        scenario={previewScenario}
        isOpen={Boolean(previewScenario)}
        onClose={() => setPreviewScenario(null)}
        onStartPractice={handleStartPractice}
        historyStats={previewScenario ? getScenarioHistoryStats(previewScenario) : null}
      />

      {/* Modal Tạo Tình huống Tùy chỉnh (Create Custom Scenario Modal) */}
      <CreateScenarioModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreateSuccess={handleCreateCustomScenario}
      />
    </div>
  );
}
