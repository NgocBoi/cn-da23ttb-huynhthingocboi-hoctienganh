import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Mail,
  Target,
  Award,
  Flame,
  Zap,
  MessageSquare,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Calendar,
  ArrowRight,
  ArrowLeft,
  Pencil
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import {
  getUserProfileApi,
  updateUserProfileApi,
  uploadUserAvatarApi,
  verifyPasswordApi,
  changePasswordApi
} from '../services/userService';
import PronunciationLineChart from '../components/profile/PronunciationLineChart';

const CEFR_OPTIONS = [
  { value: 'A1', labelVi: 'A1 - Căn bản', labelEn: 'A1 - Beginner' },
  { value: 'A2', labelVi: 'A2 - Sơ cấp', labelEn: 'A2 - Elementary' },
  { value: 'B1', labelVi: 'B1 - Trung cấp', labelEn: 'B1 - Intermediate' },
  { value: 'B2', labelVi: 'B2 - Trung cấp trên', labelEn: 'B2 - Upper-Intermediate' },
  { value: 'C1', labelVi: 'C1 - Cao cấp', labelEn: 'C1 - Advanced' }
];

const GOAL_OPTIONS = [
  { value: 'Daily Life', labelVi: 'Giao tiếp đời sống hàng ngày', labelEn: 'Daily Life Communication' },
  { value: 'Travel', labelVi: 'Du lịch & Khám phá thế giới', labelEn: 'Travel & World Exploration' },
  { value: 'Work', labelVi: 'Công việc & Phỏng vấn tuyển dụng', labelEn: 'Work & Job Interview' }
];

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const text = (vi, en) => (isEnMode ? en : vi);

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    streakDays: user?.streakDays || 0,
    xp: user?.xp || 0,
    completedSessions: 0,
    totalSessions: 0
  });
  const [pronunciationStats, setPronunciationStats] = useState({
    averageScore: null,
    bestScore: null,
    latestScore: null,
    trendDelta: null,
    totalAssessedSessions: 0,
    history: []
  });

  // Thông tin cơ bản có thể chỉnh sửa
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [learningGoal, setLearningGoal] = useState(user?.learningGoal || 'Daily Life');
  const [cefrLevel, setCefrLevel] = useState(user?.cefrLevel || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });

  // Cài đặt: Xem mật khẩu (yêu cầu nhập đúng mật khẩu mới cho xem)
  const [showViewVerifyBox, setShowViewVerifyBox] = useState(false);
  const [viewPasswordInput, setViewPasswordInput] = useState('');
  const [verifyingView, setVerifyingView] = useState(false);
  const [viewPasswordError, setViewPasswordError] = useState('');
  const [revealedPassword, setRevealedPassword] = useState('');

  // Cài đặt: Đổi mật khẩu (2 bước: xác minh mật khẩu hiện tại -> đúng mới hiện form mật khẩu mới)
  const [changeStep, setChangeStep] = useState('idle'); // 'idle' | 'verify' | 'new_password'
  const [currentPasswordInput, setCurrentPasswordInput] = useState('');
  const [verifiedCurrentPassword, setVerifiedCurrentPassword] = useState('');
  const [verifyingChange, setVerifyingChange] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState({ type: '', text: '' });

  const avatarInputRef = useRef(null);
  const revealTimeoutRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const res = await getUserProfileApi();
        if (!isMounted || !res?.data) return;

        const freshUser = res.data.user;
        if (freshUser) {
          updateUser(freshUser);
          setFullName(freshUser.fullName || '');
          setLearningGoal(freshUser.learningGoal || 'Daily Life');
          setCefrLevel(freshUser.cefrLevel || '');
        }
        if (res.data.stats) {
          setStats(res.data.stats);
        }
        if (res.data.pronunciationStats) {
          setPronunciationStats(res.data.pronunciationStats);
        }
      } catch (err) {
        console.warn('Không thể tải chi tiết hồ sơ:', err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchProfile();

    return () => {
      isMounted = false;
      if (revealTimeoutRef.current) clearTimeout(revealTimeoutRef.current);
      setRevealedPassword('');
    };
  }, []);

  // Tự ẩn mật khẩu sau 30 giây nếu người dùng đang xem
  useEffect(() => {
    if (revealTimeoutRef.current) clearTimeout(revealTimeoutRef.current);
    if (revealedPassword) {
      revealTimeoutRef.current = setTimeout(() => {
        setRevealedPassword('');
      }, 30000);
    }
    return () => {
      if (revealTimeoutRef.current) clearTimeout(revealTimeoutRef.current);
    };
  }, [revealedPassword]);

  const enterEditMode = () => {
    setFullName(user?.fullName || '');
    setLearningGoal(user?.learningGoal || 'Daily Life');
    setCefrLevel(user?.cefrLevel || '');
    setProfileMsg({ type: '', text: '' });
    setPasswordStatus({ type: '', text: '' });
    setIsEditing(true);
  };

  const exitEditMode = () => {
    setIsEditing(false);
    setProfileMsg({ type: '', text: '' });
    setPasswordStatus({ type: '', text: '' });
    setShowViewVerifyBox(false);
    setViewPasswordInput('');
    setViewPasswordError('');
    setRevealedPassword('');
    setChangeStep('idle');
    setCurrentPasswordInput('');
    setVerifiedCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setProfileMsg({ type: '', text: '' });
    try {
      setUploadingAvatar(true);
      const res = await uploadUserAvatarApi(file);
      if (res?.data?.user) {
        updateUser(res.data.user);
      }
      setProfileMsg({
        type: 'success',
        text: text('Cập nhật ảnh đại diện thành công!', 'Avatar updated successfully!')
      });
    } catch (err) {
      setProfileMsg({
        type: 'error',
        text: err.message || text('Không thể tải ảnh đại diện lên', 'Failed to upload avatar')
      });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg({ type: '', text: '' });

    try {
      setSavingProfile(true);
      const payload = { fullName: fullName.trim(), learningGoal };
      if (cefrLevel) {
        payload.cefrLevel = cefrLevel;
      }
      const res = await updateUserProfileApi(payload);
      if (res?.data?.user) {
        updateUser(res.data.user);
      }
      setProfileMsg({
        type: 'success',
        text: text('Cập nhật hồ sơ thành công!', 'Profile updated successfully!')
      });
    } catch (err) {
      setProfileMsg({
        type: 'error',
        text: err.message || text('Không thể cập nhật hồ sơ', 'Failed to update profile')
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleToggleViewPassword = () => {
    setPasswordStatus({ type: '', text: '' });
    setViewPasswordError('');

    if (revealedPassword) {
      setRevealedPassword('');
      return;
    }

    setShowViewVerifyBox((prev) => !prev);
    setViewPasswordInput('');
  };

  const handleConfirmViewPassword = async (e) => {
    e.preventDefault();
    setViewPasswordError('');
    if (!viewPasswordInput) {
      setViewPasswordError(text('Vui lòng nhập mật khẩu hiện tại', 'Please enter your current password'));
      return;
    }

    try {
      setVerifyingView(true);
      await verifyPasswordApi(viewPasswordInput);
      setRevealedPassword(viewPasswordInput);
      setViewPasswordInput('');
      setShowViewVerifyBox(false);
    } catch (err) {
      setViewPasswordError(
        err.message || text('Mật khẩu hiện tại không chính xác', 'Incorrect current password')
      );
    } finally {
      setVerifyingView(false);
    }
  };

  const handleStartChangePassword = () => {
    setPasswordStatus({ type: '', text: '' });
    setShowViewVerifyBox(false);
    setViewPasswordInput('');
    setViewPasswordError('');
    setCurrentPasswordInput('');
    setVerifiedCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowNewPwd(false);
    setShowConfirmPwd(false);
    setChangeStep('verify');
  };

  const handleCancelChangePassword = () => {
    setChangeStep('idle');
    setCurrentPasswordInput('');
    setVerifiedCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordStatus({ type: '', text: '' });
  };

  const handleVerifyCurrentForChange = async (e) => {
    e.preventDefault();
    setPasswordStatus({ type: '', text: '' });

    if (!currentPasswordInput) {
      setPasswordStatus({
        type: 'error',
        text: text('Vui lòng nhập mật khẩu hiện tại', 'Please enter your current password')
      });
      return;
    }

    try {
      setVerifyingChange(true);
      await verifyPasswordApi(currentPasswordInput);
      setVerifiedCurrentPassword(currentPasswordInput);
      setCurrentPasswordInput('');
      setChangeStep('new_password');
    } catch (err) {
      setPasswordStatus({
        type: 'error',
        text: err.message || text('Mật khẩu hiện tại không chính xác', 'Incorrect current password')
      });
    } finally {
      setVerifyingChange(false);
    }
  };

  const handleSubmitNewPassword = async (e) => {
    e.preventDefault();
    setPasswordStatus({ type: '', text: '' });

    if (newPassword.length < 6 || newPassword.length > 50) {
      setPasswordStatus({
        type: 'error',
        text: text('Mật khẩu mới phải có từ 6 đến 50 ký tự', 'New password must be 6-50 characters')
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordStatus({
        type: 'error',
        text: text('Mật khẩu nhập lại không khớp', 'Confirm password does not match')
      });
      return;
    }

    if (newPassword === verifiedCurrentPassword) {
      setPasswordStatus({
        type: 'error',
        text: text(
          'Mật khẩu mới phải khác mật khẩu hiện tại',
          'New password must be different from your current password'
        )
      });
      return;
    }

    try {
      setChangingPassword(true);
      await changePasswordApi({
        currentPassword: verifiedCurrentPassword,
        newPassword,
        confirmPassword
      });
      setRevealedPassword('');
      setChangeStep('idle');
      setVerifiedCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordStatus({
        type: 'success',
        text: text('Đổi mật khẩu thành công!', 'Password changed successfully!')
      });
    } catch (err) {
      setPasswordStatus({
        type: 'error',
        text: err.message || text('Không thể đổi mật khẩu', 'Failed to change password')
      });
    } finally {
      setChangingPassword(false);
    }
  };

  const formatJoinedDate = (dateString) => {
    if (!dateString) return text('Mới tham gia', 'Recently joined');
    const date = new Date(dateString);
    if (isEnMode) {
      const monthYear = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      return `Joined ${monthYear}`;
    }
    const month = date.getMonth() + 1;
    const year = date.getFullYear();
    return `Đã tham gia Tháng ${month}, ${year}`;
  };

  const displayCefr = user?.cefrLevel || text('Chưa đánh giá', 'Not tested');
  const currentGoalObj =
    GOAL_OPTIONS.find((g) => g.value === (user?.learningGoal || 'Daily Life')) || GOAL_OPTIONS[0];
  const displayGoal = isEnMode ? currentGoalObj.labelEn : currentGoalObj.labelVi;

  // =========================================================================
  // CHẾ ĐỘ HIỂN THỊ CÔNG KHAI (PUBLIC PROFILE VIEW - MẶC ĐỊNH)
  // =========================================================================
  if (!isEditing) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn pb-12">
        {/* Thông tin cơ bản người dùng (Avatar tròn + Thông tin + Nút chỉnh sửa) */}
        <div className="pb-4 border-b border-gray-200/80 dark:border-gray-700/80 space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-4 min-w-0">
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user?.fullName || 'Avatar'}
                  className="w-20 h-20 rounded-full object-cover border-3 border-white dark:border-gray-700 shadow-sm shrink-0"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-primary-600 to-emerald-500 border-3 border-white dark:border-gray-700 flex items-center justify-center text-white text-2xl font-black shadow-sm shrink-0">
                  {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                </div>
              )}

              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight truncate">
                  {user?.fullName || text('Người học', 'Learner')}
                </h1>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5 flex items-center gap-1.5 truncate">
                  <Mail className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <span className="truncate">{user?.email}</span>
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <span>{formatJoinedDate(user?.createdAt)}</span>
                </p>
              </div>
            </div>

            {/* Nút bút chì mở chế độ chỉnh sửa */}
            <button
              type="button"
              onClick={enterEditMode}
              className="w-9 h-9 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-200 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-400 shadow-xs flex items-center justify-center transition cursor-pointer shrink-0"
              title={text('Chỉnh sửa hồ sơ & Cài đặt', 'Edit profile & Settings')}
              aria-label={text('Chỉnh sửa hồ sơ & Cài đặt', 'Edit profile & Settings')}
            >
              <Pencil className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5">
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
              <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-400">
                <Target className="w-4 h-4 shrink-0" />
                <span>{displayGoal}</span>
              </span>
            </div>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
              <Award className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>CEFR: {displayCefr}</span>
            </span>
          </div>
        </div>

        {/* Thống kê học tập */}
        <section className="space-y-4">
          <h2 className="text-base sm:text-lg font-extrabold text-gray-900 dark:text-white">
            {text('Thống kê', 'Statistics')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950/50 border border-orange-200/70 dark:border-orange-800/50 text-orange-500 flex items-center justify-center shrink-0">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <div className="text-lg font-black text-gray-900 dark:text-white leading-tight">
                  {loading ? '—' : stats.streakDays}
                </div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                  {text('Ngày streak', 'Day streak')}
                </p>
              </div>
            </div>

            <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200/70 dark:border-amber-800/50 text-amber-500 flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <div className="text-lg font-black text-gray-900 dark:text-white leading-tight">
                  {loading ? '—' : stats.xp}
                </div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                  {text('Tổng điểm XP', 'Total XP')}
                </p>
              </div>
            </div>

            <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-xs flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/70 dark:border-emerald-800/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <div className="text-lg font-black text-gray-900 dark:text-white leading-tight">
                  {loading ? '—' : stats.completedSessions}
                </div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                  {text('Hội thoại đã học', 'Completed chats')}
                </p>
              </div>
            </div>
          </div>

          <PronunciationLineChart
            pronunciationStats={pronunciationStats}
            loading={loading}
          />
        </section>
      </div>
    );
  }

  // =========================================================================
  // CHẾ ĐỘ CHỈNH SỬA HỒ SƠ & CÀI ĐẶT MẬT KHẨU (KHI CLICK NÚT CHỈNH SỬA)
  // =========================================================================
  return (
    <div className="max-w-4xl mx-auto space-y-5 animate-fadeIn pb-10">
      {/* Nút quay lại chế độ xem Public */}
      <div>
        <button
          type="button"
          onClick={exitEditMode}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition cursor-pointer"
          title={text('Quay lại hồ sơ', 'Back to profile')}
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{text('Quay lại hồ sơ', 'Back to profile')}</span>
        </button>
      </div>

      {/* 1. CHỈNH SỬA ẢNH ĐẠI DIỆN & THÔNG TIN CƠ BẢN */}
      <section className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-sm p-4 sm:p-5 space-y-4">
        {/* Ảnh đại diện căn giữa kèm nút bút chì tải ảnh lên */}
        <div className="flex flex-col items-center justify-center space-y-2.5">
          <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
            {text('Ảnh đại diện', 'Avatar')}
          </label>
          <div className="relative inline-block">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user?.fullName || 'Avatar'}
                className="w-20 h-20 rounded-full object-cover border-2 border-gray-200 dark:border-gray-700 shadow-sm"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-primary-600 to-emerald-500 flex items-center justify-center text-white text-2xl font-black shadow-sm">
                {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
              </div>
            )}

            <input
              ref={avatarInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleAvatarChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploadingAvatar}
              onClick={() => avatarInputRef.current?.click()}
              className="absolute -top-0.5 -right-0.5 w-7 h-7 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white border-2 border-white dark:border-gray-800 shadow-sm flex items-center justify-center transition cursor-pointer disabled:opacity-60"
              title={text('Đổi ảnh đại diện', 'Change avatar')}
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Form thông tin cơ bản */}
        <form onSubmit={handleSaveProfile} className="space-y-4 pt-3 border-t border-gray-100 dark:border-gray-700/80">
          {profileMsg.text && (
            <div
              className={`p-3.5 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
                profileMsg.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60'
                  : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/60'
              }`}
            >
              {profileMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{profileMsg.text}</span>
            </div>
          )}

          <div className="space-y-4">
            {/* Tên */}
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                {text('Tên', 'Full Name')}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  minLength={2}
                  maxLength={100}
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 focus:border-primary-500 text-gray-900 dark:text-white text-sm outline-none transition"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  value={user?.email || ''}
                  readOnly
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-100/80 dark:bg-gray-900/40 border border-gray-200/80 dark:border-gray-700/70 text-gray-500 dark:text-gray-400 text-sm cursor-not-allowed outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Mục tiêu */}
              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                  {text('Mục tiêu học tập', 'Learning Goal')}
                </label>
                <div className="relative">
                  <Target className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  <select
                    value={learningGoal}
                    onChange={(e) => setLearningGoal(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 focus:border-primary-500 text-gray-900 dark:text-white text-sm outline-none transition"
                  >
                    {GOAL_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {isEnMode ? opt.labelEn : opt.labelVi}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Độ khó luyện tập & Khảo sát mục tiêu */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    {text('Độ khó luyện tập (tham khảo)', 'Practice Difficulty (reference)')}
                  </label>
                  <Link
                    to="/onboarding"
                    className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-0.5"
                  >
                    <span>{text('Khảo sát mục tiêu học tập', 'Learning survey')}</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
                <div className="relative">
                  <Award className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  <select
                    value={cefrLevel}
                    onChange={(e) => setCefrLevel(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 focus:border-primary-500 text-gray-900 dark:text-white text-sm outline-none transition"
                  >
                    {!cefrLevel && (
                      <option value="">{text('Chưa đánh giá', 'Not assessed yet')}</option>
                    )}
                    {CEFR_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {isEnMode ? opt.labelEn : opt.labelVi}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={exitEditMode}
              className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 text-xs sm:text-sm font-bold transition cursor-pointer"
            >
              {text('Quay lại', 'Back')}
            </button>
            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-emerald-600 hover:from-primary-700 hover:to-emerald-700 text-white text-xs sm:text-sm font-bold shadow-sm transition cursor-pointer disabled:opacity-50"
            >
              {savingProfile ? text('Đang lưu...', 'Saving...') : text('Lưu thay đổi', 'Save Changes')}
            </button>
          </div>
        </form>
      </section>

      {/* 2. CÀI ĐẶT — MẬT KHẨU */}
      <section className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-sm p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-700/70 text-gray-700 dark:text-gray-200 flex items-center justify-center">
            <Lock className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-gray-900 dark:text-white">
              {text('Cài đặt bảo mật & Mật khẩu', 'Security & Password Settings')}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {text(
                'Yêu cầu xác minh mật khẩu hiện tại trước khi xem hoặc thay đổi mật khẩu.',
                'Current password verification is required before viewing or changing your password.'
              )}
            </p>
          </div>
        </div>

        {/* Thông báo kết quả thao tác mật khẩu */}
        {passwordStatus.text && (
          <div
            className={`p-3.5 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
              passwordStatus.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60'
                : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/60'
            }`}
          >
            {passwordStatus.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{passwordStatus.text}</span>
          </div>
        )}

        {/* Hàng hiển thị mật khẩu + 2 nút Xem & Đổi mật khẩu */}
        <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-900/50 border border-gray-200/80 dark:border-gray-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">
              {text('Mật khẩu', 'Password')}
            </span>
            <div className="font-mono text-sm font-bold text-gray-900 dark:text-white tracking-wider break-all">
              {revealedPassword ? revealedPassword : '••••••••••••'}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleToggleViewPassword}
              className="px-3.5 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-xs font-bold text-gray-700 dark:text-gray-200 transition flex items-center gap-1.5 cursor-pointer"
            >
              {revealedPassword ? (
                <>
                  <EyeOff className="w-3.5 h-3.5 text-gray-500" />
                  <span>{text('Ẩn mật khẩu', 'Hide password')}</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5 text-gray-500" />
                  <span>{text('Xem mật khẩu', 'View password')}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleStartChangePassword}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>{text('Đổi mật khẩu', 'Change password')}</span>
            </button>
          </div>
        </div>

        {/* Hộp xác minh khi nhấn Xem mật khẩu */}
        {showViewVerifyBox && !revealedPassword && (
          <form
            onSubmit={handleConfirmViewPassword}
            className="p-4 sm:p-5 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/60 space-y-3 animate-fadeIn"
          >
            <div className="text-xs font-bold text-amber-900 dark:text-amber-300">
              {text(
                'Nhập mật khẩu hiện tại để xác minh và xem mật khẩu:',
                'Enter your current password to verify and reveal it:'
              )}
            </div>

            {viewPasswordError && (
              <div className="text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{viewPasswordError}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="password"
                value={viewPasswordInput}
                onChange={(e) => setViewPasswordInput(e.target.value)}
                placeholder={text('Nhập mật khẩu hiện tại...', 'Enter current password...')}
                autoFocus
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:border-emerald-500"
              />
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="submit"
                  disabled={verifyingView}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer disabled:opacity-50"
                >
                  {verifyingView ? text('Đang kiểm tra...', 'Verifying...') : text('Xác nhận', 'Confirm')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowViewVerifyBox(false);
                    setViewPasswordInput('');
                    setViewPasswordError('');
                  }}
                  className="px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 transition cursor-pointer"
                >
                  {text('Hủy', 'Cancel')}
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Khu vực Đổi mật khẩu: Bước 1 (Xác minh mật khẩu hiện tại) */}
        {changeStep === 'verify' && (
          <form
            onSubmit={handleVerifyCurrentForChange}
            className="p-5 rounded-2xl bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 space-y-4 animate-fadeIn"
          >
            <div className="space-y-1">
              <h4 className="text-sm font-extrabold text-gray-900 dark:text-white">
                {text('Bước 1/2: Xác minh mật khẩu hiện tại', 'Step 1/2: Verify current password')}
              </h4>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {text(
                  'Vui lòng nhập đúng mật khẩu hiện tại để tiếp tục nhập mật khẩu mới.',
                  'Please verify your current password before entering a new one.'
                )}
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                {text('Mật khẩu hiện tại', 'Current Password')}
              </label>
              <input
                type="password"
                value={currentPasswordInput}
                onChange={(e) => setCurrentPasswordInput(e.target.value)}
                placeholder={text('Nhập mật khẩu hiện tại...', 'Enter current password...')}
                autoFocus
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleCancelChangePassword}
                className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 transition cursor-pointer"
              >
                {text('Hủy', 'Cancel')}
              </button>
              <button
                type="submit"
                disabled={verifyingChange}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer disabled:opacity-50"
              >
                {verifyingChange ? text('Đang kiểm tra...', 'Verifying...') : text('Tiếp tục', 'Continue')}
              </button>
            </div>
          </form>
        )}

        {/* Khu vực Đổi mật khẩu: Bước 2 (Chỉ hiển thị khi mật khẩu hiện tại đã đúng) */}
        {changeStep === 'new_password' && (
          <form
            onSubmit={handleSubmitNewPassword}
            className="p-5 rounded-2xl bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-800/60 space-y-4 animate-fadeIn"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h4 className="text-sm font-extrabold text-gray-900 dark:text-white">
                {text('Bước 2/2: Tạo mật khẩu mới', 'Step 2/2: Set new password')}
              </h4>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{text('Đã xác minh mật khẩu hiện tại', 'Current password verified')}</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                  {text('Mật khẩu mới', 'New Password')}
                </label>
                <div className="relative">
                  <input
                    type={showNewPwd ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder={text('Tối thiểu 6 ký tự', 'Minimum 6 characters')}
                    minLength={6}
                    maxLength={50}
                    autoFocus
                    required
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPwd((p) => !p)}
                    className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
                  >
                    {showNewPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                  {text('Nhập lại mật khẩu mới', 'Confirm New Password')}
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPwd ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={text('Nhập lại mật khẩu mới', 'Re-enter new password')}
                    minLength={6}
                    maxLength={50}
                    required
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPwd((p) => !p)}
                    className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
                  >
                    {showConfirmPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={handleCancelChangePassword}
                className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 transition cursor-pointer"
              >
                {text('Hủy', 'Cancel')}
              </button>
              <button
                type="submit"
                disabled={changingPassword}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition cursor-pointer disabled:opacity-50"
              >
                {changingPassword
                  ? text('Đang cập nhật...', 'Updating...')
                  : text('Cập nhật mật khẩu', 'Update Password')}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
