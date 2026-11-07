import React from 'react';
import { Sparkles, MessageCircle, ArrowRight, User, Bot, CheckCircle2, Clock } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export default function ScenarioCard({ scenario, onSelect, status = 'not_started' }) {
  const { language } = useLanguage();

  // Màu sắc badge theo cấp độ CEFR
  const cefrColors = {
    A1: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
    A2: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800',
    B1: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
    B2: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
    C1: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
  };

  const statusBadges = {
    not_started: {
      label: language === 'vi' ? 'Chưa học' : 'Not started',
      className: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300',
      icon: null
    },
    in_progress: {
      label: language === 'vi' ? 'Đang học' : 'In progress',
      className: 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
      icon: Clock
    },
    completed: {
      label: language === 'vi' ? 'Đã hoàn thành' : 'Completed',
      className: 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800',
      icon: CheckCircle2
    }
  };

  const StatusIcon = statusBadges[status]?.icon;

  return (
    <div
      onClick={() => onSelect(scenario)}
      className="group relative flex flex-col justify-between bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700/80 p-5 shadow-sm hover:shadow-xl hover:border-primary-500/50 dark:hover:border-primary-500/50 transition-all duration-300 cursor-pointer overflow-hidden transform hover:-translate-y-1"
    >
      {/* Background Accent Top */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary-500 to-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      <div>
        {/* Header card: Icon + Badges */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-50 to-primary-100/60 dark:from-primary-950/80 dark:to-gray-800 flex items-center justify-center text-2xl shadow-inner group-hover:scale-110 transition-transform">
            {scenario.icon || '💬'}
          </div>

          <div className="flex items-center space-x-1.5 flex-wrap justify-end gap-y-1">
            {/* CEFR Level */}
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-black border ${
                cefrColors[scenario.cefrLevel] || cefrColors.A1
              }`}
            >
              {scenario.cefrLevel}
            </span>

            {/* Trạng thái học tập */}
            <span
              className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                statusBadges[status]?.className
              }`}
            >
              {StatusIcon && <StatusIcon className="w-3 h-3 mr-0.5" />}
              <span>{statusBadges[status]?.label}</span>
            </span>
          </div>
        </div>

        {/* Tiêu đề song ngữ */}
        <h3 className="font-extrabold text-gray-900 dark:text-white text-base leading-snug group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
          {scenario.title}
        </h3>
        {scenario.titleVi && (
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-1">
            {scenario.titleVi}
          </p>
        )}

        {/* Mô tả bối cảnh */}
        <p className="text-xs text-gray-600 dark:text-gray-300 mt-2.5 line-clamp-2 leading-relaxed">
          {language === 'vi' && scenario.contextDescriptionVi
            ? scenario.contextDescriptionVi
            : scenario.contextDescription}
        </p>

        {/* Thông tin vai trò */}
        <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-700/60 grid grid-cols-2 gap-2 text-[11px]">
          <div className="flex items-center space-x-1.5 text-gray-500 dark:text-gray-400">
            <Bot className="w-3.5 h-3.5 text-primary-500 shrink-0" />
            <span className="truncate">
              AI: <strong className="text-gray-700 dark:text-gray-200 font-semibold">{scenario.aiRole}</strong>
            </span>
          </div>
          <div className="flex items-center space-x-1.5 text-gray-500 dark:text-gray-400">
            <User className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span className="truncate">
              Bạn: <strong className="text-gray-700 dark:text-gray-200 font-semibold">{scenario.userRole}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Footer card: Từ vựng gợi ý & Nút hành động */}
      <div className="mt-5 pt-3 border-t border-gray-100 dark:border-gray-700/60 flex items-center justify-between">
        <span className="inline-flex items-center space-x-1 text-xs font-semibold text-gray-500 dark:text-gray-400">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>{scenario.sampleVocabularies?.length || 5} từ gợi ý</span>
        </span>

        <span className="inline-flex items-center space-x-1 text-xs font-bold text-primary-600 dark:text-primary-400 group-hover:translate-x-1 transition-transform">
          <span>Khám phá</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </div>
  );
}

