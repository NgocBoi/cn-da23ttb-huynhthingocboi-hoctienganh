import React, { useState } from 'react';
import { Languages } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export default function ScenarioCard({ scenario, onSelect }) {
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const [showViDesc, setShowViDesc] = useState(false);

  // Chuẩn hóa tên danh mục và icon theo ngôn ngữ
  const categoryLabelMap = {
    'Daily Life': isEnMode ? 'Daily Life' : 'Đời sống',
    Travel: isEnMode ? 'Travel' : 'Du lịch',
    Work: isEnMode ? 'Work' : 'Công việc'
  };

  const categoryName =
    categoryLabelMap[scenario.category] ||
    scenario.category ||
    (isEnMode ? 'Topic' : 'Chủ đề');
  const categoryIcon = scenario.icon || '💬';

  // Màu sắc badge CEFR hiện đại theo hệ thống
  const cefrBadgeStyles = {
    A1: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    A2: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20',
    B1: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20',
    B2: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
    C1: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20'
  };

  const currentCefrStyle = cefrBadgeStyles[scenario.cefrLevel] || cefrBadgeStyles.A1;

  // Ảnh bìa đại diện chất lượng cao
  const cardImage =
    scenario.imageUrl ||
    scenario.image ||
    (scenario.category === 'Travel'
      ? 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=600&auto=format&fit=crop&q=80'
      : scenario.category === 'Work'
      ? 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&auto=format&fit=crop&q=80'
      : 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600&auto=format&fit=crop&q=80');

  const displayDescription = isEnMode
    ? showViDesc
      ? scenario.contextDescriptionVi || scenario.contextDescription
      : scenario.contextDescription || scenario.contextDescriptionVi
    : scenario.contextDescriptionVi || scenario.contextDescription;

  return (
    <div
      onClick={() => onSelect(scenario)}
      className="group rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/80 p-4 shadow-sm hover:shadow-xl hover:border-primary-500/40 dark:hover:border-primary-500/40 transition-all duration-300 cursor-pointer flex flex-col justify-between transform hover:-translate-y-1"
    >
      <div>
        {/* 1. KHUNG ẢNH BÌA 16:9 HIỆN ĐẠI */}
        <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-750 mb-3.5 shadow-inner">
          <img
            src={cardImage}
            alt={scenario.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20 pointer-events-none" />

          {/* Badge danh mục góc trên bên trái */}
          <div className="absolute top-3 left-3 z-10 flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border border-white/30 dark:border-gray-700 text-xs font-bold text-gray-800 dark:text-gray-100 shadow-sm">
            <span>{categoryIcon}</span>
            <span>{categoryName}</span>
          </div>

          {/* Badge cấp độ CEFR góc trên bên phải */}
          <div
            className={`absolute top-3 right-3 z-10 px-2.5 py-1 rounded-xl backdrop-blur-md border text-xs font-black tracking-wider shadow-sm ${currentCefrStyle} bg-white/90 dark:bg-gray-900/90`}
          >
            {scenario.cefrLevel || 'A1'}
          </div>
        </div>

        {/* 2. TIÊU ĐỀ THẺ */}
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <h3 className="font-bold text-base text-[#0f172a] dark:text-gray-100 leading-snug line-clamp-1 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
            {scenario.title}
          </h3>

          {/* Nút chủ động xem bản dịch tiếng Việt khi ở English Mode */}
          {isEnMode && scenario.contextDescriptionVi && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowViDesc((prev) => !prev);
              }}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border shrink-0 flex items-center space-x-1 transition ${
                showViDesc
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                  : 'bg-gray-50 dark:bg-gray-700/70 text-gray-500 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-emerald-500'
              }`}
              title="Toggle Vietnamese translation"
            >
              <Languages className="w-3 h-3" />
              <span>{showViDesc ? 'EN' : 'VI'}</span>
            </button>
          )}
        </div>

        {/* 3. MÔ TẢ TỰ NHIÊN RÕ RÀNG */}
        <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-normal line-clamp-2">
          {displayDescription}
        </p>
      </div>

      {/* Đường gạch đáy mờ nhẹ tinh tế */}
      <div className="w-full h-px bg-gray-100 dark:bg-gray-700/60 mt-4" />
    </div>
  );
}
