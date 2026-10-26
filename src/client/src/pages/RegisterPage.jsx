import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiLock, FiArrowRight } from 'react-icons/fi';

const goals = [
  { value: 'interview', label: '💼 Phỏng vấn xin việc' },
  { value: 'travel', label: '✈️ Du lịch nước ngoài' },
  { value: 'business', label: '🤝 Giao tiếp kinh doanh' },
  { value: 'daily', label: '🌟 Giao tiếp hàng ngày' },
];
const levels = [
  { value: 'A1', label: 'A1 — Mới bắt đầu' },
  { value: 'A2', label: 'A2 — Cơ bản' },
  { value: 'B1', label: 'B1 — Trung cấp' },
  { value: 'B2', label: 'B2 — Khá' },
  { value: 'C1', label: 'C1 — Nâng cao' },
];

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', goal: 'daily', level: 'A2' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Mật khẩu tối thiểu 6 ký tự');
    setLoading(true);
    try {
      await register(form);
      toast.success('Đăng ký thành công! Bắt đầu thôi 🚀');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Đăng ký thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'var(--bg-base)' }}>
      <div style={{ position: 'fixed', top: '30%', left: '50%', transform: 'translate(-50%,-50%)', width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,212,170,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div className="card animate-fadeInUp" style={{ width: '100%', maxWidth: 460, padding: 40 }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: '3rem', marginBottom: 12 }}>🚀</div>
          <h1 style={{ fontSize: '1.7rem', marginBottom: 6 }}>Tạo tài khoản</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Miễn phí · Không cần thẻ tín dụng</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label>Họ tên</label>
            <div style={{ position: 'relative' }}>
              <FiUser style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input className="input" type="text" placeholder="Nguyễn Văn A" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                style={{ paddingLeft: 40 }} required />
            </div>
          </div>

          <div className="form-group">
            <label>Email</label>
            <div style={{ position: 'relative' }}>
              <FiMail style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input className="input" type="email" placeholder="you@example.com" value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                style={{ paddingLeft: 40 }} required />
            </div>
          </div>

          <div className="form-group">
            <label>Mật khẩu</label>
            <div style={{ position: 'relative' }}>
              <FiLock style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input className="input" type="password" placeholder="Tối thiểu 6 ký tự" value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                style={{ paddingLeft: 40 }} required />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label>Mục tiêu</label>
              <select className="input" value={form.goal} onChange={(e) => setForm({ ...form, goal: e.target.value })}>
                {goals.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Trình độ</label>
              <select className="input" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                {levels.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
              </select>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginTop: 8, width: '100%', padding: '14px' }} disabled={loading}>
            {loading ? <span className="loader" style={{ width: 20, height: 20, borderWidth: 2 }} /> : <><FiArrowRight /> Đăng ký ngay</>}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 18, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Đã có tài khoản?{' '}
          <Link to="/login" style={{ color: 'var(--primary-light)', fontWeight: 600 }}>Đăng nhập</Link>
        </p>
      </div>
    </div>
  );
}
