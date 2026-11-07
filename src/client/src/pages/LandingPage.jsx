import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, LogOut, Compass, Mic, Award, BookOpen } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function LandingPage() {
  const { user, isAuthenticated, logout } = useAuth();
  const carouselRef = useRef(null);

  // Danh sách chủ đề theo mẫu thiết kế chuẩn kèm hình ảnh 16:9, tiêu đề và mô tả
  const featuredScenarios = [
    {
      icon: '☕',
      category: 'ĐỜI SỐNG',
      level: 'A 2',
      image: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600&auto=format&fit=crop&q=80',
      title: 'Ordering at Coffee Shop',
      desc: 'Hội thoại gọi món mang đi và thanh toán trực tiếp tại quầy cà phê.'
    },
    {
      icon: '✈️',
      category: 'DU LỊCH',
      level: 'B 1',
      image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=600&auto=format&fit=crop&q=80',
      title: 'Airport Check-in & Security',
      desc: 'Học cách trao đổi tại quầy thủ tục sân bay, giải quyết hành lý quá cước.'
    },
    {
      icon: '🏨',
      category: 'DU LỊCH',
      level: 'A 2',
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&auto=format&fit=crop&q=80',
      title: 'Hotel Check-in & Requests',
      desc: 'Làm thủ tục nhận phòng theo tên đặt trước, hỏi giờ ăn sáng và lấy thẻ phòng.'
    },
    {
      icon: '🛍️',
      category: 'ĐỜI SỐNG',
      level: 'A 2',
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&auto=format&fit=crop&q=80',
      title: 'Shopping for Clothes',
      desc: 'Hỏi nhân viên tìm kích cỡ, màu sắc, vị trí phòng thử đồ và đổi trả hàng.'
    },
    {
      icon: '🍽️',
      category: 'ĐỜI SỐNG',
      level: 'B 1',
      image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&auto=format&fit=crop&q=80',
      title: 'Dining at a Restaurant',
      desc: 'Hỏi món đặc sản của bếp trưởng, lưu ý dị ứng thực phẩm và chia hóa đơn.'
    },
    {
      icon: '🩺',
      category: 'ĐỜI SỐNG',
      level: 'B 1',
      image: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=600&auto=format&fit=crop&q=80',
      title: 'Visiting the Doctor',
      desc: 'Mô tả triệu chứng bệnh, thời gian phát bệnh, nhận đơn thuốc và hướng dẫn nghỉ ngơi.'
    },
    {
      icon: '💼',
      category: 'CÔNG VIỆC',
      level: 'B 2',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&auto=format&fit=crop&q=80',
      title: 'Job Interview & Strengths',
      desc: 'Tự tin giới thiệu kinh nghiệm bản thân, nêu bật thế mạnh và hỏi về văn hóa công ty.'
    },
    {
      icon: '📊',
      category: 'CÔNG VIỆC',
      level: 'C 1',
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&auto=format&fit=crop&q=80',
      title: 'Workplace Project Scope',
      desc: 'Thảo luận điều chỉnh phạm vi dự án, đánh giá sự đánh đổi và thống nhất lịch bàn giao.'
    }
  ];

  // Cuộn thanh chủ đề sang trái / phải
  const scrollCarousel = (direction) => {
    if (carouselRef.current) {
      const scrollAmount = direction === 'left' ? -300 : 300;
      carouselRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-colors">
      {/* 1. TOP HEADER */}
      <header className="max-w-6xl mx-auto w-full px-5 py-4 flex items-center justify-between border-b border-gray-100 dark:border-gray-800/80">
        <Link to="/" className="flex items-center space-x-2.5 group">
          <div className="w-8 h-8 rounded-xl bg-primary-600 flex items-center justify-center text-white font-black text-base shadow-sm group-hover:scale-105 transition-transform">
            S
          </div>
          <span className="text-lg font-black bg-gradient-to-r from-primary-600 to-emerald-500 bg-clip-text text-transparent">
            SpeakingAI
          </span>
        </Link>

        <div>
          {isAuthenticated ? (
            <div className="flex items-center space-x-2.5">
              <Link
                to={user?.cefrLevel ? '/dashboard' : '/onboarding'}
                className="px-4 py-1.5 text-xs font-bold rounded-xl bg-primary-600 text-white hover:bg-primary-700 transition flex items-center space-x-1"
              >
                <span>Vào phòng học</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <button
                onClick={logout}
                title="Đăng xuất"
                className="p-1.5 text-gray-400 hover:text-rose-500 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="px-4 py-1.5 text-xs font-bold rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:border-primary-600 hover:text-primary-600 dark:hover:border-primary-400 dark:hover:text-primary-400 transition"
            >
              Đăng nhập
            </Link>
          )}
        </div>
      </header>

      {/* 2. HERO SECTION: Kích thước nhỏ lại, khoảng cách tinh gọn */}
      <section className="max-w-3xl mx-auto w-full px-5 pt-8 pb-8 text-center">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight leading-snug mb-3">
          Học tiếng Anh giao tiếp <br />
          <span className="bg-gradient-to-r from-primary-600 to-emerald-500 bg-clip-text text-transparent">
            qua từng tình huống thực tế
          </span>
        </h1>

        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-xl mx-auto leading-relaxed mb-5 font-normal">
          Luyện phản xạ nói tự nhiên bằng cách nhập vai theo ngữ cảnh đời sống, du lịch và công việc.
          Tự tin trò chuyện và nhận gợi ý diễn đạt sau mỗi buổi học.
        </p>

        <div className="flex justify-center">
          <Link
            to={isAuthenticated ? (user?.cefrLevel ? '/dashboard' : '/onboarding') : '/register'}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-emerald-600 hover:from-primary-700 hover:to-emerald-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-primary-600/20 transition flex items-center space-x-1.5"
          >
            <span>Bắt đầu ngay</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* 3. SECTION LUỒNG THAO TÁC: Sắp xếp theo chiều câu chuyện */}
      <section className="max-w-5xl mx-auto w-full px-5 py-8 border-t border-gray-100 dark:border-gray-800">
        <div className="text-center mb-6">
          <h2 className="text-xl font-extrabold tracking-tight">
            Hành trình luyện tập của bạn
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Một vòng lặp học tập tự nhiên giúp nâng cao phản xạ mỗi ngày
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
          {/* Bước 1 */}
          <div className="relative p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/60 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <div className="w-7 h-7 rounded-lg bg-primary-100 dark:bg-primary-950/80 flex items-center justify-center text-primary-600 dark:text-primary-400">
                  <Compass className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950 px-2 py-0.5 rounded-full">
                  1. Khởi đầu
                </span>
              </div>
              <h3 className="font-bold text-sm mb-1.5 text-gray-900 dark:text-white">
                Chọn đề tài
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                Bắt đầu bằng một bối cảnh thực tế bạn sắp gặp phải: gọi cà phê, làm thủ tục chuyến bay hay phỏng vấn.
              </p>
            </div>
          </div>

          {/* Bước 2 */}
          <div className="relative p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/60 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <div className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <Mic className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-full">
                  2. Nhập vai
                </span>
              </div>
              <h3 className="font-bold text-sm mb-1.5 text-gray-900 dark:text-white">
                Hội thoại
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                Đóng vai đàm thoại tự nhiên hai chiều với AI qua giọng nói hoặc văn bản mà không bị ngắt quãng giữa chừng.
              </p>
            </div>
          </div>

          {/* Bước 3 */}
          <div className="relative p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/60 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <div className="w-7 h-7 rounded-lg bg-sky-100 dark:bg-sky-950/80 flex items-center justify-center text-sky-600 dark:text-sky-400">
                  <Award className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950 px-2 py-0.5 rounded-full">
                  3. Đánh giá
                </span>
              </div>
              <h3 className="font-bold text-sm mb-1.5 text-gray-900 dark:text-white">
                Đánh giá & Phản hồi
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                Kết thúc phiên để xem điểm số, nhận phân tích câu chưa tự nhiên và cách nói bản xứ hay hơn.
              </p>
            </div>
          </div>

          {/* Bước 4 */}
          <div className="relative p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/60 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <div className="w-7 h-7 rounded-lg bg-amber-100 dark:bg-amber-950/80 flex items-center justify-center text-amber-600 dark:text-amber-400">
                  <BookOpen className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950 px-2 py-0.5 rounded-full">
                  4. Ghi nhớ
                </span>
              </div>
              <h3 className="font-bold text-sm mb-1.5 text-gray-900 dark:text-white">
                Ôn tập từ vựng
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                Lưu lại các từ vựng đắt giá từ buổi học vào sổ tay và củng cố lâu dài qua các bài tập Flashcard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SECTION CHỦ ĐỀ MỚI: Thiết kế chuẩn xác theo mẫu hình ảnh đính kèm (Khung 16:9, badges trên ảnh, tiêu đề, mô tả) */}
      <section className="max-w-5xl mx-auto w-full px-5 py-8 border-t border-gray-100 dark:border-gray-800">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight">
              Chủ đề giao tiếp mới
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Lướt ngang để khám phá các ngữ cảnh đàm thoại phong phú
            </p>
          </div>

          {/* Nút điều hướng lướt */}
          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => scrollCarousel('left')}
              className="p-1.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800 transition"
              aria-label="Lướt sang trái"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scrollCarousel('right')}
              className="p-1.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800 transition"
              aria-label="Lướt sang phải"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Khung thẻ lướt ngang */}
        <div
          ref={carouselRef}
          className="flex space-x-4 overflow-x-auto pb-3 pt-1 scroll-smooth snap-x snap-mandatory"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {featuredScenarios.map((item, idx) => (
            <div
              key={idx}
              className="w-[270px] sm:w-[290px] flex-shrink-0 snap-start rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700/80 p-4 shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300 group"
            >
              <div>
                {/* 1. KHUNG HÌNH ẢNH 16:9: Có viền nét đứt nhẹ, badges chủ đề bên trái và cấp độ [ A 2 ] bên phải */}
                <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-700 mb-3.5 border border-slate-200/80 dark:border-slate-700/80">
                  {/* Hình minh họa chất lượng cao */}
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />

                  {/* Badge Chủ đề góc trên bên trái: Icon + Tên chủ đề (e.g. ☕ ĐỜI SỐNG) */}
                  <div className="absolute top-2.5 left-2.5 flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-white/95 dark:bg-slate-800/95 backdrop-blur-md border border-slate-200/80 dark:border-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200 shadow-sm">
                    <span className="text-xs">{item.icon}</span>
                    <span className="tracking-wider uppercase">{item.category}</span>
                  </div>

                  {/* Badge Cấp độ góc trên bên phải: [ A 2 ] chuẩn font monospace */}
                  <div className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-white/95 dark:bg-slate-800/95 backdrop-blur-md border border-slate-200/80 dark:border-slate-700 text-[11px] font-mono font-bold text-slate-800 dark:text-slate-200 tracking-wider shadow-sm">
                    [ {item.level} ]
                  </div>
                </div>

                {/* 2. Tiêu đề ngắn gọn: font-bold text-[#0f172a] đúng mẫu */}
                <h3 className="font-bold text-base text-[#0f172a] dark:text-slate-100 leading-snug mb-1.5 line-clamp-1">
                  {item.title}
                </h3>

                {/* 3. Đoạn mô tả rõ ràng, tự nhiên */}
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-normal line-clamp-2">
                  {item.desc}
                </p>
              </div>

              {/* Đường gạch đáy mờ tinh tế theo mẫu */}
              <div className="w-full h-[1px] bg-slate-100 dark:bg-slate-700/60 mt-4" />
            </div>
          ))}
        </div>
      </section>

      {/* 5. FOOTER */}
      <footer className="border-t border-gray-100 dark:border-gray-800 py-4 text-center text-xs text-gray-400">
        SpeakingAI © 2026 • Nền tảng học tiếng Anh giao tiếp theo ngữ cảnh.
      </footer>
    </div>
  );
}
