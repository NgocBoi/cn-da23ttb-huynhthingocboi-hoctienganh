import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Gamepad2,
  HelpCircle,
  LogOut,
  Mail,
  MessageSquare,
  Mic,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getScenariosApi } from '../services/scenarioService';
import { DEFAULT_SCENARIOS } from '../utils/defaultScenarios';
import ScenarioPerspectiveSlider from '../components/landing/ScenarioPerspectiveSlider';
import heroStudentImg from '../assets/images/Online Lesson with HNB Student.png';
import aiChatScreenshot from '../assets/images/Hội thoại.png';
import feedbackModalScreenshot from '../assets/images/Modal_danhgia.png';
import inlineFeedbackScreenshot from '../assets/images/Screenshot 2026-12-11 175700.png';
import vocabReviewScreenshot from '../assets/images/OnTapTuVung.png';

function pickFeaturedScenarios(list, limit = 9) {
  if (!Array.isArray(list) || list.length === 0) return [];
  const categories = [
    'Food & Dining',
    'Travel',
    'Shopping',
    'Social & Hobbies',
    'Health',
    'Work',
    'Daily Life'
  ];
  const picked = [];
  const seenIds = new Set();

  // Chọn xen kẽ giữa các nhóm chủ đề để carousel đa dạng ngữ cảnh và cấp độ
  let round = 0;
  while (picked.length < limit && round < list.length) {
    let addedInRound = false;
    for (const cat of categories) {
      const candidate = list.find(
        (item) =>
          item.category === cat &&
          !seenIds.has(String(item._id || item.slug || item.title))
      );
      if (candidate) {
        seenIds.add(String(candidate._id || candidate.slug || candidate.title));
        picked.push(candidate);
        addedInRound = true;
        if (picked.length >= limit) break;
      }
    }
    if (!addedInRound) break;
    round += 1;
  }

  for (const item of list) {
    if (picked.length >= limit) break;
    const key = String(item._id || item.slug || item.title);
    if (!seenIds.has(key)) {
      seenIds.add(key);
      picked.push(item);
    }
  }

  return picked;
}

const FEATURE_HIGHLIGHTS = [
  {
    icon: MessageSquare,
    accent: 'bg-primary-100 dark:bg-primary-950/80 text-primary-600 dark:text-primary-400',
    badge: 'Hội thoại AI',
    title: 'Đóng vai ngữ cảnh thực tế',
    desc: 'Trò chuyện hai chiều cùng AI qua micro hoặc bàn phím, nghe phát âm mẫu, bật gợi ý câu trả lời và xử lý tình huống bất ngờ (Surprise).'
  },
  {
    icon: Award,
    accent: 'bg-sky-100 dark:bg-sky-950/80 text-sky-600 dark:text-sky-400',
    badge: 'Phản hồi chi tiết',
    title: 'Đánh giá & Sửa diễn đạt',
    desc: 'Sau mỗi phiên hội thoại, hệ thống chấm điểm tổng quan, chỉ ra lỗi ngữ pháp, gợi ý cách nói tự nhiên hơn và thống kê từ vựng đã dùng.'
  },
  {
    icon: Gamepad2,
    accent: 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400',
    badge: 'Giải trí & Phản xạ',
    title: '3 trò chơi ôn luyện từ vựng',
    desc: 'Thư giãn mà vẫn nhớ lâu với Nối từ (Word Match), Xây cầu (Sentence Bridge) và Bắn bong bóng (Bubble Pop) theo bộ từ bạn chọn.'
  },
  {
    icon: BookOpen,
    accent: 'bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400',
    badge: 'Ôn tập thông minh',
    title: 'Sổ từ vựng & 4 chế độ ôn',
    desc: 'Lưu từ mới ngay trong đoạn hội thoại, tra cứu kèm phiên âm và ôn tập theo độ chính xác qua Flashcard, Trắc nghiệm, Nghe & điền, Đặt câu.'
  }
];

