import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { FiAward, FiZap, FiActivity, FiClock, FiStar, FiTrendingUp } from 'react-icons/fi';

const LEADERBOARD_USERS = [
  { rank: 1, name: 'Minh Hoàng', avatar: '🦁', xp: 2450, streak: 14, minutes: 125, sessions: 18, rankTag: 'Rank S+', title: 'Bậc Thầy Giao Tiếp' },
  { rank: 2, name: 'Linh Chi', avatar: '🦊', xp: 2180, streak: 12, minutes: 110, sessions: 15, rankTag: 'Rank S', title: 'Hiệp Sĩ Lưu Loát' },
  { rank: 3, name: 'Quốc Bảo', avatar: '🐼', xp: 1940, streak: 9, minutes: 95, sessions: 14, rankTag: 'Rank A+', title: 'Thợ Săn Từ Vựng' },
  { rank: 4, name: 'Thanh Thảo', avatar: '🐱', xp: 1620, streak: 7, minutes: 80, sessions: 11, rankTag: 'Rank A', title: 'Chiến Binh Phản Xạ' },
  { rank: 5, name: 'Bạn (Player)', avatar: '🚀', xp: 1250, streak: 5, minutes: 65, sessions: 9, rankTag: 'Rank A', isCurrent: true, title: 'Nhà Thám Hiểm' },
  { rank: 6, name: 'Tuấn Anh', avatar: '🐺', xp: 1120, streak: 6, minutes: 55, sessions: 8, rankTag: 'Rank B+', title: 'Tân Binh Xuất Trận' },
  { rank: 7, name: 'Mai Hương', avatar: '🌸', xp: 980, streak: 4, minutes: 50, sessions: 7, rankTag: 'Rank B', title: 'Học Viên Tích Cực' },
  { rank: 8, name: 'Đức Huy', avatar: '🦅', xp: 840, streak: 3, minutes: 42, sessions: 6, rankTag: 'Rank B', title: 'Người Luyện Tập' },
  { rank: 9, name: 'Phương Anh', avatar: '🐰', xp: 720, streak: 3, minutes: 35, sessions: 5, rankTag: 'Rank B', title: 'Tập Luyện Đều Đặn' },
  { rank: 10, name: 'Hải Đăng', avatar: '🐯', xp: 610, streak: 2, minutes: 30, sessions: 4, rankTag: 'Rank B', title: 'Khởi Đầu Mới' },
];

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [period, setPeriod] = useState('week'); // week, month, all
  const [sortBy, setSortBy] = useState('xp'); // xp, minutes, streak

  // Calculate current user's display name
  const list = LEADERBOARD_USERS.map((u) => {
    if (u.isCurrent && user?.name) {
      return {
        ...u,
        name: `${user.name} (Bạn)`,
        xp: Math.max(u.xp, user?.xp || 1250),
        streak: Math.max(u.streak, user?.streak || 5),
      };
    }
    return u;
  });

  // Sort list according to chosen criteria
  const sorted = [...list].sort((a, b) => b[sortBy] - a[sortBy]).map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));

  const top1 = sorted[0];
  const top2 = sorted[1];
  const top3 = sorted[2];
  const rest = sorted.slice(3);
  const currentUserItem = sorted.find((u) => u.isCurrent) || sorted[4];

  return (
    <div style={{ paddingBottom: 60 }}>
      <main className="container" style={{ padding: '24px 24px 40px', maxWidth: 1000 }}>

        {/* ════════════════════════════════════════════════════════════
            HEADER SECTION
        ════════════════════════════════════════════════════════════ */}
        <div style={{ textAlign: 'center', marginBottom: 30 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '4px 14px', borderRadius: 20, background: 'rgba(251, 191, 36, 0.15)', border: '1px solid rgba(251, 191, 36, 0.3)', color: '#FBBF24', fontSize: '0.8rem', fontWeight: 800, marginBottom: 10 }}>
            <FiAward /> ĐẤU TRƯỜNG CHIẾN BINH NÓI TIẾNG ANH
          </div>
          <h1 style={{
            fontSize: 'clamp(1.8rem, 3.5vw, 2.4rem)',
            fontWeight: 900,
            fontFamily: 'var(--font-heading)',
            marginBottom: 6,
          }}>
            Bảng Xếp Hạng Học Viên
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: 520, margin: '0 auto' }}>
            Vinh danh những chiến binh chăm chỉ rèn luyện phản xạ giao tiếp và tích lũy điểm kinh nghiệm mỗi ngày.
          </p>

          {/* Period tabs (Tuần / Tháng / Tất cả) */}
          <div style={{ display: 'inline-flex', gap: 6, padding: 4, borderRadius: 14, background: 'var(--bg-surface)', border: '1px solid var(--border)', marginTop: 20 }}>
            {[
              { id: 'week', label: '📅 Tuần này' },
              { id: 'month', label: '🌕 Tháng này' },
              { id: 'all', label: '🏆 Toàn thời gian' },
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => setPeriod(p.id)}
                style={{
                  padding: '7px 16px',
                  borderRadius: 10,
                  background: period === p.id ? 'linear-gradient(135deg, #58CC02, #3b8800)' : 'transparent',
                  color: period === p.id ? '#ffffff' : 'var(--text-secondary)',
                  border: 'none',
                  fontWeight: 800,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  boxShadow: period === p.id ? '0 2px 8px rgba(88, 204, 2, 0.4)' : 'none',
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════
            USER'S CURRENT RANK HIGHLIGHT CARD
        ════════════════════════════════════════════════════════════ */}
        <div style={{
          borderRadius: 20,
          border: '1.5px solid rgba(88, 204, 2, 0.4)',
          background: 'linear-gradient(135deg, rgba(88, 204, 2, 0.12) 0%, var(--bg-card) 100%)',
          padding: '18px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 32,
          flexWrap: 'wrap',
          gap: 16,
          boxShadow: 'var(--shadow-md)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #00E5FF, #58CC02)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
              boxShadow: '0 0 16px rgba(0, 229, 255, 0.4)',
            }}>
              {currentUserItem?.avatar || '🚀'}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 900, color: 'var(--text-primary)' }}>
                  {currentUserItem?.name}
                </span>
                <span style={{ fontSize: '0.72rem', padding: '2px 8px', borderRadius: 6, background: '#58CC02', color: '#0F172A', fontWeight: 900 }}>
                  {currentUserItem?.rankTag}
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                Đang đứng thứ <strong style={{ color: '#D97706' }}>#{currentUserItem?.rank}</strong> trên bảng vàng. Chỉ cần thêm <strong style={{ color: '#58CC02' }}>{Math.max(0, top3.xp - currentUserItem.xp + 50)} XP</strong> để vượt lên Top 3!
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', fontWeight: 700 }}>STREAK</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#FF7A00' }}>
                🔥 {currentUserItem?.streak} ngày
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', fontWeight: 700 }}>TỔNG XP</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#D97706' }}>
                ⚡ {currentUserItem?.xp} XP
              </div>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════
            TOP 3 PODIUM (BỤC VINH DANH)
        ════════════════════════════════════════════════════════════ */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1.15fr 1fr',
          gap: 16,
          alignItems: 'end',
          marginBottom: 36,
        }} className="podium-grid">

          {/* 🥈 TOP 2 */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            style={{
              borderRadius: 22,
              border: '2px solid rgba(203, 213, 225, 0.5)',
              background: 'linear-gradient(180deg, rgba(203, 213, 225, 0.25) 0%, var(--bg-card) 100%)',
              padding: '24px 18px',
              textAlign: 'center',
              boxShadow: 'var(--shadow-md)',
            }}
          >
            <div style={{ fontSize: '2rem', marginBottom: 4 }}>🥈</div>
            <div style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #CBD5E1, #64748B)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.8rem',
              margin: '0 auto 10px',
              border: '2px solid #E2E8F0',
            }}>
              {top2?.avatar}
            </div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 900, marginBottom: 2, color: 'var(--text-primary)' }}>{top2?.name}</h3>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{top2?.title}</span>
            <div style={{ marginTop: 12, padding: '8px', borderRadius: 12, background: 'var(--bg-subtle)', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: '1.2rem', fontWeight: 900, color: 'var(--text-primary)' }}>{top2?.xp} XP</div>
              <div style={{ fontSize: '0.7rem', color: '#FF7A00', fontWeight: 700 }}>🔥 {top2?.streak} ngày</div>
            </div>
          </motion.div>

          {/* 👑 TOP 1 (Cao nhất, bốc lửa vàng sáng) */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0 }}
            style={{
              borderRadius: 24,
              border: '2.5px solid #FBBF24',
              background: 'linear-gradient(180deg, rgba(251, 191, 36, 0.25) 0%, var(--bg-card) 100%)',
              padding: '30px 20px',
              textAlign: 'center',
              boxShadow: '0 15px 45px rgba(251, 191, 36, 0.25)',
              position: 'relative',
              transform: 'scale(1.05)',
            }}
          >
            <div style={{
              position: 'absolute', top: -14, left: '50%', transform: 'translateX(-50%)',
              background: 'linear-gradient(90deg, #FBBF24, #D97706)',
              color: '#0F172A', fontWeight: 900, fontSize: '0.74rem',
              padding: '3px 14px', borderRadius: 12, letterSpacing: '0.06em',
            }}>
              QUÁN QUÂN 👑
            </div>

            <div style={{ fontSize: '2.4rem', marginTop: 4, marginBottom: 4 }}>👑</div>
            <div style={{
              width: 76,
              height: 76,
              borderRadius: '50%',
              background: 'radial-gradient(circle, #FBBF24, #B45309)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2.2rem',
              margin: '0 auto 10px',
              border: '3px solid #FFFBEB',
              boxShadow: '0 0 25px rgba(251, 191, 36, 0.6)',
            }}>
              {top1?.avatar}
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 900, marginBottom: 2, color: 'var(--text-primary)' }}>{top1?.name}</h3>
            <span style={{ fontSize: '0.75rem', color: '#D97706', fontWeight: 800 }}>{top1?.title}</span>
            <div style={{ marginTop: 14, padding: '10px', borderRadius: 14, background: 'rgba(251, 191, 36, 0.15)', border: '1px solid rgba(251, 191, 36, 0.3)' }}>
              <div style={{ fontSize: '1.45rem', fontWeight: 900, color: '#D97706' }}>{top1?.xp} XP</div>
              <div style={{ fontSize: '0.74rem', color: '#FF7A00', fontWeight: 800 }}>🔥 {top1?.streak} ngày liên tục</div>
            </div>
          </motion.div>

          {/* 🥉 TOP 3 */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            style={{
              borderRadius: 22,
              border: '2px solid rgba(217, 119, 6, 0.4)',
              background: 'linear-gradient(180deg, rgba(217, 119, 6, 0.15) 0%, var(--bg-card) 100%)',
              padding: '24px 18px',
              textAlign: 'center',
              boxShadow: 'var(--shadow-md)',
            }}
          >
            <div style={{ fontSize: '2rem', marginBottom: 4 }}>🥉</div>
            <div style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #D97706, #78350F)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.8rem',
              margin: '0 auto 10px',
              border: '2px solid #FDE68A',
            }}>
              {top3?.avatar}
            </div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 900, marginBottom: 2, color: 'var(--text-primary)' }}>{top3?.name}</h3>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{top3?.title}</span>
            <div style={{ marginTop: 12, padding: '8px', borderRadius: 12, background: 'var(--bg-subtle)', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#D97706' }}>{top3?.xp} XP</div>
              <div style={{ fontSize: '0.7rem', color: '#FF7A00', fontWeight: 700 }}>🔥 {top3?.streak} ngày</div>
            </div>
          </motion.div>

        </div>

        {/* ════════════════════════════════════════════════════════════
            BẢNG TỔNG SẮP (TOP 4 - TOP 10)
        ════════════════════════════════════════════════════════════ */}
        <div style={{
          borderRadius: 24,
          border: '1px solid var(--border)',
          background: 'var(--bg-card)',
          backdropFilter: 'blur(20px)',
          padding: '24px 26px',
          boxShadow: 'var(--shadow-md)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
              📋 BẢNG TỔNG SẮP ({rest.length + 3} Chiến Binh)
            </h3>
            <div style={{ display: 'flex', gap: 8, fontSize: '0.78rem' }}>
              <button
                onClick={() => setSortBy('xp')}
                style={{
                  padding: '4px 10px', borderRadius: 8,
                  background: sortBy === 'xp' ? 'rgba(251, 191, 36, 0.2)' : 'var(--bg-subtle)',
                  color: sortBy === 'xp' ? '#D97706' : 'var(--text-secondary)',
                  border: '1px solid var(--border)', fontWeight: 700, cursor: 'pointer',
                }}
              >
                Xếp theo XP
              </button>
              <button
                onClick={() => setSortBy('streak')}
                style={{
                  padding: '4px 10px', borderRadius: 8,
                  background: sortBy === 'streak' ? 'rgba(255, 122, 0, 0.2)' : 'var(--bg-subtle)',
                  color: sortBy === 'streak' ? '#FF7A00' : 'var(--text-secondary)',
                  border: '1px solid var(--border)', fontWeight: 700, cursor: 'pointer',
                }}
              >
                Xếp theo Streak
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {rest.map((item) => (
              <div
                key={item.rank}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px 18px',
                  borderRadius: 16,
                  background: item.isCurrent ? 'linear-gradient(90deg, rgba(88, 204, 2, 0.16), var(--bg-card))' : 'var(--bg-surface)',
                  border: item.isCurrent ? '1.5px solid #58CC02' : '1px solid var(--border)',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--bg-subtle)';
                  e.currentTarget.style.transform = 'translateX(4px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = item.isCurrent ? 'linear-gradient(90deg, rgba(88, 204, 2, 0.16), var(--bg-card))' : 'var(--bg-surface)';
                  e.currentTarget.style.transform = 'translateX(0)';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  {/* Rank number badge */}
                  <span style={{
                    width: 32,
                    height: 32,
                    borderRadius: 10,
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 900,
                    fontSize: '0.9rem',
                    color: item.isCurrent ? '#58CC02' : 'var(--text-secondary)',
                  }}>
                    #{item.rank}
                  </span>

                  {/* Avatar */}
                  <div style={{
                    width: 42,
                    height: 42,
                    borderRadius: '50%',
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.4rem',
                  }}>
                    {item.avatar}
                  </div>

                  <div>
                    <div style={{ fontWeight: 800, fontSize: '0.95rem', color: item.isCurrent ? '#58CC02' : 'var(--text-primary)' }}>
                      {item.name}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', display: 'flex', gap: 8, marginTop: 2 }}>
                      <span>{item.title}</span>
                      <span>•</span>
                      <span>{item.sessions} buổi luyện</span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 900, fontSize: '1.05rem', color: '#D97706' }}>
                      {item.xp} <span style={{ fontSize: '0.75rem' }}>XP</span>
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#FF7A00', fontWeight: 700 }}>
                      🔥 {item.streak} ngày streak
                    </div>
                  </div>
                  <span style={{
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    padding: '3px 8px',
                    borderRadius: 6,
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-primary)',
                  }}>
                    {item.rankTag}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </main>

      <style>{`
        @media (max-width: 768px) {
          .podium-grid {
            grid-template-columns: 1fr !important;
            gap: 20px !important;
          }
        }
      `}</style>
    </div>
  );
}
