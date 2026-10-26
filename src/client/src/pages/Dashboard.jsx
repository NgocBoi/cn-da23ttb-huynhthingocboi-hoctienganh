import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { FiArrowRight } from 'react-icons/fi';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer,
} from 'recharts';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/users/stats')
      .then((r) => setStats(r.data.stats))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  const streak = user?.streak || 0;
  const xp = user?.xp || 0;
  const xpToNextLevel = 500;
  const currentLevel = Math.floor(xp / xpToNextLevel) + 1;
  const xpCurrentLevel = xp % xpToNextLevel;
  const xpProgress = Math.min(100, Math.round((xpCurrentLevel / xpToNextLevel) * 100));

  // Radar chart data: Fluency, Grammar, Vocabulary, Pronunciation
  const avg = stats?.avgScore || 75;
  const radarData = [
    { skill: 'Fluency', score: Math.min(100, Math.round(avg * 0.96)) },
    { skill: 'Grammar', score: Math.min(100, Math.round(avg * 0.92)) },
    { skill: 'Vocab', score: Math.min(100, Math.round(avg * 1.02)) },
    { skill: 'Pronun', score: Math.min(100, Math.round(avg * 0.98)) },
  ];

  // 7-day streak indicator (Monday to Sunday)
  const currentDayIndex = (new Date().getDay() + 6) % 7; // 0 = Mon, 6 = Sun
  const weekDays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

  return (
    <div style={{ paddingBottom: 40 }}>
      <main className="container" style={{ padding: '16px 20px 32px', maxWidth: 1060 }}>

        {/* ════════════════════════════════════════════════════════════
            BENTO GRID: 3 THẺ CHỈ SỐ CỐT LÕI (STREAK, XP, THỜI LƯỢNG)
        ════════════════════════════════════════════════════════════ */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1.25fr 1fr 1fr',
          gap: 14,
          marginBottom: 18,
        }} className="bento-stats-grid">

          {/* 1. 🔥 THẺ STREAK */}
          <div style={{
            position: 'relative',
            borderRadius: 16,
            border: '1.5px solid #FF5722',
            background: 'linear-gradient(135deg, rgba(255, 87, 34, 0.12) 0%, var(--bg-card) 100%)',
            padding: '14px 16px',
            boxShadow: 'var(--shadow-md), 0 0 18px rgba(255, 87, 34, 0.12)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ fontSize: '0.68rem', fontWeight: 900, color: '#FF7A00', letterSpacing: '0.08em' }}>
                  NGỌN LỬA CHIẾN BINH
                </span>
                <span style={{ fontSize: '1.15rem' }}>🔥</span>
              </div>
              <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#FF7A00', fontFamily: 'var(--font-heading)', lineHeight: 1.1 }}>
                {streak} <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 700 }}>Ngày</span>
              </div>
              <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>
                {streak >= 7 ? '🌟 Chuỗi Siêu Cấp!' : streak > 0 ? 'Duy trì đều đặn' : 'Chưa kích hoạt'}
              </p>
            </div>

            {/* 7 Viên ngọc mini T2 -> CN */}
            <div style={{ marginTop: 10 }}>
              <div style={{ display: 'flex', gap: 4 }}>
                {weekDays.map((day, idx) => {
                  const isDone = idx < Math.min(streak, 7);
                  const isTodayPending = idx === currentDayIndex && !isDone;
                  return (
                    <div key={day} style={{ flex: 1, textAlign: 'center' }}>
                      <div
                        style={{
                          height: 20,
                          borderRadius: 5,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.65rem',
                          background: isDone
                            ? 'linear-gradient(135deg, #FF7A00, #FF5722)'
                            : isTodayPending
                            ? 'rgba(255, 122, 0, 0.25)'
                            : 'var(--bg-subtle)',
                          border: isDone
                            ? '1px solid #FF9800'
                            : isTodayPending
                            ? '1px dashed #FF7A00'
                            : '1px solid var(--border)',
                          boxShadow: isDone ? '0 0 8px rgba(255, 87, 34, 0.5)' : 'none',
                        }}
                      >
                        {isDone ? '🔥' : isTodayPending ? (
                          <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity }}>
                            ⏳
                          </motion.span>
                        ) : '💎'}
                      </div>
                      <span style={{ fontSize: '0.58rem', color: 'var(--text-muted)', fontWeight: 700, marginTop: 2, display: 'block' }}>
                        {day}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 2. ⚡ THẺ XP (MANA STAT) */}
          <div style={{
            borderRadius: 16,
            border: '1.5px solid rgba(187, 220, 18, 0.35)',
            background: 'linear-gradient(135deg, rgba(187, 220, 18, 0.08) 0%, var(--bg-card) 100%)',
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: 'var(--shadow-md)',
          }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--primary)', letterSpacing: '0.06em' }}>
                  MANA XP
                </span>
                <span style={{ fontSize: '1.15rem' }}>⚡</span>
              </div>
              <div style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--primary)', fontFamily: 'var(--font-heading)' }}>
                {xp}
              </div>
              <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>Tổng điểm tích lũy</p>
            </div>
            {/* Mana bar */}
            <div style={{ marginTop: 10 }}>
              <div style={{ height: 6, borderRadius: 3, background: 'var(--bg-subtle)', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${xpProgress}%`, background: 'var(--primary)', boxShadow: '0 0 8px var(--primary)' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-primary)', fontWeight: 700 }}>Cấp {currentLevel}</span>
                <span style={{ fontSize: '0.66rem', color: 'var(--text-muted)' }}>{xpCurrentLevel}/{xpToNextLevel} XP</span>
              </div>
            </div>
          </div>

          {/* 3. ⏱️ THẺ THỜI LƯỢNG */}
          <div style={{
            borderRadius: 16,
            border: '1.5px solid rgba(56, 189, 248, 0.35)',
            background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.08) 0%, var(--bg-card) 100%)',
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: 'var(--shadow-md)',
          }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#0284C7', letterSpacing: '0.06em' }}>
                  THỜI LƯỢNG
                </span>
                <span style={{ fontSize: '1.15rem' }}>⏱️</span>
              </div>
              <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#0284C7', fontFamily: 'var(--font-heading)' }}>
                {stats?.totalMinutes || user?.totalMinutes || 0}
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}> ph</span>
              </div>
              <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>Luyện nói thực tế</p>
            </div>
            <div style={{
              fontSize: '0.7rem',
              color: '#0284C7',
              background: 'rgba(56, 189, 248, 0.12)',
              padding: '4px 8px',
              borderRadius: 6,
              textAlign: 'center',
              fontWeight: 700,
            }}>
              🎯 Mục tiêu: 10 phút / ngày
            </div>
          </div>

        </div>

        {/* ════════════════════════════════════════════════════════════
            MAIN CONTENT: DAILY QUEST & BẢNG CHỈ SỐ NĂNG LỰC
        ════════════════════════════════════════════════════════════ */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1.2fr 1fr',
          gap: 16,
          alignItems: 'stretch',
        }} className="main-dashboard-grid">

          {/* 4. 📜 DAILY QUEST (NHIỆM VỤ HÀNG NGÀY) */}
          <div style={{
            borderRadius: 18,
            border: '1.5px solid rgba(255, 122, 0, 0.35)',
            background: 'linear-gradient(135deg, rgba(255, 122, 0, 0.08) 0%, var(--bg-card) 100%)',
            padding: '16px 20px',
            position: 'relative',
            boxShadow: 'var(--shadow-md)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}>
            <div>
              {/* Daily Quest Header badge */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{
                    fontSize: '0.68rem', fontWeight: 900, letterSpacing: '0.08em',
                    padding: '3px 8px', borderRadius: 6, background: '#FF7A00', color: '#fff',
                  }}>
                    📜 DAILY QUEST
                  </span>
                  <span style={{ fontSize: '0.76rem', color: '#D97706', fontWeight: 700 }}>
                    Nhiệm vụ hôm nay
                  </span>
                </div>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  ⏳ Hết hạn: 05:42:10
                </span>
              </div>

              {/* Quest Details with NPC */}
              <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', marginBottom: 14 }}>
                {/* NPC Anime Avatar */}
                <div style={{
                  width: 48, height: 48, borderRadius: 14,
                  background: 'linear-gradient(135deg, rgba(255, 122, 0, 0.2), rgba(187, 220, 18, 0.15))',
                  border: '1.5px solid rgba(255, 122, 0, 0.4)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.5rem', flexShrink: 0,
                  boxShadow: '0 3px 12px rgba(255, 122, 0, 0.2)',
                }}>
                  ☕
                </div>

                <div>
                  <h3 style={{ fontSize: '1.02rem', fontWeight: 800, marginBottom: 4, color: 'var(--text-primary)' }}>
                    Gọi món tại Shibuya Cafe cùng Barista Aki
                  </h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 8, lineHeight: 1.45 }}>
                    Thực hành gọi đồ uống, chọn size và yêu cầu thêm đường sữa bằng tiếng Anh tự nhiên.
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.72rem', flexWrap: 'wrap' }}>
                    <span style={{ color: '#D97706', fontWeight: 700 }}>Phần thưởng:</span>
                    <span style={{ padding: '2px 8px', borderRadius: 5, background: 'rgba(251, 191, 36, 0.18)', color: '#B45309', fontWeight: 800 }}>
                      +50 XP ✨
                    </span>
                    <span style={{ padding: '2px 8px', borderRadius: 5, background: 'rgba(2, 132, 199, 0.15)', color: '#0284C7', fontWeight: 800 }}>
                      ☕ Huy hiệu Barista
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action CTA */}
            <div style={{ paddingTop: 10, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end' }}>
              <Link
                to="/scenarios"
                style={{
                  padding: '9px 20px',
                  borderRadius: 12,
                  background: 'linear-gradient(135deg, #FF6B4A, #FF7A00)',
                  color: '#fff',
                  fontWeight: 800,
                  fontSize: '0.84rem',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  boxShadow: '0 3px 0 #cc4400, 0 8px 16px rgba(255, 107, 74, 0.35)',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.12s ease',
                }}
                onMouseDown={(e) => {
                  e.currentTarget.style.transform = 'translateY(2px)';
                  e.currentTarget.style.boxShadow = '0 1px 0 #cc4400';
                }}
                onMouseUp={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 3px 0 #cc4400, 0 8px 16px rgba(255, 107, 74, 0.35)';
                }}
              >
                Luyện bài này <FiArrowRight size={14} />
              </Link>
            </div>
          </div>

          {/* 5. 🎯 BẢNG CHỈ SỐ NĂNG LỰC (SKILL RADAR CHART) */}
          <div style={{
            borderRadius: 18,
            border: '1.5px solid rgba(2, 132, 199, 0.3)',
            background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.05) 0%, var(--bg-card) 100%)',
            padding: '16px 18px',
            boxShadow: 'var(--shadow-md)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <h3 style={{ fontSize: '0.9rem', fontWeight: 900, color: '#0284C7', letterSpacing: '0.06em' }}>
                  🎯 BẢNG CHỈ SỐ NĂNG LỰC
                </h3>
                <span style={{ fontSize: '0.66rem', padding: '2px 7px', borderRadius: 6, background: 'rgba(2, 132, 199, 0.12)', color: '#0284C7', fontWeight: 800 }}>
                  RPG STATS
                </span>
              </div>
              <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 6 }}>
                Sức mạnh phản xạ 4 tiêu chuẩn
              </p>

              {/* Lưới mạng nhện */}
              <div style={{ width: '100%', height: 165 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="65%" data={radarData}>
                    <PolarGrid stroke="var(--border)" />
                    <PolarAngleAxis dataKey="skill" tick={{ fill: '#0284C7', fontSize: 10, fontWeight: 700 }} />
                    <Radar
                      name="Năng lực"
                      dataKey="score"
                      stroke="#0284C7"
                      strokeWidth={2}
                      fill="#0284C7"
                      fillOpacity={0.25}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 4 Chỉ số dạng thẻ bài */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 6 }}>
              {radarData.map((r) => (
                <div key={r.skill} style={{
                  padding: '6px 10px',
                  background: 'var(--bg-subtle)',
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}>
                  <span style={{ color: 'var(--text-primary)', fontSize: '0.72rem', fontWeight: 700 }}>{r.skill}</span>
                  <span style={{ fontWeight: 900, color: '#0284C7', fontSize: '0.82rem' }}>{r.score}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </main>

      {/* Responsive adjustments */}
      <style>{`
        @media (max-width: 960px) {
          .bento-stats-grid {
            grid-template-columns: 1fr !important;
          }
          .main-dashboard-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}

