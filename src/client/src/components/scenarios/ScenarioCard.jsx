import React, { useState } from 'react';
import { Languages } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  getScenarioCategoryLabel,
  getScenarioCategoryFallbackImage
} from '../../utils/scenarioCategories';

export default function ScenarioCard({ scenario, onSelect }) {
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const [showViDesc, setShowViDesc] = useState(false);

  const categoryName = getScenarioCategoryLabel(scenario.category, isEnMode);
  const categoryIcon = scenario.icon || '💬';

  // Màu sắc badge CEFR hiện đại theo hệ thống (không viền)
  const cefrBadgeStyles = {
    A1: 'text-emerald-600 dark:text-emerald-400',
    A2: 'text-teal-600 dark:text-teal-400',
    B1: 'text-sky-600 dark:text-sky-400',
    B2: 'text-indigo-600 dark:text-indigo-400',
    C1: 'text-purple-600 dark:text-purple-400'
  };

  const currentCefrStyle = cefrBadgeStyles[scenario.cefrLevel] || cefrBadgeStyles.A1;

  // Ảnh bìa đại diện chất lượng cao
  const cardImage =
    scenario.imageUrl ||
    scenario.image ||
    getScenarioCategoryFallbackImage(scenario.category);

  const displayDescription = isEnMode
    ? showViDesc
      ? scenario.contextDescriptionVi || scenario.contextDescription
      : scenario.contextDescription || scenario.contextDescriptionVi
    : scenario.contextDescriptionVi || scenario.contextDescription;

  return (
    <div
      onClick={() => onSelect(scenario)}
      className="group rounded-2xl overflow-hidden bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/80 shadow-sm hover:shadow-xl hover:border-primary-500/40 dark:hover:border-primary-500/40 transition-all duration-300 cursor-pointer flex flex-col transform hover:-translate-y-1"
    >
      {/* 1. KHUNG ẢNH BÌA DÁNG DỌC CHO LƯỚI 4 CỘT */}
      <div className="relative h-40 sm:h-40 w-full overflow-hidden bg-gray-100 dark:bg-gray-750 shadow-inner shrink-0">
        <img
          src={cardImage}
          alt={scenario.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20 pointer-events-none" />

        {/* Badge danh mục góc trên bên trái (không border) */}
        <div className="absolute top-2.5 left-2.5 z-10 flex items-center space-x-1 px-2 py-0.5 rounded-lg bg-white/90 dark:bg-gray-900/90 backdrop-blur-md text-[11px] font-bold text-gray-800 dark:text-gray-100 shadow-sm max-w-[70%]">
          <span className="shrink-0">{categoryIcon}</span>
          <span className="truncate">{categoryName}</span>
        </div>

        {/* Badge cấp độ CEFR góc trên bên phải (không border) */}
        <div
          className={`absolute top-2.5 right-2.5 z-10 px-2 py-0.5 rounded-lg backdrop-blur-md text-[11px] font-black tracking-wider shadow-sm ${currentCefrStyle} bg-white/90 dark:bg-gray-900/90`}
        >
          {scenario.cefrLevel || 'A1'}
        </div>
      </div>

      {/* 2. TIÊU ĐỀ & MÔ TẢ CÂN ĐỀU 4 CẠNH */}
      <div className="px-3.5 pt-3 pb-4 flex-1 flex flex-col">
        <h3 className="font-bold text-sm sm:text-[15px] text-[#0f172a] dark:text-gray-100 leading-snug line-clamp-2 mb-1.5 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
          {scenario.title}
        </h3>

        <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-normal line-clamp-3">
          {displayDescription}
        </p>
      </div>
    </div>
  );
}
