import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Volume2,
  Mic,
  Square,
  RotateCcw,
  ArrowRight,
  ArrowLeft,
  X,
  Sparkles,
  CheckCircle2,
  Award,
  AlertCircle,
  PlayCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../contexts/AuthContext';
import { getPlacementQuestionsApi, submitPlacementTestApi } from '../services/placementService';

export default function PlacementTestPage() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState([]);
  const [presentedQuestionIds, setPresentedQuestionIds] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Lưu câu trả lời của người học
  const [part1Answers, setPart1Answers] = useState({});
  const [part2Answers, setPart2Answers] = useState({});
  const [part3SpeakingResponses, setPart3SpeakingResponses] = useState({});

  // Trạng thái thu âm cho phần 3
  const [isRecording, setIsRecording] = useState(false);
  const [recognition, setRecognition] = useState(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Trạng thái nộp bài & kết quả
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  // 1. Tải ngân hàng câu hỏi
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        setLoading(true);
        const res = await getPlacementQuestionsApi();
        const { vocabGrammar, listening, speaking } = res.data.parts;
        const all = [...vocabGrammar, ...listening, ...speaking];
        setQuestions(all);
        setPresentedQuestionIds(res.data.questionIds || all.map((q) => q._id));
      } catch (err) {
        setError(err.message || 'Không thể tải đề kiểm tra. Vui lòng thử lại sau.');
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, []);

  // 2. Khởi tạo SpeechRecognition (Web Speech API) cho phần Nói
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';

      rec.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
        }
        if (transcript) {
          const currentQ = questions[currentIndex];
          if (currentQ) {
            setPart3SpeakingResponses((prev) => ({
              ...prev,
              [currentQ._id]: transcript,
            }));
          }
        }
      };

      rec.onerror = (e) => {
        console.warn('SpeechRecognition error:', e.error);
        setIsRecording(false);
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      setRecognition(rec);
    }
  }, [currentIndex, questions]);

  // 3. Phát âm thanh TTS cho câu thoại
  const handlePlayAudio = (text) => {
    if (!('speechSynthesis' in window)) {
      alert('Trình duyệt của bạn không hỗ trợ tính năng đọc âm thanh (Speech Synthesis).');
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;

    utterance.onstart = () => setIsPlayingAudio(true);
    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);

    window.speechSynthesis.speak(utterance);
  };

  // 4. Bật / Tắt thu âm giọng nói
  const toggleRecording = () => {
    if (!recognition) {
      alert('Trình duyệt của bạn không hỗ trợ nhận diện giọng nói Web Speech API. Bạn có thể gõ câu trả lời vào ô văn bản phía dưới.');
      return;
    }

    if (isRecording) {
      recognition.stop();
      setIsRecording(false);
    } else {
      try {
        recognition.start();
        setIsRecording(true);
      } catch (err) {
        console.error('Không thể bắt đầu thu âm:', err);
      }
    }
  };

  // 5. Chọn đáp án cho phần 1 & 2
  const handleSelectOption = (questionId, optionId, part) => {
    if (part === 1) {
      setPart1Answers((prev) => ({ ...prev, [questionId]: optionId }));
    } else if (part === 2) {
      setPart2Answers((prev) => ({ ...prev, [questionId]: optionId }));
    }
  };

  // 6. Nộp bài kiểm tra
  const handleSubmitTest = async () => {
    try {
      setSubmitting(true);
      setError('');

      const learningGoal = sessionStorage.getItem('speaking_ai_temp_goal') || 'Daily Life';

      const payload = {
        learningGoal,
        questionIds: presentedQuestionIds,
        part1Answers,
        part2Answers,
        part3SpeakingResponses,
      };

      const res = await submitPlacementTestApi(payload);
      setResult(res.data);
      updateUser(res.data.user);

      // Bắn pháo hoa ăn mừng hoàn thành
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch (err) {
      setError(err.message || 'Không thể nộp bài kiểm tra. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-3 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-bold text-gray-500 dark:text-gray-400">
            Đang tải đề đánh giá năng lực ban đầu...
          </p>
        </div>
      </div>
    );
  }

  // ==========================================
  // MÀN HÌNH 2C: KẾT QUẢ ĐÁNH GIÁ (SAU KHI NỘP BÀI)
  // ==========================================
  if (result) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 via-white to-primary-50/40 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 p-4 sm:p-6 lg:p-12 flex items-center justify-center">
        <div className="max-w-2xl w-full bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-10 shadow-2xl border border-gray-100 dark:border-gray-700 space-y-6 animate-fadeIn">
          {/* Header kết quả */}
          <div className="text-center pb-4 border-b border-gray-100 dark:border-gray-700">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-xs font-black border border-amber-300 dark:border-amber-800 mb-3">
              <Sparkles className="w-4 h-4" />
              <span>+{result.xpAwarded || 30} XP THƯỞNG HOÀN THÀNH</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">
              Kết Quả Ước Lượng Năng Lực Ban Đầu
            </h1>
            <p className="text-xs text-gray-400 mt-2 max-w-lg mx-auto leading-relaxed">
              *Lưu ý: Kết quả mang tính tham khảo nhằm đề xuất bài học & mức hỗ trợ phù hợp, có thể tự động điều chỉnh trong quá trình bạn luyện tập giao tiếp.
            </p>
          </div>

          {/* 1. Đánh giá theo từng kỹ năng */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              1. Đánh giá theo từng khía cạnh năng lực:
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-700/40 border border-gray-100 dark:border-gray-700">
                <span className="text-xs text-gray-500 dark:text-gray-400 block mb-1">
                  📘 Từ vựng & Ngữ pháp
                </span>
                <span className="text-lg font-black text-gray-900 dark:text-white">
                  {result.skillBreakdown?.vocabGrammar?.correct} / {result.skillBreakdown?.vocabGrammar?.total} câu
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-700/40 border border-gray-100 dark:border-gray-700">
                <span className="text-xs text-gray-500 dark:text-gray-400 block mb-1">
                  🎧 Kỹ năng Nghe hiểu
                </span>
                <span className="text-lg font-black text-gray-900 dark:text-white">
                  {result.skillBreakdown?.listening?.correct} / {result.skillBreakdown?.listening?.total} câu
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-700/40 border border-gray-100 dark:border-gray-700">
                <span className="text-xs text-gray-500 dark:text-gray-400 block mb-1">
                  🎙️ Kỹ năng Nói (AI)
                </span>
                <span className="text-lg font-black text-primary-600 dark:text-primary-400">
                  {result.skillBreakdown?.speaking?.rating || 'Khá'}
                </span>
              </div>
            </div>
          </div>

          {/* 2. Đề xuất cấp độ ban đầu */}
          <div className="p-5 rounded-2xl bg-primary-50 dark:bg-primary-950/40 border border-primary-200 dark:border-primary-800/60 space-y-2">
            <h3 className="text-xs font-bold text-primary-800 dark:text-primary-300 uppercase tracking-wider">
              🎯 Đề xuất lộ trình cho bạn:
            </h3>
            <div className="flex items-baseline space-x-2">
              <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">
                Mức độ khó ban đầu:
              </span>
              <span className="text-xl font-black text-primary-700 dark:text-primary-300">
                Cấp độ {result.estimatedLevel}
              </span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              <span className="font-semibold text-gray-700 dark:text-gray-300">Mức độ hỗ trợ:</span>{' '}
              {result.supportLevel}
            </p>
          </div>

          {/* 3. Tình huống gợi ý bắt đầu */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Tình huống gợi ý bắt đầu ngay:
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {result.recommendedScenarios?.map((s, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex items-start space-x-3"
                >
                  <span className="text-2xl">{s.emoji}</span>
                  <div>
                    <h4 className="font-bold text-xs text-gray-900 dark:text-white">
                      {s.title}
                    </h4>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 line-clamp-2 mt-0.5">
                      {s.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Nút hành động */}
          <div className="pt-4 flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={() => navigate('/scenarios')}
              className="w-full sm:flex-1 py-3.5 px-6 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-extrabold text-sm shadow-lg shadow-primary-600/30 transition flex items-center justify-center space-x-2"
            >
              <PlayCircle className="w-5 h-5" />
              <span>Bắt đầu với Tình huống đề xuất</span>
            </button>

            <button
              onClick={() => navigate('/dashboard')}
              className="w-full sm:w-auto py-3.5 px-5 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-bold transition"
            >
              Vào Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // MÀN HÌNH 2B: LÀM BÀI TEST 3 PHẦN
  // ==========================================
  const currentQ = questions[currentIndex];
  const isPart1 = currentQ?.part === 1;
  const isPart2 = currentQ?.part === 2;
  const isPart3 = currentQ?.part === 3;

  const currentAnswer = isPart1
    ? part1Answers[currentQ?._id]
    : isPart2
    ? part2Answers[currentQ?._id]
    : null;

  const isLastQuestion = currentIndex === questions.length - 1;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-6 lg:p-10 flex flex-col justify-between">
      {/* Header bar bài test */}
      <div className="max-w-3xl mx-auto w-full mb-6">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => {
              if (window.confirm('Bạn có chắc chắn muốn thoát bài kiểm tra?')) {
                navigate('/onboarding');
              }
            }}
            className="text-xs font-bold text-gray-500 hover:text-rose-600 flex items-center space-x-1"
          >
            <X className="w-4 h-4" />
            <span>Thoát / Bỏ qua</span>
          </button>

          <span className="text-xs font-black text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950 px-3 py-1 rounded-full border border-primary-200 dark:border-primary-800">
            Câu {currentIndex + 1} / {questions.length}
          </span>
        </div>

        {/* Step Indicator 3 Phần */}
        <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold">
          <div
            className={`py-2 px-3 rounded-xl border transition ${
              isPart1
                ? 'border-primary-600 bg-primary-50 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300 shadow-sm'
                : currentIndex > 3
                ? 'border-emerald-300 text-emerald-600 bg-emerald-50/50'
                : 'border-gray-200 dark:border-gray-700 text-gray-400'
            }`}
          >
            1. Từ vựng & Ngữ pháp {currentIndex > 3 ? '✓' : ''}
          </div>

          <div
            className={`py-2 px-3 rounded-xl border transition ${
              isPart2
                ? 'border-primary-600 bg-primary-50 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300 shadow-sm'
                : currentIndex > 7
                ? 'border-emerald-300 text-emerald-600 bg-emerald-50/50'
                : 'border-gray-200 dark:border-gray-700 text-gray-400'
            }`}
          >
            2. Nghe hiểu {currentIndex > 7 ? '✓' : ''}
          </div>

          <div
            className={`py-2 px-3 rounded-xl border transition ${
              isPart3
                ? 'border-primary-600 bg-primary-50 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300 shadow-sm'
                : 'border-gray-200 dark:border-gray-700 text-gray-400'
            }`}
          >
            3. Kỹ năng Nói
          </div>
        </div>
      </div>

      {/* Nội dung câu hỏi chính */}
      <main className="max-w-3xl mx-auto w-full flex-1 flex flex-col justify-center my-4">
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-10 shadow-xl border border-gray-100 dark:border-gray-700/80">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold">
              {error}
            </div>
          )}

          {/* Phần 1: Từ vựng & Ngữ pháp */}
          {isPart1 && (
            <div className="space-y-6 animate-fadeIn">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest block">
                Phần 1: Chọn từ / cụm từ chính xác điền vào chỗ trống
              </span>

              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white leading-relaxed">
                {currentQ.questionText}
              </h2>

              <div className="space-y-3 pt-2">
                {currentQ.options?.map((opt) => {
                  const isSelected = currentAnswer === opt.id;
                  return (
                    <div
                      key={opt.id}
                      onClick={() => handleSelectOption(currentQ._id, opt.id, 1)}
                      className={`p-4 rounded-2xl border-2 cursor-pointer transition flex items-center justify-between ${
                        isSelected
                          ? 'border-primary-600 bg-primary-50/50 dark:bg-primary-950/40 text-primary-700 dark:text-primary-300'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-800'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <span
                          className={`w-7 h-7 rounded-lg font-black text-xs flex items-center justify-center ${
                            isSelected
                              ? 'bg-primary-600 text-white'
                              : 'bg-gray-100 dark:bg-gray-700 text-gray-500'
                          }`}
                        >
                          {opt.id}
                        </span>
                        <span className="font-semibold text-sm">{opt.text}</span>
                      </div>
                      {isSelected && <CheckCircle2 className="w-5 h-5 text-primary-600" />}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Phần 2: Kỹ năng Nghe hiểu */}
          {isPart2 && (
            <div className="space-y-6 animate-fadeIn">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest block">
                Phần 2: Nghe đoạn hội thoại và chọn đáp án chính xác
              </span>

              {/* Nút nghe âm thanh TTS */}
              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-700/40 border border-gray-200 dark:border-gray-600 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => handlePlayAudio(currentQ.audioText)}
                    disabled={isPlayingAudio}
                    className="w-12 h-12 rounded-xl bg-primary-600 hover:bg-primary-700 text-white flex items-center justify-center shadow-md shadow-primary-600/30 transition disabled:opacity-50"
                  >
                    <Volume2 className="w-6 h-6 animate-pulse" />
                  </button>
                  <div>
                    <span className="text-xs font-bold text-gray-900 dark:text-white block">
                      {isPlayingAudio ? 'Đang phát âm thanh...' : 'Nhấn nút để nghe đoạn hội thoại'}
                    </span>
                    <span className="text-[11px] text-gray-400">
                      Bạn có thể nhấn nghe lại nhiều lần
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handlePlayAudio(currentQ.audioText)}
                  className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 text-xs font-semibold hover:bg-gray-100 dark:hover:bg-gray-600 transition"
                >
                  Phát lại 🔄
                </button>
              </div>

              <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">
                {currentQ.questionText}
              </h2>

              <div className="space-y-3 pt-2">
                {currentQ.options?.map((opt) => {
                  const isSelected = currentAnswer === opt.id;
                  return (
                    <div
                      key={opt.id}
                      onClick={() => handleSelectOption(currentQ._id, opt.id, 2)}
                      className={`p-4 rounded-2xl border-2 cursor-pointer transition flex items-center justify-between ${
                        isSelected
                          ? 'border-primary-600 bg-primary-50/50 dark:bg-primary-950/40 text-primary-700 dark:text-primary-300'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-800'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <span
                          className={`w-7 h-7 rounded-lg font-black text-xs flex items-center justify-center ${
                            isSelected
                              ? 'bg-primary-600 text-white'
                              : 'bg-gray-100 dark:bg-gray-700 text-gray-500'
                          }`}
                        >
                          {opt.id}
                        </span>
                        <span className="font-semibold text-sm">{opt.text}</span>
                      </div>
                      {isSelected && <CheckCircle2 className="w-5 h-5 text-primary-600" />}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Phần 3: Kỹ năng Nói */}
          {isPart3 && (
            <div className="space-y-6 animate-fadeIn">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest block">
                Phần 3: Đóng vai trả lời bằng giọng nói (Voice Speaking)
              </span>

              {/* Lời thoại của nhân vật đối thoại */}
              <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 flex items-start space-x-4">
                <div className="text-3xl">🤖💬</div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                      Nhân vật AI nói:
                    </span>
                    <button
                      onClick={() => handlePlayAudio(currentQ.audioText)}
                      className="text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:underline flex items-center space-x-1"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Nghe lại</span>
                    </button>
                  </div>
                  <p className="text-base font-bold text-gray-900 dark:text-white italic">
                    "{currentQ.audioText}"
                  </p>
                </div>
              </div>

              {/* Hướng dẫn nhiệm vụ */}
              <div className="text-xs text-gray-600 dark:text-gray-300">
                <span className="font-bold text-gray-900 dark:text-white">Nhiệm vụ của bạn:</span>{' '}
                {currentQ.questionText}
              </div>

              {/* Khung thu âm giọng nói */}
              <div className="p-5 rounded-2xl border-2 border-dashed border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900/50 text-center space-y-4">
                <div className="flex items-center justify-center space-x-3">
                  <button
                    onClick={toggleRecording}
                    className={`px-6 py-3.5 rounded-2xl font-bold text-sm shadow-md transition flex items-center space-x-2 ${
                      isRecording
                        ? 'bg-rose-600 text-white hover:bg-rose-700 animate-pulse'
                        : 'bg-primary-600 text-white hover:bg-primary-700'
                    }`}
                  >
                    {isRecording ? (
                      <>
                        <Square className="w-4 h-4 fill-white" />
                        <span>Dừng thu âm</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-4 h-4" />
                        <span>Nhấn để nói (Bắt đầu thu âm)</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Hiển thị văn bản đã ghi nhận */}
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 mb-1 text-left">
                    Văn bản ghi nhận từ giọng nói (hoặc gõ trực tiếp):
                  </label>
                  <textarea
                    value={part3SpeakingResponses[currentQ._id] || ''}
                    onChange={(e) =>
                      setPart3SpeakingResponses({
                        ...part3SpeakingResponses,
                        [currentQ._id]: e.target.value,
                      })
                    }
                    placeholder="Nói vào micro để văn bản xuất hiện tại đây, hoặc bạn có thể tự gõ câu trả lời..."
                    rows={2}
                    className="w-full p-3 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:border-primary-500"
                  />
                </div>

                {currentQ.contextPrompt && (
                  <p className="text-[11px] text-gray-400 italic">
                    {currentQ.contextPrompt}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer điều hướng câu hỏi */}
      <footer className="max-w-3xl mx-auto w-full flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-800">
        <button
          onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
          disabled={currentIndex === 0}
          className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-xs font-bold transition flex items-center space-x-1.5 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Câu trước</span>
        </button>

        {!isLastQuestion ? (
          <button
            onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
            className="px-6 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold shadow-md shadow-primary-600/30 transition flex items-center space-x-1.5"
          >
            <span>Câu tiếp theo</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={handleSubmitTest}
            disabled={submitting}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-lg shadow-emerald-600/30 transition flex items-center space-x-1.5 disabled:opacity-50"
          >
            <span>{submitting ? 'Đang phân tích...' : 'Nộp bài & Xem kết quả'}</span>
            <Sparkles className="w-4 h-4" />
          </button>
        )}
      </footer>
    </div>
  );
}
