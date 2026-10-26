import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { FiUser, FiSave, FiZap, FiAward, FiGlobe } from 'react-icons/fi';
import { motion } from 'framer-motion';

const GOALS = [
  { value: 'interview', label: '💼 Phỏng vấn xin việc' },
  { value: 'travel', label: '✈️ Du lịch' },
  { value: 'business', label: '🤝 Kinh doanh' },
  { value: 'daily', label: '🌟 Hàng ngày' },
];
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];
const BADGE_INFO = {
  first_session: { icon: '🎉', label: 'Buổi học đầu tiên' },
  streak_7: { icon: '🔥', label: 'Streak 7 ngày' },
  xp_500: { icon: '⚡', label: '500 XP' },
  high_scorer: { icon: '🏆', label: 'Điểm cao 90+' },
};

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const { language, setLanguage, isVi } = useLanguage();
  const [form, setForm] = useState({
    name: user?.name || '',
    goal: user?.goal || 'daily',
    level: user?.level || 'A2',
    language: user?.language || language || 'vi',
  });
  const [loading, setLoading] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put('/users/profile', form);
      setLanguage(form.language);
      await refreshUser();
      toast.success(isVi ? 'Cập nhật thành công!' : 'Profile updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || (isVi ? 'Cập nhật thất bại' : 'Update failed'));
    } finally {
      setLoading(false);
    }
  };

  const xpToNextLevel = 500;
  const currentLevel = Math.floor((user?.xp || 0) / xpToNextLevel) + 1;
  const xpProgress = ((user?.xp || 0) % xpToNextLevel) / xpToNextLevel * 100;

  return (
    <div style={{ paddingBottom: 60 }}>
      <div className="container" style={{ padding: '32px 24px', maxWidth: 760 }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 style={{ fontSize: '1.8rem', marginBottom: 28 }}>Hồ sơ của tôi</h1>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
            {/* Avatar + XP card */}
            <div className="card" style={{ padding: 28, textAlign: 'center' }}>
              <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', margin: '0 auto 14px', fontWeight: 800 }}>
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <h2 style={{ fontSize: '1.2rem', marginBottom: 4 }}>{user?.name}</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 16 }}>{user?.email}</p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 16 }}>
                <div>
                  <div style={{ fontWeight: 800, color: 'var(--primary-light)', fontSize: '1.3rem' }}>{user?.xp || 0}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>XP</div>
                </div>
                <div style={{ width: 1, background: 'var(--border)' }} />
                <div>
                  <div style={{ fontWeight: 800, color: 'var(--gold)', fontSize: '1.3rem' }}>{user?.streak || 0}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>🔥 Streak</div>
                </div>
                <div style={{ width: 1, background: 'var(--border)' }} />
                <div>
                  <div style={{ fontWeight: 800, color: 'var(--secondary)', fontSize: '1.3rem' }}>{user?.totalSessions || 0}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Buổi</div>
                </div>
              </div>

              {/* XP progress */}
              <div style={{ marginTop: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 6 }}>
                  <span><FiZap /> Level {currentLevel}</span>
                  <span>{(user?.xp || 0) % xpToNextLevel}/{xpToNextLevel}</span>
                </div>
                <div className="progress-bar"><div className="progress-fill" style={{ width: `${xpProgress}%` }} /></div>
              </div>
            </div>

            {/* Edit form */}
            <div className="card" style={{ padding: 28 }}>
              <h3 style={{ fontSize: '1rem', marginBottom: 18, display: 'flex', alignItems: 'center', gap: 8 }}><FiUser /> Chỉnh sửa thông tin</h3>
              <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="form-group">
                  <label>Họ tên</label>
                  <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Mục tiêu học tập</label>
                  <select className="input" value={form.goal} onChange={(e) => setForm({ ...form, goal: e.target.value })}>
                    {GOALS.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Trình độ hiện tại</label>
                  <select className="input" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                    {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <FiGlobe size={14} color="#00E5FF" />
                    {isVi ? 'Ngôn ngữ hiển thị chung' : 'General Display Language'}
                  </label>
                  <select
                    className="input"
                    value={form.language}
                    onChange={(e) => setForm({ ...form, language: e.target.value })}
                    style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                  >
                    <option value="vi">🇻🇳 Tiếng Việt (VI)</option>
                    <option value="en">🇬🇧 English (EN)</option>
                  </select>
                </div>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <span className="loader" style={{ width: 18, height: 18, borderWidth: 2 }} /> : <><FiSave /> {isVi ? 'Lưu thay đổi' : 'Save Changes'}</>}
                </button>
              </form>
            </div>
          </div>

          {/* Badges */}
          <div className="card" style={{ padding: 28 }}>
            <h3 style={{ fontSize: '1rem', marginBottom: 18, display: 'flex', alignItems: 'center', gap: 8 }}><FiAward color="var(--gold)" /> Huy hiệu ({user?.badges?.length || 0})</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 14 }}>
              {Object.entries(BADGE_INFO).map(([key, info]) => {
                const earned = user?.badges?.includes(key);
                return (
                  <div key={key} style={{ padding: '14px 16px', background: earned ? 'rgba(255,215,0,0.08)' : 'var(--bg-glass)', border: `1px solid ${earned ? 'rgba(255,215,0,0.25)' : 'var(--border)'}`, borderRadius: 12, opacity: earned ? 1 : 0.4 }}>
                    <div style={{ fontSize: '2rem', marginBottom: 6 }}>{info.icon}</div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 600, color: earned ? 'var(--gold)' : 'var(--text-muted)' }}>{info.label}</div>
                    {!earned && <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 4 }}>Chưa đạt được</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
