import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Scenario } from '../models/Scenario.js';
import { dailyBasicsScenarios } from './scenarios/dailyBasicsScenarios.js';
import { socialEverydayScenarios } from './scenarios/socialEverydayScenarios.js';
import { travelTransportScenarios } from './scenarios/travelTransportScenarios.js';
import { workAndAdvancedScenarios } from './scenarios/workAndAdvancedScenarios.js';

export const scenariosData = [
  ...dailyBasicsScenarios,
  ...socialEverydayScenarios,
  ...travelTransportScenarios,
  ...workAndAdvancedScenarios
];

/**
 * Đồng bộ an toàn toàn bộ tình huống mẫu bằng upsert theo slug (không xóa _id cũ),
 * giữ nguyên tham chiếu của các ConversationSession đang tồn tại.
 */
export async function syncBuiltInScenarios() {
  let created = 0;
  let updated = 0;

  for (const sc of scenariosData) {
    const existing = await Scenario.findOne({ slug: sc.slug, isCustom: false })
      .select('_id managedByAdmin status version isActive')
      .lean();

    if (existing?.managedByAdmin) {
      // Bảo toàn toàn bộ nội dung, trạng thái và phiên bản do Admin đã biên tập
      continue;
    }

    if (!existing) {
      await Scenario.create({
        ...sc,
        isCustom: false,
        isActive: sc.isActive ?? true,
        status: sc.status || 'published',
        version: 1,
        publishedAt: new Date(),
        managedByAdmin: false
      });
      created += 1;
    } else {
      await Scenario.findOneAndUpdate(
        { _id: existing._id },
        {
          $set: {
            ...sc,
            isCustom: false,
            isActive: existing.isActive ?? (sc.isActive ?? true),
            status: existing.status || 'published',
            version: existing.version || 1
          }
        },
        { new: true, runValidators: true }
      );
      updated += 1;
    }
  }

  return {
    total: scenariosData.length,
    created,
    updated
  };
}

export async function seedScenarios() {
  try {
    await connectDB();
    const result = await syncBuiltInScenarios();
    console.log(
      `[Seed] Đã đồng bộ ${result.total} tình huống mẫu vào MongoDB (thêm mới: ${result.created}, cập nhật: ${result.updated}).`
    );
    return result;
  } catch (err) {
    console.error('[Seed] Lỗi đồng bộ dữ liệu tình huống:', err.message);
    throw err;
  } finally {
    if (mongoose.connection.readyState !== 0 && process.argv[1]?.endsWith('seedScenarios.js')) {
      await mongoose.disconnect();
    }
  }
}

// Chạy trực tiếp qua lệnh: node src/seeds/seedScenarios.js
if (process.argv[1]?.endsWith('seedScenarios.js')) {
  seedScenarios();
}
