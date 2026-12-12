import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { getScenariosApi, createScenarioApi } from '../services/scenarioService';
import {
  startSessionApi,
  getUserSessionsApi,
  deleteSessionApi,
  clearUserSessionsApi
} from '../services/sessionService';
import { DEFAULT_SCENARIOS } from '../utils/defaultScenarios';
import { SCENARIO_CATEGORIES } from '../utils/scenarioCategories';
import ScenarioCard from '../components/scenarios/ScenarioCard';
import ScenarioPreviewModal from '../components/scenarios/ScenarioPreviewModal';
import CreateScenarioModal from '../components/scenarios/CreateScenarioModal';
import ScenarioHistoryList from '../components/scenarios/ScenarioHistoryList';
import ConversationPreparingOverlay from '../components/chat/ConversationPreparingOverlay';
import {
  clearScenarioProgress,
  getScenarioProgress,
  saveScenarioProgress
} from '../utils/learningProgressStorage';

const ITEMS_PER_PAGE = 6; // Số kịch bản trên mỗi trang

export default function ScenariosPage() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const autoStartedScenarioRef = useRef(null);

  // Tab điều hướng: 'all' (Tất cả) | 'history' (Lịch sử)
  const [activeTab, setActiveTab] = useState('all');

  // Bộ lọc Cấp độ: null (Tất cả) | 'A1' | 'A2' | 'B1' | 'B2' | 'C1'
  const [selectedCefr, setSelectedCefr] = useState(null);

  // Bộ lọc Danh mục: null | 'Daily Life' | 'Travel' | 'Work'
  const [selectedCategory, setSelectedCategory] = useState(null);

  // Từ khóa tìm kiếm
  const [searchQuery, setSearchQuery] = useState('');

  // Phân trang
  const [currentPage, setCurrentPage] = useState(1);

  // Danh sách kịch bản
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);

  // Lịch sử luyện tập (lấy từ API và localStorage dự phòng)
  const [historyItems, setHistoryItems] = useState(() => {
    try {
      const saved = localStorage.getItem('speaking_ai_scenario_history');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // fallback
    }
    return [];
  });

  // Modal states
  const [previewScenario, setPreviewScenario] = useState(null);
  const [preparingScenario, setPreparingScenario] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // 1. Tải danh mục tình huống từ API
  useEffect(() => {
    let isMounted = true;

    const fetchScenarios = async () => {
      try {
        setLoading(true);
        const res = await getScenariosApi({
          category: selectedCategory || undefined,
          cefrLevel: selectedCefr || undefined
        });

        if (isMounted) {
          if (Array.isArray(res?.data?.scenarios)) {
            setScenarios(res.data.scenarios);
          } else {
            setScenarios(DEFAULT_SCENARIOS);
          }
        }
      } catch (err) {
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
  }, [selectedCategory, selectedCefr]);

  // 2. Tải lịch sử luyện tập thực tế từ server
  useEffect(() => {
    let isMounted = true;

    const loadHistory = async () => {
      try {
        const res = await getUserSessionsApi({ limit: 50 });
        const sessions = res?.data?.sessions;
        if (isMounted && Array.isArray(sessions)) {
          const formatted = sessions.map((s) => ({
            id: s._id,
            scenarioId: s.scenarioId?._id || s.scenarioId,
            scenarioTitle: s.scenarioId?.title || 'Tình huống giao tiếp',
            scenarioIcon: s.scenarioId?.icon || '💬',
            cefrLevel: s.cefrLevel || s.scenarioId?.cefrLevel || 'A1',
            messageCount: s.messages?.length || 0,
            score: s.feedback?.overallScore ?? null,
            status: s.status || 'in_progress',
            timeFormatted: new Date(s.startedAt).toLocaleString('vi-VN', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })
          }));
          setHistoryItems(formatted);
          localStorage.setItem('speaking_ai_scenario_history', JSON.stringify(formatted));
        }
      } catch (err) {
        // fallback
      }
    };

    loadHistory();

    return () => {
      isMounted = false;
    };
  }, []);

  // Tự động chuyển về trang 1 khi thay đổi bộ lọc hoặc tab
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, selectedCefr, selectedCategory, searchQuery]);

  // 3. Lọc danh sách tình huống
  const filteredScenarios = useMemo(() => {
    const kw = searchQuery.trim().toLowerCase();
    return scenarios.filter((item) => {
      // Lọc theo Cấp độ CEFR
      if (selectedCefr && item.cefrLevel !== selectedCefr) {
        return false;
      }

      // Lọc theo Danh mục
      if (selectedCategory && item.category !== selectedCategory) {
        return false;
      }

      // Lọc theo Từ khóa tìm kiếm
      if (kw) {
        const haystack = [item.title, item.titleVi, item.contextDescription, item.contextDescriptionVi]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(kw)) {
          return false;
        }
      }

      return true;
    });
  }, [scenarios, selectedCefr, selectedCategory, searchQuery]);

  // 4. Phân trang tình huống (Pagination)
  const totalPages = Math.max(1, Math.ceil(filteredScenarios.length / ITEMS_PER_PAGE));
  const paginatedScenarios = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredScenarios.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredScenarios, currentPage]);

  const isCancelledRef = useRef(false);
  const isStartingRef = useRef(false);

  const handleCancelPreparing = () => {
    isCancelledRef.current = true;
    isStartingRef.current = false;
    setPreparingScenario(null);
  };

  // Tiếp tục phiên đang học dở đúng giai đoạn và thẻ đã lưu
  const handleResumePractice = (scenario, savedProgress) => {
    setPreviewScenario(null);
    const targetSessionId =
      savedProgress?.sessionId || scenario?.slug || scenario?._id || 'demo';
    navigate(`/sessions/${targetSessionId}/chat`, {
      state: { scenario, resumeProgress: savedProgress }
    });
  };

  // Bắt đầu luyện nói (khóa chống bấm nhiều lần)
  const handleStartPractice = async (scenario, options = {}) => {
    if (isStartingRef.current) return;
    isStartingRef.current = true;
    isCancelledRef.current = false;

    if (options.forceRestart) {
      clearScenarioProgress(user, scenario);
    }

    try {
      setPreparingScenario(scenario);
      setPreviewScenario(null);
      const isMongoId = scenario._id && /^[0-9a-fA-F]{24}$/.test(String(scenario._id));
      const scenarioTarget = isMongoId ? scenario._id : (scenario.slug || scenario._id);

      const res = await startSessionApi({
        scenarioId: scenarioTarget,
        cefrLevel: scenario.cefrLevel
      });
      if (isCancelledRef.current) return;
      const sessionId = res?.data?.session?._id || `${scenario.slug || scenario._id || 'demo'}`;

      saveScenarioProgress(user, scenario, {
        sessionId,
        currentPhase: 'vocab',
        currentVocabIndex: 0,
        viewedVocabWords: [],
        currentPatternIndex: 0,
        learnedPatterns: [],
        messages: res?.data?.session?.messages || []
      });

      navigate(`/sessions/${sessionId}/chat`, {
        state: { scenario, forceRestart: Boolean(options.forceRestart) }
      });
    } catch (err) {
      if (isCancelledRef.current) return;
      const fallbackId = `${scenario.slug || scenario._id || 'demo'}`;
      saveScenarioProgress(user, scenario, {
        sessionId: fallbackId,
        currentPhase: 'vocab',
        currentVocabIndex: 0,
        viewedVocabWords: [],
        currentPatternIndex: 0,
        learnedPatterns: []
      });
      navigate(`/sessions/${fallbackId}/chat`, {
        state: { scenario, forceRestart: Boolean(options.forceRestart) }
      });
    } finally {
      isStartingRef.current = false;
      setPreparingScenario(null);
    }
  };

  // Tự động vào hội thoại khi điều hướng từ Landing Page với ?startScenario=...
  useEffect(() => {
    if (loading) return;
    const startKey = searchParams.get('startScenario');
    if (!startKey || autoStartedScenarioRef.current === startKey) return;

    const pool = [...scenarios, ...DEFAULT_SCENARIOS];
    const matched = pool.find(
      (s) => s.slug === startKey || String(s._id) === startKey
    );

    autoStartedScenarioRef.current = startKey;
    setSearchParams({}, { replace: true });

    if (matched) {
      handleStartPractice(matched);
    }
  }, [loading, scenarios, searchParams, setSearchParams]);

  // Tạo tình huống mới
  const handleCreateScenario = async (formData) => {
    try {
      const res = await createScenarioApi(formData);
      const newCreated = res?.data?.scenario || {
        ...formData,
        _id: 'custom_' + Date.now(),
        isCustom: true
      };
      setScenarios((prev) => [newCreated, ...prev]);
      setPreviewScenario(newCreated);
    } catch (err) {
      const fallbackCreated = {
        ...formData,
        aiRole: formData.aiRole || 'Conversation Partner',
        userRole: formData.userRole || 'Learner',
        _id: 'custom_' + Date.now(),
        isCustom: true
      };
      setScenarios((prev) => [fallbackCreated, ...prev]);
      setPreviewScenario(fallbackCreated);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. TOP HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
            {isEnMode ? 'Speaking Scenarios' : 'Chủ đề giao tiếp'}
          </h1>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 w-full sm:w-auto shrink-0">
          {/* Ô tìm kiếm đặt cạnh nút Tạo tình huống */}
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activeTab === 'history') {
                  setActiveTab('all');
                }
              }}
              placeholder={isEnMode ? 'Search scenarios...' : 'Tìm chủ đề hội thoại...'}
              className="w-full pl-9 pr-3 py-2.5 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs text-gray-800 dark:text-gray-100 placeholder-gray-400 shadow-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
            />
          </div>

          {/* Nút Tạo tình huống */}
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-primary-600 to-emerald-600 hover:from-primary-700 hover:to-emerald-700 text-white text-xs font-extrabold flex items-center space-x-2 shadow-md shadow-primary-600/20 transition shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{isEnMode ? 'Create Scenario' : 'Tạo tình huống'}</span>
          </button>
        </div>
      </div>

      {/* 2. HÀNG BỘ LỌC ĐIỀU HƯỚNG CHUẨN THIẾT KẾ THAM KHẢO */}
      <div className="bg-gray-100 dark:bg-gray-800/90 p-1.5 rounded-2xl flex flex-wrap items-center justify-between gap-3 border border-gray-200/70 dark:border-gray-750">
        {/* CỤM NÚT BÊN TRÁI: Tất cả | Lịch sử */}
        <div className="flex items-center space-x-2">
          {/* Nút 1: Tất cả */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('all');
              setSelectedCategory(null);
              setSelectedCefr(null);
            }}
            className={`px-5 py-2 rounded-full text-xs font-bold transition-all duration-200 flex items-center space-x-2 ${
              activeTab === 'all' && selectedCategory === null && selectedCefr === null
                ? 'bg-emerald-500 text-white shadow-sm'
                : activeTab === 'all'
                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 shadow-xs'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-750 shadow-xs'
            }`}
          >
            <span>{isEnMode ? 'All' : 'Tất cả'}</span>
          </button>

          {/* Nút 2: Lịch sử */}
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`px-5 py-2 rounded-full text-xs font-bold transition-all duration-200 flex items-center space-x-2 ${
              activeTab === 'history'
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-750 shadow-xs'
            }`}
          >
            <span>{isEnMode ? 'History' : 'Lịch sử'}</span>
          </button>
        </div>

        {/* CỤM BỘ LỌC BÊN PHẢI TRÊN CÙNG THANH CHUNG: Chủ đề (Đời sống | Du lịch | Công việc) + Trình độ (A1 -> C1) */}
        {activeTab !== 'history' && (
          <div className="flex flex-wrap items-center gap-2">
            {/* Bộ lọc 7 chủ đề (nhấn lại để bỏ chọn) */}
            <div className="flex flex-wrap items-center gap-1.5">
              {SCENARIO_CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat.value;
                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setSelectedCategory(isSelected ? null : cat.value)}
                    className={`px-3.5 py-2 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-500 text-white shadow-sm'
                        : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-750 shadow-xs'
                    }`}
                  >
                    {isEnMode ? cat.labelEn : cat.labelVi}
                  </button>
                );
              })}
            </div>

            <div className="hidden lg:block h-5 w-px bg-gray-200 dark:bg-gray-700 mx-0.5" />

            {/* Các cấp độ CEFR A1 -> C1 (bỏ nút Tất cả trình độ, nhấn lại để bỏ chọn) */}
            <div className="flex items-center space-x-1.5">
              {['A1', 'A2', 'B1', 'B2', 'C1'].map((lvl) => {
                const isSelected = selectedCefr === lvl;

                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSelectedCefr(isSelected ? null : lvl)}
                    className={`w-9 h-9 rounded-full text-xs font-bold transition-all duration-200 flex items-center justify-center ${
                      isSelected
                        ? 'bg-emerald-500 text-white shadow-sm'
                        : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-750 shadow-xs'
                    }`}
                  >
                    {lvl}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 3. NỘI DUNG HIỂN THỊ */}
      {activeTab !== 'history' ? (
        <>
          {/* LƯỚI THẺ TÌNH HUỐNG (3 CỘT, PHÂN TRANG) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {paginatedScenarios.map((scenario) => (
              <ScenarioCard
                key={scenario._id || scenario.slug}
                scenario={scenario}
                onSelect={(item) => setPreviewScenario(item)}
              />
            ))}
          </div>

          {/* Trường hợp bộ lọc không tìm thấy kết quả */}
          {filteredScenarios.length === 0 && (
            <div className="py-16 text-center rounded-3xl border border-dashed border-gray-200 dark:border-gray-700 p-8 bg-white/50 dark:bg-gray-800/50">
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                {isEnMode
                  ? 'No scenarios found matching the selected level.'
                  : 'Không tìm thấy tình huống nào phù hợp với cấp độ đã chọn.'}
              </p>
              <button
                onClick={() => {
                  setActiveTab('all');
                  setSelectedCefr(null);
                  setSelectedCategory(null);
                  setSearchQuery('');
                }}
                className="mt-3 px-4 py-2 rounded-xl bg-emerald-500 text-white text-xs font-bold hover:bg-emerald-600 transition"
              >
                {isEnMode ? 'View all scenarios' : 'Xem tất cả tình huống'}
              </button>
            </div>
          )}

          {/* KHỐI PHÂN TRANG (PAGINATION) KHI TỔNG SỐ LỚN HƠN ITEMS_PER_PAGE */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
              <div className="text-xs text-gray-500 dark:text-gray-400">
                {isEnMode ? (
                  <>
                    Showing{' '}
                    <strong className="text-gray-800 dark:text-gray-200">
                      {(currentPage - 1) * ITEMS_PER_PAGE + 1} -{' '}
                      {Math.min(currentPage * ITEMS_PER_PAGE, filteredScenarios.length)}
                    </strong>{' '}
                    of <strong className="text-gray-800 dark:text-gray-200">{filteredScenarios.length}</strong> scenarios
                  </>
                ) : (
                  <>
                    Hiển thị{' '}
                    <strong className="text-gray-800 dark:text-gray-200">
                      {(currentPage - 1) * ITEMS_PER_PAGE + 1} -{' '}
                      {Math.min(currentPage * ITEMS_PER_PAGE, filteredScenarios.length)}
                    </strong>{' '}
                    trên tổng số{' '}
                    <strong className="text-gray-800 dark:text-gray-200">{filteredScenarios.length}</strong> tình huống
                  </>
                )}
              </div>

              {/* Các nút bấm phân trang */}
              <div className="flex items-center space-x-1.5">
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-750 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center space-x-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{isEnMode ? 'Prev' : 'Trước'}</span>
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-8 h-8 rounded-xl text-xs font-bold transition flex items-center justify-center ${
                      currentPage === pageNum
                        ? 'bg-emerald-500 text-white shadow-xs'
                        : 'border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-750'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}

                <button
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-750 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center space-x-1"
                >
                  <span>{isEnMode ? 'Next' : 'Sau'}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        /* TAB LỊCH SỬ LUYỆN TẬP (TASK 3.6) */
        <ScenarioHistoryList
          historyItems={historyItems}
          onViewSession={(item) => {
            navigate(`/sessions/${item.id}/chat`);
          }}
          onDeleteItem={async (id) => {
            try {
              await deleteSessionApi(id);
            } catch (err) {
              console.warn('Xóa phiên trên server:', err.message);
            }
            const updated = historyItems.filter((h) => h.id !== id);
            setHistoryItems(updated);
            localStorage.setItem('speaking_ai_scenario_history', JSON.stringify(updated));
          }}
          onClearAll={async () => {
            if (!window.confirm('Bạn có chắc chắn muốn xóa toàn bộ lịch sử các phiên luyện tập không?')) {
              return;
            }
            try {
              await clearUserSessionsApi();
            } catch (err) {
              console.warn('Xóa toàn bộ lịch sử trên server:', err.message);
            }
            setHistoryItems([]);
            localStorage.removeItem('speaking_ai_scenario_history');
          }}
          onReplay={(item) => {
            const matched = scenarios.find((s) => s._id === item.scenarioId || s.title === item.scenarioTitle);
            if (matched) {
              setPreviewScenario(matched);
            } else {
              navigate(`/sessions/${item.scenarioId || 'demo'}/chat`);
            }
          }}
        />
      )}

      {/* Modal xem trước */}
      {previewScenario && (
        <ScenarioPreviewModal
          isOpen={Boolean(previewScenario)}
          scenario={previewScenario}
          savedProgress={getScenarioProgress(user, previewScenario)}
          onClose={() => setPreviewScenario(null)}
          onStartPractice={handleStartPractice}
          onResumePractice={handleResumePractice}
        />
      )}

      {/* Modal tạo tình huống mới */}
      {isCreateModalOpen && (
        <CreateScenarioModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onCreateScenario={handleCreateScenario}
        />
      )}

      {/* Overlay chuẩn bị phòng hội thoại khi nhấn Bắt đầu luyện nói */}
      <ConversationPreparingOverlay
        isOpen={Boolean(preparingScenario)}
        scenario={preparingScenario}
        onCancel={handleCancelPreparing}
      />
    </div>
  );
}
