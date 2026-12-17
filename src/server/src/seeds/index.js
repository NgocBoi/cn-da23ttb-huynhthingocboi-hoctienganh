import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { PlacementQuestion } from '../models/PlacementQuestion.js';
import { questionsData } from './seedQuestions.js';
import { syncBuiltInScenarios } from './seedScenarios.js';
import { seedAdmin } from './seedAdmin.js';
import { seedLearners } from './seedLearners.js';
import { syncMasterVocabularies } from '../services/masterVocabSyncService.js';
import { getOrCreateSurveyConfig } from '../services/onboardingSurveyService.js';

export async function runAllSeeds() {
  try {
    console.log('[Seed] Đang kết nối MongoDB...');
    await connectDB();

    console.log('[Seed] Đang kiểm tra câu hỏi Placement Test...');
    const existingQCount = await PlacementQuestion.countDocuments({});
    if (existingQCount === 0) {
      const insertedQuestions = await PlacementQuestion.insertMany(questionsData);
      console.log(`[Seed] ✓ Đã nạp thành công ${insertedQuestions.length} câu hỏi Placement Test.`);
    } else {
      console.log(`[Seed] ✓ Giữ nguyên ${existingQCount} câu hỏi Placement Test hiện có.`);
    }

    console.log('[Seed] Đang khởi tạo cấu hình Khảo sát Onboarding...');
    const surveyCfg = await getOrCreateSurveyConfig();
    console.log(`[Seed] ✓ Onboarding Survey v${surveyCfg.version} (${surveyCfg.questions.length} câu hỏi).`);

    console.log('[Seed] Đang đồng bộ tình huống giao tiếp (Scenarios)...');
    const scenarioSync = await syncBuiltInScenarios();
    console.log('[Seed] Đang khởi tạo tài khoản Quản trị viên (Admin)...');
    const adminResult = await seedAdmin();
    console.log(`[Seed] ✓ Admin: ${adminResult.email} (${adminResult.action})`);
    console.log('[Seed] Đang đồng bộ tài khoản học viên mẫu cho Bảng xếp hạng...');
    const learnerResult = await seedLearners();
    console.log(
      `[Seed] ✓ Học viên mẫu: ${learnerResult.total} (tạo mới: ${learnerResult.created}, đã có: ${learnerResult.existing}).`
    );
    console.log(
      `[Seed] ✓ Đã đồng bộ ${scenarioSync.total} tình huống giao tiếp (thêm mới: ${scenarioSync.created}, cập nhật: ${scenarioSync.updated}).`
    );

    console.log('[Seed] Đang hợp nhất MasterVocabulary (Oxford 3000 + Oxford 5000 + NGSL + 32 Scenarios)...');
    const masterVocabSync = await syncMasterVocabularies();
    console.log(
      `[Seed] ✓ MasterVocabulary: ${masterVocabSync.totalUnique} từ duy nhất (đầy đủ: ${masterVocabSync.completeCount}, cần nghĩa Vi: ${masterVocabSync.needsViCount}).`
    );

    console.log('[Seed] Hoàn tất nạp toàn bộ dữ liệu mẫu ban đầu!');
  } catch (error) {
    console.error('[Seed] Xảy ra lỗi khi seed dữ liệu:', error.message);
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log('[Seed] Đã ngắt kết nối MongoDB.');
    }
  }
}

if (process.argv[1]?.endsWith('index.js')) {
  runAllSeeds();
}

