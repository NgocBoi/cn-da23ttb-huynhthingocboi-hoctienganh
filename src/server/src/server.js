import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = process.env.PORT || 5000;

// Connect to MongoDB & ensure scenarios and badges are seeded
connectDB().then(async () => {
  try {
    const { Scenario } = await import('./models/Scenario.js');
    const { scenariosData } = await import('./seeds/seedScenarios.js');
    const { seedBadges } = await import('./seeds/seedBadges.js');

    const count = await Scenario.countDocuments();
    if (count === 0) {
      console.log('[Auto-Seed] Database is empty. Seeding initial scenarios and badges...');
      await Scenario.insertMany(scenariosData);
      await seedBadges();
      console.log(`[Auto-Seed] ✓ Seeded ${scenariosData.length} scenarios and badges successfully.`);
    }
  } catch (seedErr) {
    console.warn('[Auto-Seed] Check warning:', seedErr.message);
  }
});

app.listen(PORT, () => {
  console.log(`[SpeakingAI Server] running on http://localhost:${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
});

