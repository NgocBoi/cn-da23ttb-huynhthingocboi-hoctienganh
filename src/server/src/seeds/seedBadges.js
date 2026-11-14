import Badge from '../models/Badge.js';
import { BADGE_CATALOG } from '../services/gamificationService.js';

export const seedBadges = async () => {
  try {
    for (const badge of BADGE_CATALOG) {
      await Badge.findOneAndUpdate(
        { code: badge.code },
        { $set: badge },
        { upsert: true, new: true }
      );
    }
    console.log(`[Seed] Đã đồng bộ ${BADGE_CATALOG.length} huy hiệu chuẩn vào cơ sở dữ liệu.`);
  } catch (error) {
    console.warn('[Seed] Không thể khởi tạo danh mục huy hiệu:', error.message);
  }
};

export default seedBadges;
