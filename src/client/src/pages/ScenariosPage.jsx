import React, { useState } from 'react';
import { Compass, Search, Filter, RotateCcw, Plus, Sparkles } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export default function ScenariosPage() {
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedCefr, setSelectedCefr] = useState(null);
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'in_progress' | 'history'

  const categories = [
    { id: 'Daily Life', label: '☕ Đời sống' },
    { id: 'Travel', label: '✈️ Du lịch' },
    { id: 'Work', label: '💼 Công việc' },
  ];

  const cefrLevels = ['A1', 'A2', 'B1', 'B2', 'C1'];

  const resetFilters = () => {
    setSelectedCategory(null);
    setSelectedCefr(null);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header & Button Tạo tình huống tùy chỉnh (P2) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white flex items-center space-x-2">
            <Compass className="w-6 h-6 text-primary-600" />
            <span>{t('nav.scenarios')}</span>
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Chọn ngữ cảnh bạn muốn nhập vai để rèn phản xạ giao tiếp tự nhiên
          </p>
        </div>

        <button
          onClick={() => alert('Tính năng Tạo tình huống tùy chỉnh bằng AI (P2) sẽ có ở Giai đoạn 2!')}
          className="px-4 py-2.5 rounded-2xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow-md shadow-primary-600/20 transition flex items-center justify-center space-x-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ Tạo tình huống</span>
        </button>
      </div>

      {/* Thanh công cụ & Bộ lọc nhanh */}
      <div className="p-4 rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/80 shadow-sm space-y-3">
        {/* Hàng 1: Tabs Trạng thái */}
        <div className="flex items-center space-x-2 border-b border-gray-100 dark:border-gray-700 pb-3">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'all'
                ? 'bg-primary-50 dark:bg-primary-950 text-primary-600 dark:text-primary-400'
                : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            Tất cả chủ đề
          </button>
          <button
            onClick={() => setActiveTab('in_progress')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'in_progress'
                ? 'bg-primary-50 dark:bg-primary-950 text-primary-600 dark:text-primary-400'
                : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            Đang học
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'history'
                ? 'bg-primary-50 dark:bg-primary-950 text-primary-600 dark:text-primary-400'
                : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            Lịch sử luyện tập
          </button>
        </div>

        {/* Hàng 2: Lọc Chủ đề & CEFR */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {/* Lọc Category */}
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  selectedCategory === cat.id
                    ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
                    : 'bg-gray-50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-primary-500'
                }`}
              >
                {cat.label}
              </button>
            ))}

            <div className="h-4 w-px bg-gray-200 dark:bg-gray-700 mx-1 hidden sm:block" />

            {/* Lọc CEFR */}
            {cefrLevels.map((lvl) => (
              <button
                key={lvl}
                onClick={() => setSelectedCefr(selectedCefr === lvl ? null : lvl)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-black border transition ${
                  selectedCefr === lvl
                    ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
                    : 'bg-gray-50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-primary-500'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          {/* Nút Reset (Bỏ lọc) */}
          {(selectedCategory || selectedCefr) && (
            <button
              onClick={resetFilters}
              className="text-xs font-bold text-gray-500 hover:text-primary-600 dark:hover:text-primary-400 flex items-center space-x-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Xem lại tất cả</span>
            </button>
          )}
        </div>
      </div>

      {/* Grid danh sách tình huống (sẽ hoàn thiện data đầy đủ ở Giai đoạn 2) */}
      <div className="p-8 rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-center">
        <Sparkles className="w-8 h-8 text-primary-500 mx-auto mb-3" />
        <h3 className="font-bold text-base text-gray-900 dark:text-white mb-1">
          Hệ thống danh mục tình huống (Module 3)
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 max-w-md mx-auto">
          Danh mục tình huống chuẩn hóa với AI sẽ được seed và kết nối đầy đủ trong Giai đoạn 2 theo kế hoạch!
        </p>
      </div>
    </div>
  );
}

