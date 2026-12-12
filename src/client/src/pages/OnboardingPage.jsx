import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Sparkles,
  Check,
  ArrowLeft,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  getOnboardingSurveyApi,
  submitOnboardingSurveyApi
} from '../services/onboardingService';

function getSafeRedirect(search) {
  const raw = new URLSearchParams(search).get('redirect');
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return null;
  return raw;
}

export default function OnboardingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, updateUser } = useAuth();
  const safeRedirect = getSafeRedirect(location.search);

  const [questions, setQuestions] = useState([]);
  const [loadingSurvey, setLoadingSurvey] = useState(true);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [answers, setAnswers] = useState(() => ({
    learningGoal: user?.learningGoal || 'Daily Life',
    focusSkills:
      user?.onboardingProfile?.focusSkills?.length > 0
        ? user.onboardingProfile.focusSkills
        : ['speaking_reflex'],
    favoriteTopics:
      user?.onboardingProfile?.favoriteTopics?.length > 0
        ? user.onboardingProfile.favoriteTopics
        : ['food', 'hobbies'],
    selfAssessedLevel: user?.onboardingProfile?.selfAssessedLevel || 'elementary',
    dailyGoalMinutes: String(user?.onboardingProfile?.dailyGoalMinutes || 15)
  }));

  useEffect(() => {
    const loadSurvey = async () => {
      try {
        setLoadingSurvey(true);
        const res = await getOnboardingSurveyApi();
        setQuestions(res.data?.questions || []);
      } catch (err) {
        setError(err.message || 'Không thể tải bộ câu hỏi khảo sát.');
      } finally {
        setLoadingSurvey(false);
      }
    };
    loadSurvey();
  }, []);

  const currentQuestion = questions[currentIdx];
  const totalSteps = questions.length || 5;

  const isOptionSelected = (qKey, optId, mode) => {
    const val = answers[qKey];
    if (mode === 'multi') {
      return Array.isArray(val) && val.includes(optId);
    }
    return String(val) === String(optId);
  };

  const handleSelectOption = (question, optId) => {
    setError('');
    const { key, selectionMode, maxSelect = 1 } = question;

    if (selectionMode === 'single') {
      setAnswers((prev) => ({ ...prev, [key]: optId }));
      return;
    }

    setAnswers((prev) => {
      const currList = Array.isArray(prev[key]) ? prev[key] : [];
      if (currList.includes(optId)) {
        return { ...prev, [key]: currList.filter((item) => item !== optId) };
      }
      if (currList.length >= maxSelect) {
        // Thay lựa chọn cũ nhất nếu người dùng đã chạm ngưỡng maxSelect để thao tác mượt
        return { ...prev, [key]: [...currList.slice(1), optId] };
      }
      return { ...prev, [key]: [...currList, optId] };
    });
  };

  const canProceedCurrent = () => {
    if (!currentQuestion) return false;
    const val = answers[currentQuestion.key];
    if (currentQuestion.selectionMode === 'multi') {
      return Array.isArray(val) && val.length >= (currentQuestion.minSelect || 1);
    }
    return Boolean(val);
  };

  const handleNextOrSubmit = async () => {
    if (!canProceedCurrent()) {
      setError('Vui lòng chọn ít nhất một phương án trước khi tiếp tục.');
      return;
    }

    if (currentIdx < questions.length - 1) {
      setCurrentIdx((prev) => prev + 1);
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      const res = await submitOnboardingSurveyApi({
        learningGoal: answers.learningGoal,
        focusSkills: answers.focusSkills,
        favoriteTopics: answers.favoriteTopics,
        selfAssessedLevel: answers.selfAssessedLevel,
        dailyGoalMinutes: Number(answers.dailyGoalMinutes || 15)
      });

      if (res.data?.user) {
        updateUser(res.data.user);
      }
      navigate(safeRedirect || '/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Không thể lưu thiết lập học tập. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingSurvey) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
            Đang chuẩn bị khảo sát cá nhân hóa...
          </p>
        </div>
      </div>
    );
  }

  // MÀN HÌNH KHẢO SÁT TỪNG CÂU (5 BƯỚC NGẮN GỌN)
  const isTopicGrid = currentQuestion?.key === 'favoriteTopics';
  const currentAnswerVal = currentQuestion ? answers[currentQuestion.key] : null;
  const selectedCount = Array.isArray(currentAnswerVal) ? currentAnswerVal.length : currentAnswerVal ? 1 : 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 via-white to-emerald-50/30 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 p-4 sm:p-6 lg:p-12 flex items-center justify-center">
      <div className="max-w-2xl w-full">
        {/* Progress Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-xs font-bold text-gray-500 dark:text-gray-400 mb-2">
            <span>
              Câu {currentIdx + 1} / {totalSteps}
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-300"
              style={{ width: `${Math.round(((currentIdx + 1) / totalSteps) * 100)}%` }}
            />
          </div>
        </div>

        {/* Question Card */}
        {currentQuestion && (
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-xl border border-gray-100 dark:border-gray-700">
            <div className="mb-6">
              <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white leading-snug">
                {currentQuestion.title}
              </h1>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex items-center gap-2 text-xs font-medium text-rose-700 dark:text-rose-300">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Options */}
            <div
              className={
                isTopicGrid
                  ? 'grid grid-cols-2 sm:grid-cols-3 gap-3'
                  : 'space-y-3'
              }
            >
              {(currentQuestion.options || []).map((opt) => {
                const selected = isOptionSelected(
                  currentQuestion.key,
                  opt.id,
                  currentQuestion.selectionMode
                );

                if (isTopicGrid) {
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectOption(currentQuestion, opt.id)}
                      className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between ${
                        selected
                          ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 shadow-xs'
                          : 'border-gray-200/80 dark:border-gray-700 hover:border-emerald-300 bg-white dark:bg-gray-800'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-2xl">{opt.icon || '✨'}</span>
                        {selected && (
                          <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-extrabold text-gray-900 dark:text-white">
                          {opt.label}
                        </p>
                        {opt.description && (
                          <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">
                            {opt.description}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectOption(currentQuestion, opt.id)}
                    className={`w-full p-4 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-start gap-3.5 ${
                      selected
                        ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 shadow-xs'
                        : 'border-gray-200/80 dark:border-gray-700 hover:border-emerald-300 bg-white dark:bg-gray-800'
                    }`}
                  >
                    {opt.icon && (
                      <span className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-700/70 flex items-center justify-center text-xl shrink-0">
                        {opt.icon}
                      </span>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold text-gray-900 dark:text-white">
                          {opt.label}
                        </span>
                        {opt.badge && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/70 text-emerald-700 dark:text-emerald-300 text-[10px] font-black">
                            {opt.badge}
                          </span>
                        )}
                      </div>
                      {opt.description && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                          {opt.description}
                        </p>
                      )}
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-1 ${
                        selected
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-gray-300 dark:border-gray-600'
                      }`}
                    >
                      {selected && <Check className="w-3 h-3" />}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Footer Navigation */}
            <div className="mt-7 pt-5 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between gap-3">
              {currentIdx > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setCurrentIdx((prev) => Math.max(0, prev - 1));
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Quay lại</span>
                </button>
              ) : (
                <div />
              )}

              <button
                type="button"
                disabled={submitting || !canProceedCurrent()}
                onClick={handleNextOrSubmit}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold shadow-md shadow-emerald-600/20 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <span>Đang thiết lập...</span>
                ) : currentIdx === questions.length - 1 ? (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Hoàn tất & Vào Dashboard</span>
                  </>
                ) : (
                  <>
                    <span>Tiếp tục</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
