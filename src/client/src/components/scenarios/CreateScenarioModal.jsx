import React, { useState } from 'react';
import { X, Sparkles, Plus, Loader2 } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export default function CreateScenarioModal({ isOpen, onClose, onCreateSuccess, onCreateScenario }) {
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Daily Life');
  const [cefrLevel, setCefrLevel] = useState('A2');
  const [contextDescription, setContextDescription] = useState('');
  const [aiRole, setAiRole] = useState('Assistant');
  const [userRole, setUserRole] = useState('Customer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const categories = [
    { id: 'Daily Life', label: isEnMode ? '☕ Daily Life' : '☕ Đời sống' },
    { id: 'Travel', label: isEnMode ? '✈️ Travel' : '✈️ Du lịch' },
    { id: 'Work', label: isEnMode ? '💼 Work' : '💼 Công việc' },
  ];

  const cefrLevels = ['A1', 'A2', 'B1', 'B2', 'C1'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError(isEnMode ? 'Please enter a scenario title.' : 'Vui lòng nhập tiêu đề tình huống.');
      return;
    }
    if (!contextDescription.trim()) {
      setError(
        isEnMode
          ? 'Please enter the context description you want to practice.'
          : 'Vui lòng nhập mô tả bối cảnh muốn luyện nói.'
      );
      return;
    }

    try {
      setLoading(true);
      setError('');
      const submitFn = onCreateSuccess || onCreateScenario;
      if (submitFn) {
        await submitFn({
          title: title.trim(),
          category,
          cefrLevel,
          contextDescription: contextDescription.trim(),
          aiRole: aiRole.trim() || 'AI Partner',
          userRole: userRole.trim() || 'Learner',
          icon: category === 'Travel' ? '✈️' : category === 'Work' ? '💼' : '☕',
        });
      }
      onClose();
    } catch (err) {
      setError(
        err.message ||
          (isEnMode ? 'Failed to create scenario. Please try again.' : 'Không thể tạo tình huống. Vui lòng thử lại.')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="relative w-full max-w-lg bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden transform transition-all my-8">
        {/* Header Modal */}
        <div className="p-6 pb-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-950 flex items-center justify-center text-primary-600 dark:text-primary-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-black text-gray-900 dark:text-white">
              {isEnMode ? 'Create Custom Scenario' : 'Tạo tình huống tùy chỉnh'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-2xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-600 dark:text-rose-400">
              {error}
            </div>
          )}

          {/* Tiêu đề */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
              {isEnMode ? 'Scenario Title' : 'Tiêu đề tình huống'} <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                isEnMode
                  ? 'e.g. Ordering at a Fast Food Counter...'
                  : 'VD: Gọi món tại quầy đồ ăn nhanh...'
              }
              className="w-full px-4 py-2.5 rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
            />
          </div>

          {/* Chọn Danh mục */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
              {isEnMode ? 'Category' : 'Chủ đề'}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {categories.map((cat) => (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => setCategory(cat.id)}
                  className={`py-2 rounded-2xl text-xs font-bold border transition ${
                    category === cat.id
                      ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
                      : 'bg-gray-50 dark:bg-gray-700/50 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Chọn Trình độ CEFR */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
              {isEnMode ? 'Target CEFR Level' : 'Trình độ CEFR mong muốn'}
            </label>
            <div className="grid grid-cols-5 gap-1.5">
              {cefrLevels.map((lvl) => (
                <button
                  type="button"
                  key={lvl}
                  onClick={() => setCefrLevel(lvl)}
                  className={`py-2 rounded-2xl text-xs font-black border transition ${
                    cefrLevel === lvl
                      ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
                      : 'bg-gray-50 dark:bg-gray-700/50 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Mô tả bối cảnh */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
              {isEnMode ? 'Context Description' : 'Mô tả bối cảnh tình huống'}{' '}
              <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              value={contextDescription}
              onChange={(e) => setContextDescription(e.target.value)}
              placeholder={
                isEnMode
                  ? 'Describe the situation you want to practice (e.g. You are at a subway station asking for directions to the museum)...'
                  : 'Nhập bối cảnh bạn muốn luyện nói (ví dụ: Bạn đang ở nhà ga tàu điện ngầm và muốn hỏi đường đến bảo tàng)...'
              }
              className="w-full px-4 py-2.5 rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition resize-none"
            />
          </div>

          {/* Vai trò AI & Bạn */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
                {isEnMode ? 'AI Role' : 'Vai trò của AI'}
              </label>
              <input
                type="text"
                value={aiRole}
                onChange={(e) => setAiRole(e.target.value)}
                placeholder="e.g. Station Officer"
                className="w-full px-3 py-2 rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900 text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
                {isEnMode ? 'Your Role' : 'Vai trò của bạn'}
              </label>
              <input
                type="text"
                value={userRole}
                onChange={(e) => setUserRole(e.target.value)}
                placeholder="e.g. Commuter"
                className="w-full px-3 py-2 rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900 text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
              />
            </div>
          </div>

          {/* Footer Submit */}
          <div className="pt-3 border-t border-gray-100 dark:border-gray-700 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-2xl text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
            >
              {isEnMode ? 'Cancel' : 'Hủy'}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-2xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow-md shadow-primary-600/20 transition flex items-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isEnMode ? 'Creating...' : 'Đang khởi tạo...'}</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>{isEnMode ? 'Create & Start' : 'Tạo & Bắt đầu'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