const FAQ_ITEMS = [
  {
    question: 'Người mới bắt đầu hoặc mất gốc tiếng Anh có sử dụng HNB được không?',
    answer:
      'Có. Ngay sau khi tạo tài khoản, bạn sẽ trả lời nhanh 5 câu hỏi khảo sát về mục tiêu, sở thích và khả năng tự đánh giá. Hệ thống sẽ gợi ý cấp độ khởi đầu phù hợp (từ A1), giảm tốc độ giọng đọc AI và bật sẵn gợi ý câu mẫu kèm dịch tiếng Việt để bạn tự tin bắt đầu.'
  },
  {
    question: 'Tôi có bắt buộc phải dùng micro khi luyện hội thoại không?',
    answer:
      'Không bắt buộc. Trong phòng hội thoại, bạn có thể nhấn giữ micro để nói trực tiếp hoặc chuyển sang chế độ nhập văn bản nếu đang ở nơi không tiện phát âm. Bạn vẫn có thể nghe AI đọc lời thoại mẫu để luyện nghe.'
  },
  {
    question: 'Sau khi kết thúc một buổi hội thoại, AI phản hồi những gì?',
    answer:
      'AI đánh giá tổng quan cuộc trò chuyện dựa trên ngữ cảnh tình huống, đối chiếu các mục tiêu giao tiếp bạn đã đạt được, liệt kê những câu cần cải thiện kèm gợi ý câu tự nhiên hơn và tổng hợp từ vựng bạn đã vận dụng.'
  },
  {
    question: 'Làm sao để ghi nhớ các từ vựng mới học được từ hội thoại?',
    answer:
      'Bạn có thể bấm lưu từ vựng trực tiếp trên đoạn chat hoặc từ danh sách từ mẫu của tình huống vào Sổ từ cá nhân. Sau đó, bạn ôn lại bằng 4 chế độ (Trắc nghiệm, Nghe & điền từ, Flashcard, Đặt câu) hoặc chơi 3 trò chơi từ vựng tích hợp.'
  },
  {
    question: 'Tôi có thể tự tạo tình huống giao tiếp theo công việc hoặc nhu cầu riêng không?',
    answer:
      'Có. Sau khi đăng nhập, tại mục Chủ đề giao tiếp, bạn có thể nhấn nút Tạo tình huống để nhập bối cảnh, vai trò của bạn và AI theo nhu cầu thực tế của bản thân.'
  }
];

