import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = process.env.PORT || 5000;

// Connect to MongoDB & ensure scenarios and badges are synced
connectDB().then(async () => {
  try {
    const { Scenario } = await import('./models/Scenario.js');
    const { syncBuiltInScenarios } = await import('./seeds/seedScenarios.js');
    const { seedBadges } = await import('./seeds/seedBadges.js');
    const { seedAdmin } = await import('./seeds/seedAdmin.js');
    const { getOrCreateSurveyConfig } = await import('./services/onboardingSurveyService.js');

    const prevCount = await Scenario.countDocuments({ isCustom: false });
    const result = await syncBuiltInScenarios();
    if (prevCount === 0) {
      await seedBadges();
    }
    await getOrCreateSurveyConfig();
    const adminResult = await seedAdmin();
    if (adminResult.action !== 'unchanged') {
      console.log(
        `[Auto-Seed] ✓ Admin account ${adminResult.action}: ${adminResult.email}`
      );
    }
    if (result.created > 0 || prevCount === 0) {
      console.log(
        `[Auto-Seed] ✓ Synced ${result.total} built-in scenarios (added: ${result.created}, updated: ${result.updated}).`
      );
    }
  } catch (seedErr) {
    console.warn('[Auto-Seed] Check warning:', seedErr.message);
  }
});

app.listen(PORT, () => {
  console.log(`[LinE Server] running on http://localhost:${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
});

