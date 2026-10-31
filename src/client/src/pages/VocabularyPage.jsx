import React from 'react';
import { BookMarked, Sparkles, Plus, Play, Search } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export default function VocabularyPage() {
  const { t } = useLanguage();

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white flex items-center space-x-2">
            <BookMarked className="w-6 h-6 text-primary-600" />
            <span>{t('nav.vocabulary')}</span>
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Ghi nhớ từ vựng sâu trong ngữ cảnh với thuật toán lặp lại ngắt quãng (Spaced Repetition)
          </p>
        </div>

        <button
          onClick={() => alert('Chức năng thêm bộ sưu tập cá nhân sẽ hoàn thiện ở Giai đoạn 4!')}
          className="px-4 py-2.5 rounded-2xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow-md shadow-primary-600/20 transition flex items-center justify-center space-x-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ Tạo bộ sưu tập mới</span>
        </button>
      </div>

      {/* Nhiệm vụ hôm nay */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-lg shadow-emerald-600/20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Nhiệm vụ hôm nay (Today's Review)</span>
            </div>
            <h3 className="text-xl font-bold">Bạn chưa có từ vựng cần ôn tập hôm nay</h3>
            <p className="text-xs text-emerald-100 mt-1">
              Hãy bắt đầu tham gia một buổi hội thoại để bôi đen và lưu các từ vựng mới vào sổ tay!
            </p>
          </div>

          <button
            disabled
            className="px-6 py-3 rounded-2xl bg-white/20 text-white font-bold text-xs cursor-not-allowed opacity-75 self-start md:self-auto"
          >
            Bắt đầu ôn (0 từ)
          </button>
        </div>
      </div>

      {/* Thống kê từ vựng */}
      <div className="grid grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-center shadow-sm">
          <p className="text-xs text-gray-400 font-bold uppercase mb-1">Chưa ôn</p>
          <span className="text-2xl font-black text-gray-900 dark:text-white">0</span>
        </div>
        <div className="p-5 rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-center shadow-sm">
          <p className="text-xs text-gray-400 font-bold uppercase mb-1">Cần ôn lại</p>
          <span className="text-2xl font-black text-amber-500">0</span>
        </div>
        <div className="p-5 rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-center shadow-sm">
          <p className="text-xs text-gray-400 font-bold uppercase mb-1">Đã thuộc</p>
          <span className="text-2xl font-black text-primary-600">0</span>
        </div>
      </div>
    </div>
  );
}

