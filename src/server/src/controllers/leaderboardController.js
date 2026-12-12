import User from '../models/User.js';
import XPTransaction from '../models/XPTransaction.js';
import { getUserRankByXp } from '../services/gamificationService.js';
import { getEffectiveStreakDays } from '../utils/streakUtils.js';

export const getLeaderboard = async (req, res, next) => {
  try {
    const currentUserId = req.user._id.toString();
    const { type = 'all_time' } = req.query; // 'all_time' | 'weekly'

    // 1. Tính toán mốc thời gian tuần này (Thứ 2 00:00:00)
    const now = new Date();
    const currentDay = now.getDay();
    const diffToMonday = currentDay === 0 ? -6 : 1 - currentDay;
    const startOfMonday = new Date(now);
    startOfMonday.setDate(now.getDate() + diffToMonday);
    startOfMonday.setHours(0, 0, 0, 0);

    // 2. Lấy 100% danh sách học viên thực từ MongoDB (loại trừ Admin và tài khoản bị khóa)
    const realUsers = await User.find(
      { role: { $ne: 'admin' }, isActive: { $ne: false } },
      'fullName email xp streakDays lastActiveDate cefrLevel avatarUrl createdAt'
    ).lean();

    // 3. Tính điểm XP tuần này cho từng học viên từ XPTransaction
    const weeklyXpAgg = await XPTransaction.aggregate([
      { $match: { createdAt: { $gte: startOfMonday } } },
      { $group: { _id: '$userId', weeklyTotal: { $sum: '$amount' } } }
    ]);

    const weeklyMap = new Map();
    weeklyXpAgg.forEach((item) => {
      weeklyMap.set(item._id.toString(), Math.max(0, item.weeklyTotal));
    });

    // 4. Chuẩn hóa danh sách học viên đồng bộ trực tiếp với DB
    const learners = realUsers.map((u) => {
      const uId = u._id.toString();
      const realWeekly = weeklyMap.get(uId) ?? 0;
      return {
        id: uId,
        fullName: u.fullName || 'Người học ẩn danh',
        email: u.email,
        avatarUrl: u.avatarUrl || '',
        xp: u.xp || 0,
        weeklyXp: realWeekly,
        streakDays: getEffectiveStreakDays(u),
        cefrLevel: u.cefrLevel || 'A2',
        isCurrentUser: uId === currentUserId,
        isMock: false
      };
    });

    // 5. Sắp xếp thứ hạng theo loại bảng xếp hạng
    if (type === 'weekly') {
      learners.sort((a, b) => b.weeklyXp - a.weeklyXp || b.xp - a.xp);
    } else {
      learners.sort((a, b) => b.xp - a.xp || b.streakDays - a.streakDays);
    }

    // 6. Gán số thứ hạng rank (1, 2, 3...) và tier title
    const rankedList = learners.map((item, index) => ({
      ...item,
      rank: index + 1,
      tier: getUserRankByXp(item.xp)
    }));

    // 7. Tách Top 3 và tìm thông tin thứ hạng của người dùng hiện tại
    const topThree = rankedList.slice(0, 3);
    const currentUserItem =
      rankedList.find((item) => item.isCurrentUser) ||
      rankedList[0] ||
      null;

    res.status(200).json({
      success: true,
      data: {
        type,
        currentUser: currentUserItem,
        topThree,
        rankings: rankedList.slice(0, 50),
        totalLearners: rankedList.length
      }
    });
  } catch (error) {
    next(error);
  }
};
