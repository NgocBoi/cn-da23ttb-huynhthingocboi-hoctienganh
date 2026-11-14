import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  RotateCcw,
  CheckCircle2,
  Compass,
  Mic,
  Clock,
  History,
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
import ScenarioCard from '../components/scenarios/ScenarioCard';
import ScenarioPreviewModal from '../components/scenarios/ScenarioPreviewModal';
import CreateScenarioModal from '../components/scenarios/CreateScenarioModal';
import ScenarioHistoryList from '../components/scenarios/ScenarioHistoryList';
import ConversationPreparingOverlay from '../components/chat/ConversationPreparingOverlay';

const ITEMS_PER_PAGE = 6; // Số kịch bản trên mỗi trang

export default function ScenariosPage() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const navigate = useNavigate();

  // Tab điều hướng: 'all' (Tất cả) | 'in_progress' (Đang học) | 'history' (Lịch sử)
  const [activeTab, setActiveTab] = useState('all');

  // Bộ lọc Cấp độ: null (Tất cả) | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'
  const [selectedCefr, setSelectedCefr] = useState(null);

  // Bộ lọc Danh mục: null | 'Daily Life' | 'Travel' | 'Work'
  const [selectedCategory, setSelectedCategory] = useState(null);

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
          if (res?.data?.scenarios && res.data.scenarios.length > 0) {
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
  }, [activeTab, selectedCefr, selectedCategory]);

  // 3. Lọc danh sách tình huống
  const filteredScenarios = useMemo(() => {
    return scenarios.filter((item) => {
      // Khi chọn tab "Đang học": hiển thị tình huống người dùng đang luyện dở hoặc đã có trong lịch sử
      if (activeTab === 'in_progress') {
        const hasHistory = historyItems.some(
          (h) => h.scenarioId === item._id || h.scenarioTitle === item.title
        );
        if (!hasHistory && item.status !== 'in_progress') {
          return false;
        }
      }

      // Lọc theo Cấp độ CEFR
      if (selectedCefr && item.cefrLevel !== selectedCefr) {
        return false;
      }

      // Lọc theo Danh mục
      if (selectedCategory && item.category !== selectedCategory) {
        return false;
      }

      return true;
    });
  }, [scenarios, activeTab, selectedCefr, selectedCategory, historyItems]);

  // 4. Phân trang tình huống (Pagination)
  const totalPages = Math.max(1, Math.ceil(filteredScenarios.length / ITEMS_PER_PAGE));
  const paginatedScenarios = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredScenarios.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredScenarios, currentPage]);

  // Thống kê thực tế
  const totalScenariosCount = scenarios.length;
  const historyCount = historyItems.length;

  const completedScenarioCount = useMemo(() => {
    const completedSet = new Set();
    historyItems.forEach((item) => {
      if (item.status === 'completed' || (item.score && item.score >= 50)) {
        if (item.scenarioId) completedSet.add(item.scenarioId.toString());
      }
    });
    return completedSet.size;
  }, [historyItems]);

  const isCancelledRef = useRef(false);

  const handleCancelPreparing = () => {
    isCancelledRef.current = true;
    setPreparingScenario(null);
  };

  // Bắt đầu luyện nói
  const handleStartPractice = async (scenario) => {
    isCancelledRef.current = false;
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
      const sessionId = res?.data?.session?._id;
      if (sessionId) {
        navigate(`/sessions/${sessionId}/chat`, { state: { scenario } });
      } else {
        navigate(`/sessions/${scenario.slug || scenario._id || 'demo'}/chat`, { state: { scenario } });
      }
    } catch (err) {
      if (isCancelledRef.current) return;
      navigate(`/sessions/${scenario.slug || scenario._id || 'demo'}/chat`, { state: { scenario } });
    } finally {
      setPreparingScenario(null);
    }
  };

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

        <div className="flex items-center space-x-3 shrink-0">
          {/* Badge tiến độ hoàn thành dựa trên dữ liệu thực tế */}
          <div className="flex items-center space-x-2 px-3.5 py-2 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/40 text-xs font-bold text-emerald-700 dark:text-emerald-300 shadow-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>
              {isEnMode ? (
                <>
                  Completed: <strong>{completedScenarioCount}/{totalScenariosCount}</strong> scenarios
                </>
              ) : (
                <>
                  Đã hoàn thành: <strong>{completedScenarioCount}/{totalScenariosCount}</strong> kịch bản
                </>
              )}
            </span>
          </div>

          {/* Nút Tạo tình huống */}
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-primary-600 to-emerald-600 hover:from-primary-700 hover:to-emerald-700 text-white text-xs font-extrabold flex items-center space-x-2 shadow-md shadow-primary-600/20 transition"
          >
            <Plus className="w-4 h-4" />
            <span>{isEnMode ? 'Create Scenario' : 'Tạo tình huống'}</span>
          </button>
        </div>
      </div>

      {/* 2. HÀNG BỘ LỌC ĐIỀU HƯỚNG CHUẨN THIẾT KẾ THAM KHẢO */}
      <div className="bg-gray-100 dark:bg-gray-800/90 p-1 rounded-2xl flex flex-wrap items-center justify-between gap-4 py-1 border border-gray-200/70 dark:border-gray-750">
        {/* CỤM NÚT BÊN TRÁI: Tất cả | Đang học | Lịch sử */}
        <div className="flex items-center space-x-2.5">
          {/* Nút 1: Tất cả */}
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all duration-200 flex items-center space-x-2 ${
              activeTab === 'all'
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-750 shadow-xs'
            }`}
          >
            <span>{isEnMode ? 'All' : 'Tất cả'}</span>
          </button>

          {/* Nút 2: Đang học */}
          <button
            type="button"
            onClick={() => setActiveTab('in_progress')}
            className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all duration-200 flex items-center space-x-2 ${
              activeTab === 'in_progress'
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-750 shadow-xs'
            }`}
          >
            <span>{isEnMode ? 'In Progress' : 'Đang học'}</span>
          </button>

          {/* Nút 3: Lịch sử */}
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all duration-200 flex items-center space-x-2 ${
              activeTab === 'history'
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-750 shadow-xs'
            }`}
          >
            <span>{isEnMode ? 'History' : 'Lịch sử'}</span>
          </button>
        </div>

        {/* CỤM NÚT BÊN PHẢI: CẤP ĐỘ CEFR: Tất cả | A1 | A2 | B1 | B2 | C1 | C2 */}
        {activeTab !== 'history' && (
          <div className="flex items-center space-x-1.5 sm:space-x-2">
            {/* Nút Tất cả cấp độ */}
            <button
              type="button"
              onClick={() => setSelectedCefr(null)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all duration-200 ${
                selectedCefr === null
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-750 shadow-xs'
              }`}
            >
              {isEnMode ? 'All' : 'Tất cả'}
            </button>

            {/* Các cấp độ CEFR A1 -> C2 dạng viên thuốc tròn */}
            {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((lvl) => {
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
                {activeTab === 'in_progress'
                  ? isEnMode
                    ? 'You do not have any scenarios in progress yet. Choose a scenario under "All" to start practicing!'
                    : 'Bạn chưa có tình huống nào đang học dở dang. Hãy chọn một tình huống ở mục "Tất cả" để bắt đầu nhé!'
                  : isEnMode
                  ? 'No scenarios found matching the selected level.'
                  : 'Không tìm thấy tình huống nào phù hợp với cấp độ đã chọn.'}
              </p>
              <button
                onClick={() => {
                  setActiveTab('all');
                  setSelectedCefr(null);
                  setSelectedCategory(null);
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
          onClose={() => setPreviewScenario(null)}
          onStartPractice={handleStartPractice}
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
