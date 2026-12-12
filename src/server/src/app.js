import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { errorHandler } from './middlewares/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import placementRoutes from './routes/placementRoutes.js';
import scenarioRoutes from './routes/scenarioRoutes.js';
import sessionRoutes from './routes/sessionRoutes.js';
import vocabularyRoutes from './routes/vocabularyRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import leaderboardRoutes from './routes/leaderboardRoutes.js';
import pronunciationRoutes from './routes/pronunciationRoutes.js';
import gameRoutes from './routes/gameRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import onboardingRoutes from './routes/onboardingRoutes.js';

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Phục vụ file tĩnh (audio ghi âm của người học...)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Middlewares
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    service: 'HNB Backend API'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/placement', placementRoutes);
app.use('/api/scenarios', scenarioRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/vocabularies', vocabularyRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/pronunciation', pronunciationRoutes);
app.use('/api/games', gameRoutes);
app.use('/api/onboarding', onboardingRoutes);
app.use('/api/admin', adminRoutes);

// API 404 JSON Handler
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Không tìm thấy endpoint API. Vui lòng khởi động lại máy chủ backend.'
  });
});

// Global Error Handler
app.use(errorHandler);

export default app;

