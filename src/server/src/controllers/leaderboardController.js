import User from '../models/User.js';
import XPTransaction from '../models/XPTransaction.js';
import { getUserRankByXp } from '../services/gamificationService.js';

// Danh sách học viên cộng đồng mô phỏng sinh động nếu cơ sở dữ liệu có ít người dùng
const MOCK_COMMUNITY_LEARNERS = [
  { _id: 'mock_u_1', fullName: 'Khánh Vy', xp: 1420, streakDays: 21, cefrLevel: 'C1' },
  { _id: 'mock_u_2', fullName: 'Alex Trần', xp: 1250, streakDays: 14, cefrLevel: 'B2' },
  { _id: 'mock_u_3', fullName: 'Mai Phương', xp: 880, streakDays: 9, cefrLevel: 'B1' },
  { _id: 'mock_u_4', fullName: 'Bảo Long', xp: 620, streakDays: 7, cefrLevel: 'A2' },
  { _id: 'mock_u_5', fullName: 'Thu Hà', xp: 530, streakDays: 5, cefrLevel: 'B1' },
  { _id: 'mock_u_6', fullName: 'Đức Huy', xp: 340, streakDays: 4, cefrLevel: 'A2' },
  { _id: 'mock_u_7', fullName: 'Minh Quân', xp: 210, streakDays: 3, cefrLevel: 'A1' },
  { _id: 'mock_u_8', fullName: 'Lan Anh', xp: 160, streakDays: 2, cefrLevel: 'A2' },
  { _id: 'mock_u_9', fullName: 'Tuấn Kiệt', xp: 95, streakDays: 1, cefrLevel: 'A1' }
];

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

    // 2. Lấy danh sách người dùng thực từ MongoDB
    const realUsers = await User.find(
      {},
      'fullName email xp streakDays cefrLevel createdAt'
    ).lean();

    // 3. Tính điểm XP tuần này cho từng người dùng từ XPTransaction
    const weeklyXpAgg = await XPTransaction.aggregate([
      { $match: { createdAt: { $gte: startOfMonday } } },
      { $group: { _id: '$userId', weeklyTotal: { $sum: '$amount' } } }
    ]);

    const weeklyMap = new Map();
    weeklyXpAgg.forEach((item) => {
      weeklyMap.set(item._id.toString(), Math.max(0, item.weeklyTotal));
    });

    // 4. Chuẩn hóa danh sách người dùng thực
    const formattedRealUsers = realUsers.map((u) => {
      const uId = u._id.toString();
      const realWeekly = weeklyMap.get(uId) ?? Math.min(u.xp || 0, 80);
      return {
        id: uId,
        fullName: u.fullName || 'Người học ẩn danh',
        email: u.email,
        xp: u.xp || 0,
        weeklyXp: realWeekly,
        streakDays: u.streakDays || 0,
        cefrLevel: u.cefrLevel || 'A2',
        isCurrentUser: uId === currentUserId,
        isMock: false
      };
    });

    // 5. Kết hợp với cộng đồng mô phỏng để bảng xếp hạng luôn sôi động
    const combined = [...formattedRealUsers];
    if (combined.length < 10) {
      MOCK_COMMUNITY_LEARNERS.forEach((mock) => {
        // Tỷ lệ điểm tuần ước tính cho mock
        const mockWeekly = Math.round(mock.xp * 0.22);
        combined.push({
          id: mock._id,
          fullName: mock.fullName,
          email: '',
          xp: mock.xp,
          weeklyXp: mockWeekly,
          streakDays: mock.streakDays,
          cefrLevel: mock.cefrLevel,
          isCurrentUser: false,
          isMock: true
        });
      });
    }

    // 6. Sắp xếp thứ hạng theo loại bảng xếp hạng
    if (type === 'weekly') {
      combined.sort((a, b) => b.weeklyXp - a.weeklyXp || b.xp - a.xp);
    } else {
      combined.sort((a, b) => b.xp - a.xp || b.streakDays - a.streakDays);
    }

    // 7. Gán số thứ hạng rank (1, 2, 3...) và tier title
    const rankedList = combined.map((item, index) => ({
      ...item,
      rank: index + 1,
      tier: getUserRankByXp(item.xp)
    }));

    // 8. Tách Top 3 và tìm thông tin thứ hạng của người dùng hiện tại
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
