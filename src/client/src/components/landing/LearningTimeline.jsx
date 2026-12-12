import React, { useState } from 'react';
import {
  Award,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  Gamepad2,
  Languages,
  Lightbulb,
  Mic,
  RotateCw,
  Send,
  Sparkles,
  Volume2
} from 'lucide-react';
import ScenarioMorphCarousel from './ScenarioMorphCarousel';

/**
 * Minh họa Bước 2: Màn hình Phòng hội thoại AI của hệ thống HNB
 */
function AiChatRoomPreview() {
  const [showTranslation, setShowTranslation] = useState(false);

  return (
    <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-200/90 dark:border-gray-700/80 shadow-lg overflow-hidden">
      {/* Header phòng học giống ChatPage */}
      <div className="px-4 py-3 bg-gray-50/90 dark:bg-gray-900/60 border-b border-gray-100 dark:border-gray-700/80 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-base">☕</span>
          <div>
            <p className="text-xs font-extrabold text-gray-900 dark:text-white leading-tight">
              Ordering Food &amp; Drinks
            </p>
            <p className="text-[10px] text-gray-500 dark:text-gray-400">
              AI: Barista · Bạn: Customer · A1
            </p>
          </div>
        </div>
        {/* Journey stepper mini */}
        <div className="flex items-center gap-1 text-[10px] font-bold">
          <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
            1. Từ vựng ✓
          </span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
            2. Mẫu câu ✓
          </span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white">
            3. Hội thoại
          </span>
        </div>
      </div>

      {/* Khung tin nhắn 2 chiều */}
      <div className="p-4 space-y-3 bg-gradient-to-b from-white to-gray-50/60 dark:from-gray-800 dark:to-gray-900/40">
        {/* Tin nhắn AI */}
        <div className="flex items-start gap-2.5">
          <div className="w-7 h-7 rounded-full bg-emerald-100 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-xs font-black text-emerald-700 dark:text-emerald-300 shrink-0">
            AI
          </div>
          <div className="max-w-[85%] space-y-1.5">
            <div className="px-3.5 py-2.5 rounded-2xl rounded-tl-sm bg-gray-100 dark:bg-gray-700/80 text-xs text-gray-800 dark:text-gray-100 leading-relaxed">
              Hi! Welcome to Central Brew. What can I get for you today?
              {showTranslation && (
                <p className="mt-1.5 pt-1.5 border-t border-gray-200 dark:border-gray-600 text-[11px] text-emerald-700 dark:text-emerald-300">
                  Xin chào! Chào mừng đến Central Brew. Hôm nay bạn muốn gọi gì nào?
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 text-[10px] font-semibold text-gray-500 dark:text-gray-400 pl-1">
              <span className="inline-flex items-center gap-1">
                <Volume2 className="w-3 h-3 text-emerald-600" /> Nghe
              </span>
              <button
                type="button"
                onClick={() => setShowTranslation((v) => !v)}
                className="inline-flex items-center gap-1 hover:text-emerald-600 cursor-pointer"
              >
                <Languages className="w-3 h-3" /> {showTranslation ? 'Ẩn dịch' : 'Dịch nghĩa'}
              </button>
              <span className="inline-flex items-center gap-1">
                <Bookmark className="w-3 h-3" /> Lưu từ
              </span>
            </div>
          </div>
        </div>

        {/* Tin nhắn Học viên */}
        <div className="flex justify-end">
          <div className="max-w-[82%] px-3.5 py-2.5 rounded-2xl rounded-tr-sm bg-gradient-to-r from-primary-600 to-emerald-600 text-white text-xs leading-relaxed shadow-sm">
            Can I get an iced latte, please? To go.
          </div>
        </div>

        {/* Phản hồi tiếp của AI */}
        <div className="flex items-start gap-2.5">
          <div className="w-7 h-7 rounded-full bg-emerald-100 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-xs font-black text-emerald-700 dark:text-emerald-300 shrink-0">
            AI
          </div>
          <div className="max-w-[85%] px-3.5 py-2.5 rounded-2xl rounded-tl-sm bg-gray-100 dark:bg-gray-700/80 text-xs text-gray-800 dark:text-gray-100 leading-relaxed">
            Sure! One iced latte to go. Would you like oat milk or regular milk?
          </div>
        </div>
      </div>

      {/* Thanh nhập liệu / micro mô phỏng */}
      <div className="px-4 py-3 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700/80 flex items-center gap-2">
        <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 text-[11px] font-bold shrink-0">
          <Lightbulb className="w-3.5 h-3.5" />
          Gợi ý
        </span>
        <div className="flex-1 px-3 py-1.5 rounded-xl bg-gray-100 dark:bg-gray-700/60 text-[11px] text-gray-400 truncate">
          Nhấn micro để nói hoặc nhập câu tiếng Anh...
        </div>
        <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-sm shrink-0">
          <Mic className="w-4 h-4" />
        </div>
        <div className="w-8 h-8 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-500 flex items-center justify-center shrink-0">
          <Send className="w-3.5 h-3.5" />
        </div>
      </div>
    </div>
  );
}

/**
 * Minh họa Bước 3: Màn hình Đánh giá & Phản hồi chi tiết của hệ thống HNB
 */
function AiFeedbackPreview() {
  return (
    <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-200/90 dark:border-gray-700/80 shadow-lg overflow-hidden">
      {/* Header kết quả */}
      <div className="px-4 py-3.5 bg-gradient-to-r from-emerald-50 to-sky-50/70 dark:from-emerald-950/40 dark:to-sky-950/30 border-b border-gray-100 dark:border-gray-700/80 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex flex-col items-center justify-center shadow-sm">
            <span className="text-sm font-black leading-none">88</span>
            <span className="text-[8px] font-bold opacity-85">/100</span>
          </div>
          <div>
            <p className="text-xs font-extrabold text-gray-900 dark:text-white">
              Đánh giá phiên hội thoại
            </p>
            <p className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold">
              Hoàn thành 3/3 mục tiêu giao tiếp
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-white dark:bg-gray-800 border border-emerald-200 dark:border-emerald-800 text-[11px] font-black text-emerald-700 dark:text-emerald-300">
          Phản xạ tốt
        </span>
      </div>

      {/* Chi tiết sửa câu & từ vựng đã dùng */}
      <div className="p-4 space-y-3">
        <div className="rounded-2xl border border-gray-200/80 dark:border-gray-700 p-3 space-y-2 bg-gray-50/60 dark:bg-gray-900/40">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-sky-600 dark:text-sky-400">
              Gợi ý diễn đạt tự nhiên hơn
            </span>
            <Sparkles className="w-3.5 h-3.5 text-sky-500" />
          </div>

          <div className="text-xs space-y-1.5">
            <div className="px-2.5 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 line-through decoration-rose-400">
              I want take one coffee iced.
            </div>
            <div className="px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Can I get an iced latte to go, please?</span>
            </div>
          </div>
          <p className="text-[11px] text-gray-500 dark:text-gray-400">
            Dùng mẫu <strong>&quot;Can I get...&quot;</strong> và <strong>&quot;to go&quot;</strong> sẽ lịch sự và tự nhiên hơn khi gọi món.
          </p>
        </div>

        {/* Từ vựng đã vận dụng */}
        <div>
          <p className="text-[11px] font-bold text-gray-500 dark:text-gray-400 mb-2">
            Từ vựng trọng tâm đã áp dụng
          </p>
          <div className="flex flex-wrap gap-1.5">
            {['iced latte', 'to go', 'oat milk', 'receipt'].map((word) => (
              <span
                key={word}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/60 text-[11px] font-bold text-emerald-700 dark:text-emerald-300"
              >
                <Check className="w-3 h-3" />
                {word}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Minh họa Bước 4: Màn hình Ôn tập từ vựng & Mini-game tương tác của hệ thống HNB
 */
function VocabAndGamesPreview() {
  const [activeTab, setActiveTab] = useState('review');
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="rounded-3xl bg-white dark:bg-gray-800 border border-gray-200/90 dark:border-gray-700/80 shadow-lg overflow-hidden">
      {/* Tabs chuyển đổi giữa Ôn từ và Mini-game */}
      <div className="px-4 py-2.5 bg-gray-50/90 dark:bg-gray-900/60 border-b border-gray-100 dark:border-gray-700/80 flex items-center justify-between gap-2">
        <div className="inline-flex rounded-xl bg-gray-200/70 dark:bg-gray-800 p-0.5 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('review')}
            className={`px-3 py-1 rounded-lg transition cursor-pointer ${
              activeTab === 'review'
                ? 'bg-white dark:bg-gray-700 text-emerald-700 dark:text-emerald-300 shadow-xs'
                : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            Ôn tập từ vựng
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('games')}
            className={`px-3 py-1 rounded-lg transition cursor-pointer ${
              activeTab === 'games'
                ? 'bg-white dark:bg-gray-700 text-emerald-700 dark:text-emerald-300 shadow-xs'
                : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            3 Trò chơi phản xạ
          </button>
        </div>
        <span className="text-[10px] font-bold text-gray-400">Tương tác thử</span>
      </div>

      <div className="p-4">
        {activeTab === 'review' ? (
          <div className="space-y-3">
            {/* Thẻ Flashcard bấm lật được */}
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="w-full text-left p-4 rounded-2xl bg-gradient-to-br from-emerald-50/80 via-white to-amber-50/60 dark:from-gray-900 dark:via-gray-800 dark:to-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/60 hover:border-emerald-400 transition cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  {flipped ? 'Mặt sau • Nghĩa tiếng Việt' : 'Mặt trước • Flashcard'}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-gray-500">
                  <RotateCw className="w-3 h-3" />
                  Nhấn để lật thẻ
                </span>
              </div>

              {!flipped ? (
                <div className="py-2 text-center">
                  <p className="text-lg font-black text-gray-900 dark:text-white">oat milk</p>
                  <p className="text-xs font-mono text-gray-500 dark:text-gray-400 mt-0.5">
                    /oʊt mɪlk/ · Cụm danh từ
                  </p>
                </div>
              ) : (
                <div className="py-2 text-center">
                  <p className="text-base font-black text-emerald-700 dark:text-emerald-300">
                    Sữa yến mạch
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-300 italic mt-1">
                    &quot;Can I have oat milk instead of whole milk?&quot;
                  </p>
                </div>
              )}
            </button>

            {/* 4 chế độ ôn tập */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              {['Flashcard', 'Trắc nghiệm', 'Nghe & điền', 'Đặt câu'].map((mode, i) => (
                <div
                  key={mode}
                  className={`py-2 px-2 rounded-xl text-[11px] font-bold border ${
                    i === 0
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                      : 'bg-gray-50 dark:bg-gray-900/40 border-gray-200/70 dark:border-gray-700 text-gray-600 dark:text-gray-300'
                  }`}
                >
                  {mode}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              {
                title: 'Nối từ',
                subtitle: 'Ghép cặp Anh - Việt nhanh trên lưới 4×3',
                tag: 'Tốc độ',
                color: 'bg-sky-50 dark:bg-sky-950/40 border-sky-200/70 dark:border-sky-800/60 text-sky-700 dark:text-sky-300'
              },
              {
                title: 'Xây cầu',
                subtitle: 'Sắp xếp ván gỗ hoàn chỉnh câu tiếng Anh',
                tag: 'Ngữ pháp',
                color: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200/70 dark:border-amber-800/60 text-amber-700 dark:text-amber-300'
              },
              {
                title: 'Bắn bong bóng',
                subtitle: 'Bắn đúng từ tiếng Anh khớp nghĩa gợi ý',
                tag: 'Phản xạ',
                color: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200/70 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300'
              }
            ].map((game) => (
              <div
                key={game.title}
                className="p-3 rounded-2xl bg-gray-50/80 dark:bg-gray-900/40 border border-gray-200/80 dark:border-gray-700 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <Gamepad2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${game.color}`}>
                      {game.tag}
                    </span>
                  </div>
                  <p className="text-xs font-extrabold text-gray-900 dark:text-white">{game.title}</p>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                    {game.subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function LearningTimeline({ scenarios = [], onSelectScenario }) {
  const steps = [
    {
      number: '01',
      badge: 'Bước 1 · Chọn bối cảnh',
      icon: Compass,
      accent: 'bg-primary-100 dark:bg-primary-950 text-primary-600 dark:text-primary-400',
      badgeColor: 'text-primary-700 dark:text-primary-300 bg-primary-50 dark:bg-primary-950/80',
      title: 'Chọn tình huống phù hợp với nhu cầu',
      desc: 'Khám phá kho tình huống thực tế từ A1 đến C1 thuộc các nhóm Đời sống, Du lịch, Công việc. Mỗi thẻ hiển thị rõ cấp độ, bối cảnh và vai trò nhập vai.',
      bullets: [
        'Lọc nhanh theo chủ đề yêu thích hoặc cấp độ CEFR',
        'Xem trước mục tiêu giao tiếp & 5 từ vựng trọng tâm'
      ],
      preview: (
        <ScenarioMorphCarousel
          scenarios={scenarios}
          onSelectScenario={onSelectScenario}
        />
      )
    },
    {
      number: '02',
      badge: 'Bước 2 · Nhập vai nói',
      icon: Mic,
      accent: 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400',
      badgeColor: 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/80',
      title: 'Hội thoại hai chiều trực tiếp với AI',
      desc: 'Bước vào phòng hội thoại theo đúng lộ trình 3 chặng: Từ vựng → Mẫu câu → Hội thoại. Bạn có thể nói bằng micro hoặc nhập chữ, nghe phát âm mẫu và bật dịch/gợi ý ngay khi cần.',
      bullets: [
        'Hỗ trợ cả giọng nói lẫn văn bản linh hoạt',
        'Có nút dịch nghĩa, nghe lại và lưu từ ngay trên đoạn chat'
      ],
      preview: <AiChatRoomPreview />
    },
    {
      number: '03',
      badge: 'Bước 3 · Nhận phản hồi',
      icon: Award,
      accent: 'bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400',
      badgeColor: 'text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/80',
      title: 'Xem đánh giá & gợi ý diễn đạt bản xứ',
      desc: 'Ngay khi kết thúc phiên, AI chấm điểm tổng quan, đối chiếu mức độ hoàn thành mục tiêu và chỉ ra cách diễn đạt tự nhiên hơn cho từng câu bạn đã nói.',
      bullets: [
        'So sánh trực tiếp câu bạn nói và câu chuẩn tự nhiên',
        'Thống kê những từ vựng trọng tâm đã vận dụng thành công'
      ],
      preview: <AiFeedbackPreview />
    },
    {
      number: '04',
      badge: 'Bước 4 · Củng cố lâu dài',
      icon: BookOpen,
      accent: 'bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400',
      badgeColor: 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/80',
      title: 'Ôn tập từ vựng & Chơi mini-game phản xạ',
      desc: 'Lưu các từ vựng hữu ích vào Sổ từ cá nhân, ôn luyện lại với 4 chế độ (Flashcard, Trắc nghiệm, Nghe & điền, Đặt câu) hoặc giải trí qua 3 trò chơi từ vựng.',
      bullets: [
        'Tự động đánh giá mức độ nhớ qua độ chính xác lần ôn gần nhất',
        'Chơi Nối từ, Xây cầu, Bắn bong bóng với chính bộ từ đã học'
      ],
      preview: <VocabAndGamesPreview />
    }
  ];

  return (
    <section
      id="how-it-works"
      className="max-w-6xl mx-auto w-full px-5 py-12 lg:py-14 border-t border-gray-100 dark:border-gray-800"
    >
      <div className="text-center max-w-2xl mx-auto mb-10 lg:mb-12">
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
          Hành trình luyện tập trong 1 buổi học
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-2">
          Theo dõi trực quan 4 bước từ lúc chọn chủ đề, hội thoại với AI, nhận phản hồi đến ôn tập từ vựng trên hệ thống HNB.
        </p>
      </div>

      {/* Timeline dọc xuống */}
      <div className="relative">
        {/* Đường trục dọc timeline */}
        <div
          aria-hidden="true"
          className="absolute left-5 sm:left-6 top-6 bottom-6 w-0.5 bg-gradient-to-b from-primary-400 via-emerald-400 via-60% to-amber-400 dark:from-primary-800 dark:via-emerald-700 dark:to-amber-700"
        />

        <ol className="space-y-10 lg:space-y-12">
          {steps.map((step) => {
            const IconComp = step.icon;
            return (
              <li key={step.number} className="relative pl-14 sm:pl-16">
                {/* Mốc tròn trên trục timeline dọc */}
                <div className="absolute left-0 top-0 z-10">
                  <div
                    className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center ring-4 ring-white dark:ring-gray-900 shadow-sm ${step.accent}`}
                  >
                    <IconComp className="w-5 h-5" />
                  </div>
                  <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-[9px] font-black leading-none shadow-xs">
                    {step.number}
                  </span>
                </div>

                {/* Bố cục 2 cột cho từng bước: Trái mô tả, Phải màn hình minh họa */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
                  <div className="lg:col-span-5 space-y-3">
                    <span
                      className={`inline-block text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full ${step.badgeColor}`}
                    >
                      {step.badge}
                    </span>
                    <h3 className="text-lg sm:text-xl font-black text-gray-900 dark:text-white leading-snug">
                      {step.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                      {step.desc}
                    </p>
                    <ul className="space-y-1.5 pt-1">
                      {step.bullets.map((b) => (
                        <li
                          key={b}
                          className="flex items-start gap-2 text-xs text-gray-500 dark:text-gray-400"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="lg:col-span-7">{step.preview}</div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
