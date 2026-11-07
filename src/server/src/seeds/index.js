import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { PlacementQuestion } from '../models/PlacementQuestion.js';
import { questionsData } from './seedQuestions.js';
import { Scenario } from '../models/Scenario.js';
import { scenariosData } from './seedScenarios.js';

export async function runAllSeeds() {
  try {
    console.log('[Seed] Đang kết nối MongoDB...');
    await connectDB();

    console.log('[Seed] Đang nạp câu hỏi Placement Test...');
    await PlacementQuestion.deleteMany({});
    const insertedQuestions = await PlacementQuestion.insertMany(questionsData);
    console.log(`[Seed] ✓ Đã nạp thành công ${insertedQuestions.length} câu hỏi Placement Test.`);

    console.log('[Seed] Đang nạp tình huống giao tiếp (Scenarios)...');
    await Scenario.deleteMany({ isCustom: false });
    const insertedScenarios = await Scenario.insertMany(scenariosData);
    console.log(`[Seed] ✓ Đã nạp thành công ${insertedScenarios.length} tình huống giao tiếp.`);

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

