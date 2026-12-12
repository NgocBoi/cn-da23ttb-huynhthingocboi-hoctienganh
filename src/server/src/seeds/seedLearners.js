import dotenv from 'dotenv';
dotenv.config();

import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { XPTransaction } from '../models/XPTransaction.js';

export const SEED_COMMUNITY_LEARNERS = [
  {
    fullName: 'Khánh Vy',
    email: 'khanhvy.demo@speakingai.local',
    xp: 1420,
    weeklyXp: 310,
    streakDays: 21,
    cefrLevel: 'C1',
    learningGoal: 'Work',
    selfAssessedLevel: 'advanced',
    favoriteTopics: ['office', 'technology', 'travel'],
    dailyGoalMinutes: 25
  },
  {
    fullName: 'Alex Trần',
    email: 'alextran.demo@speakingai.local',
    xp: 1250,
    weeklyXp: 275,
    streakDays: 14,
    cefrLevel: 'B2',
    learningGoal: 'Work',
    selfAssessedLevel: 'advanced',
    favoriteTopics: ['office', 'technology'],
    dailyGoalMinutes: 25
  },
  {
    fullName: 'Mai Phương',
    email: 'maiphuong.demo@speakingai.local',
    xp: 880,
    weeklyXp: 195,
    streakDays: 9,
    cefrLevel: 'B1',
    learningGoal: 'Travel',
    selfAssessedLevel: 'intermediate',
    favoriteTopics: ['travel', 'food', 'shopping'],
    dailyGoalMinutes: 15
  },
  {
    fullName: 'Bảo Long',
    email: 'baolong.demo@speakingai.local',
    xp: 620,
    weeklyXp: 140,
    streakDays: 7,
    cefrLevel: 'A2',
    learningGoal: 'Daily Life',
    selfAssessedLevel: 'elementary',
    favoriteTopics: ['food', 'hobbies'],
    dailyGoalMinutes: 15
  },
  {
    fullName: 'Thu Hà',
    email: 'thuha.demo@speakingai.local',
    xp: 530,
    weeklyXp: 120,
    streakDays: 5,
    cefrLevel: 'B1',
    learningGoal: 'Travel',
    selfAssessedLevel: 'intermediate',
    favoriteTopics: ['travel', 'health'],
    dailyGoalMinutes: 15
  },
  {
    fullName: 'Đức Huy',
    email: 'duchuy.demo@speakingai.local',
    xp: 340,
    weeklyXp: 85,
    streakDays: 4,
    cefrLevel: 'A2',
    learningGoal: 'Daily Life',
    selfAssessedLevel: 'elementary',
    favoriteTopics: ['hobbies', 'technology'],
    dailyGoalMinutes: 10
  },
  {
    fullName: 'Minh Quân',
    email: 'minhquan.demo@speakingai.local',
    xp: 210,
    weeklyXp: 60,
    streakDays: 3,
    cefrLevel: 'A1',
    learningGoal: 'Daily Life',
    selfAssessedLevel: 'starter',
    favoriteTopics: ['food', 'shopping'],
    dailyGoalMinutes: 10
  },
  {
    fullName: 'Lan Anh',
    email: 'lananh.demo@speakingai.local',
    xp: 160,
    weeklyXp: 45,
    streakDays: 2,
    cefrLevel: 'A2',
    learningGoal: 'Daily Life',
    selfAssessedLevel: 'elementary',
    favoriteTopics: ['hobbies', 'health'],
    dailyGoalMinutes: 10
  },
  {
    fullName: 'Tuấn Kiệt',
    email: 'tuankiet.demo@speakingai.local',
    xp: 95,
    weeklyXp: 30,
    streakDays: 1,
    cefrLevel: 'A1',
    learningGoal: 'Travel',
    selfAssessedLevel: 'starter',
    favoriteTopics: ['travel', 'food'],
    dailyGoalMinutes: 10
  }
];

/**
 * Seed 9 tài khoản học viên mẫu vào MongoDB (idempotent, không ghi đè user đã có)
 * Đồng thời tạo giao dịch XP tuần này để đồng bộ 100% giữa Bảng Xếp Hạng và Trang Admin.
 */
export const seedLearners = async () => {
  const defaultPassword = process.env.SEED_LEARNER_PASSWORD || 'Learner@123456';
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(defaultPassword, salt);
  const now = new Date();
  const currentDay = now.getDay();
  const diffToMonday = currentDay === 0 ? -6 : 1 - currentDay;
  const startOfMonday = new Date(now);
  startOfMonday.setDate(now.getDate() + diffToMonday);
  startOfMonday.setHours(0, 0, 0, 0);

  let created = 0;
  let existing = 0;

  for (let i = 0; i < SEED_COMMUNITY_LEARNERS.length; i += 1) {
    const item = SEED_COMMUNITY_LEARNERS[i];
    let userDoc = await User.findOne({ email: item.email });

    if (!userDoc) {
      // Rải ngày tạo trong 14 ngày gần nhất để biểu đồ & hồ sơ tự nhiên
      const createdAt = new Date(now.getTime() - (i + 2) * 24 * 60 * 60 * 1000);
      userDoc = await User.create({
        fullName: item.fullName,
        email: item.email,
        passwordHash,
        role: 'user',
        isActive: true,
        cefrLevel: item.cefrLevel,
        learningGoal: item.learningGoal,
        hasCompletedPlacement: true,
        xp: item.xp,
        streakDays: item.streakDays,
        lastActiveDate: now,
        onboardingProfile: {
          focusSkills: ['speaking_reflex', 'vocabulary'],
          favoriteTopics: item.favoriteTopics,
          selfAssessedLevel: item.selfAssessedLevel,
          startingDifficulty: item.cefrLevel,
          dailyGoalMinutes: item.dailyGoalMinutes,
          completedAt: createdAt
        },
        createdAt
      });
      created += 1;
    } else {
      existing += 1;
    }

    // Đảm bảo có XPTransaction trong tuần này cho tab "Tuần này" trên Bảng Xếp Hạng
    const hasWeeklyTx = await XPTransaction.exists({
      userId: userDoc._id,
      createdAt: { $gte: startOfMonday }
    });
    if (!hasWeeklyTx && item.weeklyXp > 0) {
      const weekKey = startOfMonday.toISOString().slice(0, 10);
      const eventKey = `seed_weekly_xp:${userDoc._id}:${weekKey}`;
      await XPTransaction.updateOne(
        { eventKey },
        {
          $setOnInsert: {
            userId: userDoc._id,
            eventKey,
            transactionType: 'session_completed',
            amount: item.weeklyXp,
            reason: 'Tích lũy điểm luyện tập trong tuần',
            createdAt: now
          }
        },
        { upsert: true }
      );
    }
  }

  return {
    total: SEED_COMMUNITY_LEARNERS.length,
    created,
    existing
  };
};

if (process.argv[1]?.endsWith('seedLearners.js')) {
  (async () => {
    try {
      await connectDB();
      const result = await seedLearners();
      console.log(
        `[SeedLearners] ✓ Đã đồng bộ ${result.total} học viên mẫu (tạo mới: ${result.created}, đã có: ${result.existing}).`
      );
    } catch (error) {
      console.error('[SeedLearners] Lỗi:', error.message);
      process.exitCode = 1;
    } finally {
      if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
      }
    }
  })();
}