export default function LandingPage() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const [allScenarios, setAllScenarios] = useState(DEFAULT_SCENARIOS);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const [feedbackPreviewTab, setFeedbackPreviewTab] = useState('modal');

  useEffect(() => {
    let isMounted = true;
    const loadScenarios = async () => {
      try {
        const res = await getScenariosApi();
        const serverScenarios = res?.data?.scenarios;
        if (isMounted && Array.isArray(serverScenarios) && serverScenarios.length > 0) {
          setAllScenarios(serverScenarios);
        }
      } catch {
        // Giữ fallback DEFAULT_SCENARIOS khi chưa kết nối máy chủ
      }
    };
    loadScenarios();
    return () => {
      isMounted = false;
    };
  }, []);

  const featuredScenarios = pickFeaturedScenarios(allScenarios, 9);
  const totalScenarioCount = allScenarios.length;

  const studyEntryRoute = isAuthenticated
    ? user?.role === 'admin'
      ? '/admin'
      : user?.cefrLevel || user?.hasCompletedPlacement
      ? '/dashboard'
      : '/onboarding'
    : '/register';

  const handleScenarioSelect = (scenario) => {
    const scenarioKey = scenario.slug || scenario._id;
    const targetUrl = `/scenarios?startScenario=${encodeURIComponent(scenarioKey)}`;
    if (isAuthenticated) {
      navigate(targetUrl);
      return;
    }
    navigate(`/login?redirect=${encodeURIComponent(targetUrl)}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-colors">
      {/* 1. TOP HEADER */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-b border-gray-100 dark:border-gray-800/80">
        <div className="max-w-6xl mx-auto w-full px-5 py-3.5 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center space-x-2 group">
            <span className="text-xl font-black bg-gradient-to-r from-primary-600 to-emerald-500 bg-clip-text text-transparent">
              HNB
            </span>
          </Link>

          <nav className="hidden md:flex items-center space-x-6 text-xs font-semibold text-gray-600 dark:text-gray-300">
            <a href="#scenarios" className="hover:text-primary-600 dark:hover:text-primary-400 transition">
              Chủ đề hội thoại
            </a>
            <a href="#ai-chat" className="hover:text-primary-600 dark:hover:text-primary-400 transition">
              Hội thoại AI
            </a>
            <a href="#ai-feedback" className="hover:text-primary-600 dark:hover:text-primary-400 transition">
              Đánh giá &amp; Từ vựng
            </a>
            <a href="#about" className="hover:text-primary-600 dark:hover:text-primary-400 transition">
              Về HNB
            </a>
            <a href="#faq" className="hover:text-primary-600 dark:hover:text-primary-400 transition">
              Hỏi đáp
            </a>
          </nav>

          <div>
            {isAuthenticated ? (
              <div className="flex items-center space-x-2.5">
                <Link
                  to={studyEntryRoute}
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-primary-600 text-white hover:bg-primary-700 transition flex items-center space-x-1"
                >
                  <span>Vào phòng học</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  title="Đăng xuất"
                  className="p-2 text-gray-400 hover:text-rose-500 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-xs font-bold rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:border-primary-600 hover:text-primary-600 dark:hover:border-primary-400 dark:hover:text-primary-400 transition"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-primary-600 to-emerald-600 hover:from-primary-700 hover:to-emerald-700 text-white shadow-sm transition"
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* 2. HERO SECTION (2 CỘT: NỘI DUNG + HÌNH ẢNH THỰC TẾ) */}
        <section className="max-w-6xl mx-auto w-full px-5 py-10 lg:py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Cột trái: Tiêu đề, mô tả hoạt động, CTA */}
            <div className="lg:col-span-6 space-y-4 text-left">
        
              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-black tracking-tight leading-tight text-gray-900 dark:text-white">
                Học tiếng Anh giao tiếp{' '}
                <span className="bg-gradient-to-r from-primary-600 to-emerald-500 bg-clip-text text-transparent">
                  qua từng tình huống thực tế
                </span>
              </h1>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-semibold text-gray-600 dark:text-gray-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  Hội thoại với AI
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  Phản hồi lỗi sai
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  Sổ từ vựng &amp; trò chơi
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to={studyEntryRoute}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-primary-600 to-emerald-600 hover:from-primary-700 hover:to-emerald-700 text-white font-bold text-sm shadow-lg shadow-primary-600/20 transition inline-flex items-center space-x-2"
                >
                  <span>{isAuthenticated ? 'Tiếp tục luyện tập' : 'Bắt đầu miễn phí'}</span>
                </Link>
                <a
                  href="#scenarios"
                  className="px-5 py-3 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 text-gray-700 dark:text-gray-200 font-bold text-sm transition"
                >
                  Khám phá tình huống
                </a>
              </div>

              
            </div>

            {/* Cột phải: Hình ảnh sản phẩm / buổi học trực quan */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl overflow-hidden bg-emerald-50/40 dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xl">
                <img
                  src={heroStudentImg}
                  alt="Học viên luyện giao tiếp tiếng Anh trực tuyến cùng trợ lý AI HNB"
                  fetchPriority="high"
                  className="w-full h-auto object-cover block"
                />
                
              </div>
            </div>
          </div>
        </section>

        {/* 3. SECTION CHỦ ĐỀ HỘI THOẠI (3D PERSPECTIVE SLIDER DÙNG THẺ SCENARIOCARD HỆ THỐNG) */}
        <ScenarioPerspectiveSlider
          scenarios={featuredScenarios}
          onSelectScenario={handleScenarioSelect}
        />

        {/* 4A. SECTION HỘI THOẠI HAI CHIỀU TRỰC TIẾP VỚI AI */}
        <section
          id="ai-chat"
          className="border-t border-gray-100 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-800/20 py-12 lg:py-10"
        >
          <div className="max-w-6xl mx-auto w-full px-5 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-gray-900 dark:text-white leading-tight">
                Hội thoại với AI
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                Nhập vai đối thoại tự nhiên theo đúng bối cảnh đã chọn. Bạn có thể nhấn micro để nói trực tiếp hoặc chuyển sang gõ chữ linh hoạt bất cứ lúc nào.
              </p>
              <ul className="space-y-2.5 pt-1 text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Tùy chỉnh tốc độ giọng đọc AI linh hoạt (0.75× · 1.0× · 1.2×) để nghe rõ từng từ.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Bật <strong>Dịch nghĩa</strong>, xem <strong>Gợi ý</strong> câu trả lời khi bí ý và <strong>Lưu câu</strong> ngay trên đoạn chat.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Thanh tiến trình rõ ràng giúp bạn theo dõi trọn vẹn từng chặng của buổi học.</span>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-3xl overflow-hidden bg-white dark:bg-gray-800 border border-gray-200/90 dark:border-gray-700/80 shadow-xl p-2 sm:p-3">
                <img
                  src={aiChatScreenshot}
                  alt="Giao diện hội thoại hai chiều trực tiếp với AI trên hệ thống HNB"
                  loading="lazy"
                  className="w-full h-auto rounded-2xl block"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 4B. SECTION XEM ĐÁNH GIÁ & GỢI Ý DIỄN ĐẠT BẢN XỨ */}
        <section
          id="ai-feedback"
          className="border-t border-gray-100 dark:border-gray-800 py-12 lg:py-16"
        >
          <div className="max-w-6xl mx-auto w-full px-5 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 order-2 lg:order-1 space-y-3">
              <div className="inline-flex rounded-xl bg-gray-100 dark:bg-gray-800 p-1 text-xs font-bold border border-gray-200/80 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => setFeedbackPreviewTab('modal')}
                  className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
                    feedbackPreviewTab === 'modal'
                      ? 'bg-white dark:bg-gray-700 text-emerald-700 dark:text-emerald-300 shadow-xs'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
                  }`}
                >
                  Tổng kết sau hội thoại
                </button>
                <button
                  type="button"
                  onClick={() => setFeedbackPreviewTab('inline')}
                  className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
                    feedbackPreviewTab === 'inline'
                      ? 'bg-white dark:bg-gray-700 text-emerald-700 dark:text-emerald-300 shadow-xs'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
                  }`}
                >
                  Chấm từng lượt nói
                </button>
              </div>

              <div className="rounded-3xl overflow-hidden bg-white dark:bg-gray-800 border border-gray-200/90 dark:border-gray-700/80 shadow-xl p-2 sm:p-3">
                <img
                  src={feedbackPreviewTab === 'modal' ? feedbackModalScreenshot : inlineFeedbackScreenshot}
                  alt={
                    feedbackPreviewTab === 'modal'
                      ? 'Màn hình đánh giá chi tiết phát âm, ngữ pháp và nhận xét sau hội thoại'
                      : 'Phản hồi phát âm, ngữ pháp và từ vựng ngay trên từng lượt nói'
                  }
                  loading="lazy"
                  className="w-full max-h-[480px] object-contain mx-auto rounded-2xl block"
                />
              </div>
            </div>

            <div className="lg:col-span-5 order-1 lg:order-2 space-y-4">
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                Mỗi câu nói và cả buổi hội thoại đều được phân tích cụ thể để bạn biết chính xác mình đã làm tốt ở đâu và cần chỉnh điểm nào cho lần tới.
              </p>
              <ul className="space-y-2.5 pt-1 text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Chấm điểm phát âm theo 3 chỉ số: <strong>Chính xác</strong>, <strong>Trôi chảy</strong> và <strong>Ngữ điệu</strong>.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Chỉ rõ từng từ cần luyện phát âm thêm kèm nút nghe chuẩn ngay tại chỗ.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Tổng hợp nhận xét điểm mạnh, lỗi ngữ pháp và gợi ý diễn đạt tự nhiên như người bản xứ.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* 4C. SECTION ÔN TẬP TỪ VỰNG & CHƠI MINI-GAME PHẢN XẠ */}
        <section
          id="vocab-games"
          className="border-t border-gray-100 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-800/20 py-12 lg:py-16"
        >
          <div className="max-w-6xl mx-auto w-full px-5 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-gray-900 dark:text-white leading-tight">
                Ôn tập từ vựng &amp; Chơi mini-game phản xạ
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                Lưu từ mới trực tiếp từ tình huống hội thoại vào Sổ từ cá nhân, củng cố trí nhớ dài hạn bằng nhiều hình thức ôn tập và trò chơi hấp dẫn.
              </p>
              <ul className="space-y-2.5 pt-1 text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>4 chế độ ôn tập: <strong>Flashcard</strong>, <strong>Trắc nghiệm</strong>, <strong>Nghe &amp; điền từ</strong> và <strong>Đặt câu</strong> kèm phát âm IPA.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Theo dõi mức độ ghi nhớ dựa trên độ chính xác của lần ôn tập gần nhất.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Giải trí cùng 3 mini-game <strong>Nối từ</strong>, <strong>Xây cầu</strong> và <strong>Bắn bong bóng</strong> theo đúng bộ từ bạn chọn.</span>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-3xl overflow-hidden bg-white dark:bg-gray-800 border border-gray-200/90 dark:border-gray-700/80 shadow-xl p-2 sm:p-3">
                <img
                  src={vocabReviewScreenshot}
                  alt="Giao diện thẻ ôn tập từ vựng Flashcard kèm phiên âm và phát âm trên HNB"
                  loading="lazy"
                  className="w-full h-auto rounded-2xl block"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 6. SECTION GIỚI THIỆU HNB & THÔNG TIN HỆ THỐNG */}
        <section
          id="about"
          className="bg-gray-50/70 dark:bg-gray-800/30 border-t border-gray-100 dark:border-gray-800 py-10 lg:py-12"
        >
          <div className="max-w-6xl mx-auto w-full px-5 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                Môi trường luyện nói tiếng Anh chủ động, không áp lực
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                HNB được xây dựng để giúp người học rèn phản xạ giao tiếp tiếng Anh theo từng bối cảnh cụ thể ngoài đời thật.
              </p>
              <div className="space-y-2.5 pt-1 text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Cá nhân hóa:</strong> Khảo sát 5 câu hỏi về mục tiêu, chủ đề yêu thích và thời lượng học mỗi ngày.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Hỗ trợ:</strong> Xem gợi ý câu trả lời, dịch nghĩa hoặc luyện phát âm bảng IPA trước khi nói.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Theo dõi tiến độ:</strong> Ghi nhận thời gian luyện tập thực tế, lịch sử hội thoại và độ chính xác ôn từ vựng.
                  </span>
                </div>
              </div>
            </div>

            {/* Khối thông số thực tế từ cấu trúc & dữ liệu hệ thống */}
            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs">
                <p className="text-2xl sm:text-3xl font-black text-primary-600 dark:text-primary-400">
                  {totalScenarioCount}+
                </p>
                <p className="text-xs font-bold text-gray-900 dark:text-white mt-1">
                  Tình huống giao tiếp
                </p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
                  Bao phủ đời sống, du lịch, công việc và tự tạo theo nhu cầu.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs">
                <p className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">
                  A1 – C1
                </p>
                <p className="text-xs font-bold text-gray-900 dark:text-white mt-1">
                  5 mức độ CEFR
                </p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
                  Phân loại độ khó rõ ràng từ cơ bản đến thảo luận chuyên sâu.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs">
                <p className="text-2xl sm:text-3xl font-black text-sky-600 dark:text-sky-400">
                  4 chế độ
                </p>
                <p className="text-xs font-bold text-gray-900 dark:text-white mt-1">
                  Ôn tập từ vựng
                </p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
                  Flashcard, Trắc nghiệm, Nghe &amp; điền từ, Đặt câu cùng từ vựng.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs">
                <p className="text-2xl sm:text-3xl font-black text-amber-600 dark:text-amber-400">
                  3 trò chơi
                </p>
                <p className="text-xs font-bold text-gray-900 dark:text-white mt-1">
                  Rèn phản xạ từ vựng
                </p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
                  Nối từ, Xây cầu và Bắn bong bóng lấy dữ liệu từ bộ từ đã chọn.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 7. SECTION CÂU HỎI THƯỜNG GẶP (FAQ) */}
        <section id="faq" className="max-w-4xl mx-auto w-full px-5 py-10 lg:py-12 border-t border-gray-100 dark:border-gray-800">
          <div className="text-center mb-7">
            <h2 className="text-2xl font-black tracking-tight">
              Giải đáp thắc mắc khi bắt đầu học cùng HNB
            </h2>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.question}
                  className="rounded-2xl border border-gray-200/90 dark:border-gray-700/80 bg-white dark:bg-gray-800/80 overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-bold text-sm text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800 transition cursor-pointer"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-gray-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-emerald-600' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed border-t border-gray-100 dark:border-gray-700/60 pt-3">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* 8. FOOTER ĐẦY ĐỦ THÔNG TIN */}
      <footer className="border-t border-gray-200/80 dark:border-gray-800 bg-gray-50 dark:bg-gray-950/60">
        <div className="max-w-6xl mx-auto w-full px-5 py-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Thông tin sản phẩm */}
            <div className="space-y-2.5">
              <Link to="/" className="inline-block text-xl font-black bg-gradient-to-r from-primary-600 to-emerald-500 bg-clip-text text-transparent">
                HNB
              </Link>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                Nền tảng luyện nói tiếng Anh giao tiếp theo tình huống thực tế cùng AI, kết hợp đánh giá diễn đạt, sổ từ vựng và trò chơi ôn tập.
              </p>
            </div>

            {/* Hướng dẫn sử dụng */}
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-gray-900 dark:text-white mb-3">
                Hướng dẫn sử dụng
              </h3>
              <ul className="space-y-2 text-xs text-gray-500 dark:text-gray-400">
                <li>
                  <a href="#scenarios" className="hover:text-primary-600 dark:hover:text-primary-400 transition">
                    Chọn tình huống mẫu để bắt đầu
                  </a>
                </li>
                <li>
                  <a href="#ai-chat" className="hover:text-primary-600 dark:hover:text-primary-400 transition">
                    Hội thoại hai chiều với AI
                  </a>
                </li>
                <li>
                  <a href="#ai-feedback" className="hover:text-primary-600 dark:hover:text-primary-400 transition">
                    Xem đánh giá &amp; ôn tập từ vựng
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-primary-600 dark:hover:text-primary-400 transition">
                    Câu hỏi thường gặp (FAQ)
                  </a>
                </li>
              </ul>
            </div>

            {/* Bắt đầu nhanh */}
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-gray-900 dark:text-white mb-3">
                Truy cập nhanh
              </h3>
              <ul className="space-y-2 text-xs text-gray-500 dark:text-gray-400">
                <li>
                  <Link to="/register" className="hover:text-primary-600 dark:hover:text-primary-400 transition">
                    Tạo tài khoản học viên
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-primary-600 dark:hover:text-primary-400 transition">
                    Đăng nhập học tập
                  </Link>
                </li>
                <li>
                  <Link to="/scenarios" className="hover:text-primary-600 dark:hover:text-primary-400 transition">
                    Kho chủ đề giao tiếp
                  </Link>
                </li>
                <li>
                  <Link to="/games" className="hover:text-primary-600 dark:hover:text-primary-400 transition">
                    Trò chơi từ vựng
                  </Link>
                </li>
              </ul>
            </div>

            {/* Liên hệ */}
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-gray-900 dark:text-white mb-3">
                Liên hệ &amp; Hỗ trợ
              </h3>
              <ul className="space-y-2 text-xs text-gray-500 dark:text-gray-400">
                <li className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <a href="mailto:support@hnb-english.local" className="hover:text-primary-600 dark:hover:text-primary-400 transition">
                    support@hnb-english.local
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-gray-200/80 dark:border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-400">
            <span>© 2026 HNB. Nền tảng học tiếng Anh giao tiếp theo ngữ cảnh cùng AI.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
