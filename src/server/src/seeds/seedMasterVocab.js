import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { syncMasterVocabularies } from '../services/masterVocabSyncService.js';

export { syncMasterVocabularies };

async function runSeed() {
  try {
    console.log('[SeedMasterVocab] Đang kết nối MongoDB...');
    await connectDB();

    console.log('[SeedMasterVocab] Đang hợp nhất Oxford 3000, Oxford 5000, NGSL & 32 Scenarios...');
    const summary = await syncMasterVocabularies();
    console.log('[SeedMasterVocab] ✓ Hoàn tất đồng bộ MasterVocabulary:', summary);
  } catch (error) {
    console.error('[SeedMasterVocab] Lỗi:', error);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log('[SeedMasterVocab] Đã ngắt kết nối MongoDB.');
    }
  }
}

if (process.argv[1]?.endsWith('seedMasterVocab.js')) {
  runSeed();
}
