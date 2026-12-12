import dotenv from 'dotenv';
dotenv.config();

import path from 'path';
import { pathToFileURL } from 'url';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';

/**
 * Tạo hoặc nâng cấp tài khoản Admin mặc định (idempotent).
 * Đọc trực tiếp process.env tại thời điểm chạy để đảm bảo luôn nhận đúng biến môi trường sau dotenv.config().
 */
export const seedAdmin = async () => {
  const email = (process.env.ADMIN_EMAIL || 'admin@speakingai.local').toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || 'Admin@123456';
  const fullName = (process.env.ADMIN_FULL_NAME || 'Quản trị viên Hệ thống').trim();
  const resetPassword = process.env.ADMIN_RESET_PASSWORD === 'true';

  const existing = await User.findOne({ email });

  if (!existing) {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const created = await User.create({
      fullName,
      email,
      passwordHash,
      role: 'admin',
      isActive: true,
      hasCompletedPlacement: true,
      cefrLevel: 'C1',
      learningGoal: 'Daily Life',
      xp: 0,
      streakDays: 0,
      preferences: {
        theme: 'light',
        language: 'vi'
      }
    });

    return { action: 'created', email: created.email, id: created._id.toString() };
  }

  let updated = false;
  if (existing.role !== 'admin') {
    existing.role = 'admin';
    updated = true;
  }
  if (existing.isActive === false) {
    existing.isActive = true;
    existing.lockedAt = null;
    existing.lockReason = '';
    existing.lockedBy = null;
    updated = true;
  }
  if (resetPassword) {
    const salt = await bcrypt.genSalt(10);
    existing.passwordHash = await bcrypt.hash(password, salt);
    updated = true;
  }

  if (updated) {
    await existing.save();
    return { action: 'updated', email: existing.email, id: existing._id.toString() };
  }

  return { action: 'unchanged', email: existing.email, id: existing._id.toString() };
};

const runStandalone = async () => {
  try {
    await connectDB();
    const result = await seedAdmin();
    console.log(
      `[Seed:Admin] ${result.action.toUpperCase()} - Email: ${result.email} (ADMIN_EMAIL / ADMIN_PASSWORD env configurable)`
    );
  } catch (error) {
    console.error('[Seed:Admin] Lỗi khi tạo tài khoản Admin:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close().catch(() => {});
  }
};

const isDirectRun =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectRun) {
  runStandalone();
}
