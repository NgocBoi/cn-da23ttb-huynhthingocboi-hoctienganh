import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Target, Compass, Sparkles, Check, ArrowRight, ArrowLeft, BookOpen, Plane, Briefcase, Award } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { selfSelectCefrLevelApi } from '../services/placementService';

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();

  const [step, setStep] = useState(1);
  const [selectedGoal, setSelectedGoal] = useState('Daily Life');
  const [method, setMethod] = useState(null); // 'test' | 'self'
  const [selectedCefr, setSelectedCefr] = useState('A2');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const goals = [
    {
      id: 'Daily Life',
      title: 'Giao tiếp đời sống hàng ngày',
      desc: 'Quán cà phê, nhà hàng, mua sắm, hỏi đường, trò chuyện cùng bạn bè.',
      icon: CoffeeIcon,
    },
    {
      id: 'Travel',
      title: 'Du lịch & Khám phá thế giới',
      desc: 'Thủ tục sân bay, khách sạn, ga tàu, tham quan và xử lý sự cố khi du lịch.',
      icon: Plane,
    },
    {
      id: 'Work',
      title: 'Công việc & Phỏng vấn tuyển dụng',
      desc: 'Phỏng vấn xin việc, trao đổi với đồng nghiệp, viết email và đàm phán.',
      icon: Briefcase,
    },
  ];

  const cefrLevels = [
    {
      level: 'A1',
      title: 'Căn bản (Beginner)',
      desc: 'Biết các từ và câu đơn giản, cần nhiều thời gian để ghép câu và phản xạ.',
    },
    {
      level: 'A2',
      title: 'Sơ cấp (Elementary)',
      desc: 'Giao tiếp được các câu quen thuộc về bản thân, mua sắm, gọi món.',
    },
    {
      level: 'B1',
      title: 'Trung cấp (Intermediate)',
      desc: 'Hiểu ý chính các cuộc trò chuyện công việc, du lịch, tự tin diễn đạt ý kiến.',
    },
    {
      level: 'B2',
      title: 'Trung cấp trên (Upper-Intermediate)',
      desc: 'Giao tiếp khá trôi chảy với người bản xứ, vốn từ đa dạng và cấu trúc phức tạp.',
    },
    {
      level: 'C1',
      title: 'Cao cấp (Advanced)',
      desc: 'Diễn đạt lưu loát, tự nhiên và linh hoạt trong mọi bối cảnh chuyên môn.',
    },
  ];

  function CoffeeIcon(props) {
    return <span {...props} className="text-xl">☕</span>;
  }

  const handleFinishSelfSelect = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await selfSelectCefrLevelApi({
        cefrLevel: selectedCefr,
        learningGoal: selectedGoal,
      });

      updateUser(res.data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Không thể lưu lựa chọn trình độ.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartPlacementTest = () => {
    // Lưu tạm mục tiêu học tập vào sessionStorage để PlacementTestPage lấy
    sessionStorage.setItem('speaking_ai_temp_goal', selectedGoal);
    navigate('/placement-test');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 via-white to-primary-50/30 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 p-4 sm:p-6 lg:p-12 flex items-center justify-center">
      <div className="max-w-2xl w-full">
        {/* Step Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-xs font-bold text-gray-400 mb-2">
            <span className={step >= 1 ? 'text-primary-600 dark:text-primary-400' : ''}>
              Bước 1: Mục tiêu học tập
            </span>
            <span className={step >= 2 ? 'text-primary-600 dark:text-primary-400' : ''}>
              Bước 2: Xác định trình độ
            </span>
          </div>
          <div className="h-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary-600 transition-all duration-300"
              style={{ width: step === 1 ? '50%' : '100%' }}
            />
          </div>
        </div>

        {/* Card chính */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-10 shadow-xl border border-gray-100 dark:border-gray-700/80">
          {error && (
            <div className="mb-6 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-semibold">
              {error}
            </div>
          )}

          {/* BƯỚC 1: CHỌN MỤC TIÊU HỌC TẬP */}
          {step === 1 && (
            <div className="space-y-6 animate-fadeIn">
              <div className="text-center sm:text-left">
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-primary-100 dark:bg-primary-950 text-primary-700 dark:text-primary-300 text-xs font-bold mb-3">
                  <Target className="w-4 h-4" />
                  <span>Cá nhân hóa trải nghiệm</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
                  Mục tiêu luyện nói tiếng Anh chính của bạn là gì?
                </h1>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
                  SpeakingAI sẽ ưu tiên gợi ý các tình huống thực tế sát nhất với nhu cầu của bạn.
                </p>
              </div>

              {/* Danh sách Card xếp dọc theo PRD */}
              <div className="space-y-3 pt-2">
                {goals.map((g) => {
                  const Icon = g.icon;
                  const isSelected = selectedGoal === g.id;
                  return (
                    <div
                      key={g.id}
                      onClick={() => setSelectedGoal(g.id)}
                      className={`p-5 rounded-2xl border-2 cursor-pointer transition-all flex items-start space-x-4 ${
                        isSelected
                          ? 'border-primary-600 bg-primary-50/50 dark:bg-primary-950/40 shadow-sm'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-800'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${
                          isSelected
                            ? 'bg-primary-600 text-white'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h3 className="font-bold text-sm sm:text-base text-gray-900 dark:text-white">
                            {g.title}
                          </h3>
                          {isSelected && <Check className="w-5 h-5 text-primary-600 flex-shrink-0" />}
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                          {g.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Nút Tiếp tục */}
              <div className="pt-4 flex justify-end">
                <button
                  onClick={() => setStep(2)}
                  className="px-6 py-3.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-sm shadow-md shadow-primary-600/30 transition flex items-center space-x-2"
                >
                  <span>Tiếp tục</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* BƯỚC 2: PHƯƠNG THỨC XÁC ĐỊNH TRÌNH ĐỘ */}
          {step === 2 && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-primary-100 dark:bg-primary-950 text-primary-700 dark:text-primary-300 text-xs font-bold mb-3">
                  <Award className="w-4 h-4" />
                  <span>Xác định cấp độ khởi đầu</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
                  Bạn muốn chọn trình độ bằng cách nào?
                </h1>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Kết quả chỉ mang tính tham khảo để điều chỉnh từ vựng và tốc độ nói của AI, bạn có thể thay đổi bất cứ lúc nào trong hồ sơ.
                </p>
              </div>

              {/* 2 Lựa chọn chính: Làm bài test HOẶC Tự chọn */}
              {method === null && (
                <div className="space-y-4 pt-2">
                  {/* Option 1: Làm bài test */}
                  <div
                    onClick={handleStartPlacementTest}
                    className="p-6 rounded-2xl border-2 border-primary-500 bg-primary-50/40 dark:bg-primary-950/30 hover:bg-primary-50 dark:hover:bg-primary-950/50 cursor-pointer transition shadow-sm group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2 text-primary-700 dark:text-primary-300 font-extrabold text-base">
                        <Sparkles className="w-5 h-5 text-primary-600" />
                        <span>Làm bài kiểm tra đánh giá ngắn (~5 phút)</span>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-[10px] font-black border border-amber-300 dark:border-amber-800">
                        +30 XP ⚡
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                      10 câu hỏi ngắn gồm Từ vựng, Nghe hiểu và Kỹ năng nói với AI để ước lượng khách quan năng lực hiện tại của bạn.
                    </p>
                    <div className="mt-4 inline-flex items-center space-x-1.5 text-xs font-bold text-primary-600 dark:text-primary-400 group-hover:translate-x-1 transition">
                      <span>Bắt đầu bài kiểm tra</span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Option 2: Tự chọn */}
                  <div
                    onClick={() => setMethod('self')}
                    className="p-6 rounded-2xl border-2 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-800 cursor-pointer transition shadow-sm group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold text-base text-gray-900 dark:text-white">
                        Tôi đã biết trình độ của mình (Tự chọn A1 – C1)
                      </h3>
                      <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-gray-600 dark:group-hover:text-white group-hover:translate-x-1 transition" />
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                      Bỏ qua bài kiểm tra và tự chọn mức độ bạn cảm thấy phù hợp nhất để bắt đầu luyện tập ngay lập tức.
                    </p>
                  </div>

                  {/* Nút quay lại bước 1 */}
                  <div className="pt-2 flex justify-start">
                    <button
                      onClick={() => setStep(1)}
                      className="px-4 py-2 rounded-xl text-gray-500 hover:text-gray-900 dark:hover:text-white text-xs font-bold flex items-center space-x-1 transition"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Quay lại bước trước</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Giao diện TỰ CHỌN TRÌNH ĐỘ (Card xếp dọc A1 - C1) */}
              {method === 'self' && (
                <div className="space-y-4 pt-2">
                  <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                    {cefrLevels.map((lvl) => {
                      const isSelected = selectedCefr === lvl.level;
                      return (
                        <div
                          key={lvl.level}
                          onClick={() => setSelectedCefr(lvl.level)}
                          className={`p-4 rounded-2xl border-2 cursor-pointer transition flex items-start space-x-3 ${
                            isSelected
                              ? 'border-primary-600 bg-primary-50/50 dark:bg-primary-950/40'
                              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-800'
                          }`}
                        >
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs flex-shrink-0 ${
                              isSelected
                                ? 'bg-primary-600 text-white'
                                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                            }`}
                          >
                            {lvl.level}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <h4 className="font-bold text-sm text-gray-900 dark:text-white">
                                {lvl.title}
                              </h4>
                              {isSelected && <Check className="w-4 h-4 text-primary-600 flex-shrink-0" />}
                            </div>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed">
                              {lvl.desc}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Actions */}
                  <div className="pt-4 flex items-center justify-between border-t border-gray-100 dark:border-gray-700">
                    <button
                      onClick={() => setMethod(null)}
                      className="px-4 py-2.5 rounded-xl text-gray-500 hover:text-gray-800 dark:hover:text-white text-xs font-bold transition flex items-center space-x-1"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Chọn lại phương thức</span>
                    </button>

                    <button
                      onClick={handleFinishSelfSelect}
                      disabled={loading}
                      className="px-6 py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-sm shadow-md shadow-primary-600/30 transition disabled:opacity-50"
                    >
                      {loading ? 'Đang lưu...' : 'Hoàn thành & Vào học'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
