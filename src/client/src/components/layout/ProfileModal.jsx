import React, { useState } from 'react';
import { X, User, Mail, Award, Flame, Zap, Target, Calendar } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import api from '../../services/api';

export default function ProfileModal({ isOpen, onClose }) {
  const { user, updateUser } = useAuth();
  const { language, t } = useLanguage();
  const isEnMode = language === 'en';

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [learningGoal, setLearningGoal] = useState(user?.learningGoal || 'Daily Life');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    try {
      setLoading(true);
      const res = await api.put('/users/profile', {
        fullName,
        learningGoal,
      });
      updateUser(res.data.data.user);
      setSuccessMsg(isEnMode ? 'Profile updated successfully!' : 'Cập nhật hồ sơ thành công!');
      setTimeout(() => {
        setSuccessMsg('');
        onClose();
      }, 1200);
    } catch (err) {
      setErrorMsg(err.message || (isEnMode ? 'Failed to update profile' : 'Không thể cập nhật hồ sơ'));
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return isEnMode ? 'Recently joined' : 'Mới tham gia';
    return new Date(dateString).toLocaleDateString(isEnMode ? 'en-US' : 'vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-gray-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-gray-100 dark:border-gray-700 relative">
        {/* Nút đóng */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Tiêu đề & Avatar */}
        <div className="flex items-center space-x-4 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-primary-600 to-emerald-400 flex items-center justify-center text-white text-2xl font-black shadow-md shadow-primary-600/30">
            {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {t('profile.title')}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
          </div>
        </div>

        {/* Huy hiệu Thống kê nhanh */}
        <div className="grid grid-cols-3 gap-3 mb-6 p-4 rounded-2xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-700/60">
          <div className="text-center">
            <div className="inline-flex items-center justify-center text-amber-500 mb-1">
              <Zap className="w-4 h-4 mr-1" />
              <span className="font-extrabold text-base text-gray-900 dark:text-white">
                {user?.xp || 0}
              </span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">{t('header.xp')}</p>
          </div>

          <div className="text-center border-x border-gray-200 dark:border-gray-700">
            <div className="inline-flex items-center justify-center text-orange-500 mb-1">
              <Flame className="w-4 h-4 mr-1" />
              <span className="font-extrabold text-base text-gray-900 dark:text-white">
                {user?.streakDays || 0}
              </span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Streak</p>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center justify-center text-primary-600 mb-1">
              <Award className="w-4 h-4 mr-1" />
              <span className="font-extrabold text-base text-gray-900 dark:text-white">
                {user?.cefrLevel || (isEnMode ? 'Not tested' : 'Chưa test')}
              </span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">CEFR</p>
          </div>
        </div>

        {/* Thông báo kết quả */}
        {successMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
            {successMsg}
          </div>
        )}
        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        {/* Form cập nhật */}
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-1.5">
              {t('profile.fullName')}
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 focus:border-primary-500 text-gray-900 dark:text-white text-sm outline-none transition"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-1.5">
              {t('profile.learningGoal')}
            </label>
            <div className="relative">
              <Target className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              <select
                value={learningGoal}
                onChange={(e) => setLearningGoal(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 focus:border-primary-500 text-gray-900 dark:text-white text-sm outline-none transition"
              >
                <option value="Daily Life">
                  {isEnMode ? 'Daily Life Communication' : 'Giao tiếp đời sống hàng ngày'}
                </option>
                <option value="Travel">
                  {isEnMode ? 'Travel & World Exploration' : 'Du lịch & Khám phá thế giới'}
                </option>
                <option value="Work">
                  {isEnMode ? 'Work & Job Interview' : 'Công việc & Phỏng vấn tuyển dụng'}
                </option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between text-xs text-gray-400">
            <span className="flex items-center space-x-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>{t('profile.joinedAt')}: {formatDate(user?.createdAt)}</span>
            </span>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-100 dark:border-gray-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 text-sm font-semibold transition"
            >
              {t('profile.close')}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-bold shadow-md shadow-primary-600/30 transition disabled:opacity-50"
            >
              {loading ? (isEnMode ? 'Saving...' : 'Đang lưu...') : t('profile.save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

