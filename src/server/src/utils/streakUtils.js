const VIETNAM_TZ = 'Asia/Ho_Chi_Minh';
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Chuyển đổi Date sang chuỗi YYYY-MM-DD theo múi giờ Việt Nam (Asia/Ho_Chi_Minh).
 */
export const toVietnamDateString = (dateInput = new Date()) => {
  if (!dateInput) return null;
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString('en-CA', {
    timeZone: VIETNAM_TZ
  });
};

/**
 * Lấy chuỗi YYYY-MM-DD của ngày hôm qua theo múi giờ Việt Nam (UTC+7 cố định, không DST).
 */
export const getYesterdayVietnamDateString = (now = new Date()) => {
  const base = new Date(now);
  if (Number.isNaN(base.getTime())) return null;
  return toVietnamDateString(new Date(base.getTime() - DAY_MS));
};

/**
 * Tính số ngày streak hiệu lực của người dùng:
 * - Nếu chưa có hoạt động hoặc đã bỏ lỡ >= 1 ngày (khác hôm nay và hôm qua theo giờ VN) -> trả về 0.
 * - Ngược lại trả về streakDays đang lưu.
 */
export const getEffectiveStreakDays = (user, now = new Date()) => {
  const stored = Number(user?.streakDays || 0);
  if (stored <= 0 || !user?.lastActiveDate) {
    return 0;
  }

  const lastActiveStr = toVietnamDateString(user.lastActiveDate);
  if (!lastActiveStr) {
    return 0;
  }

  const todayStr = toVietnamDateString(now);
  const yesterdayStr = getYesterdayVietnamDateString(now);

  return lastActiveStr === todayStr || lastActiveStr === yesterdayStr ? stored : 0;
};
