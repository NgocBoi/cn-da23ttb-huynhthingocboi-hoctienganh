import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { FiArrowRight, FiMic, FiCheck, FiClock, FiThumbsUp, FiAlertCircle, FiSun, FiMoon } from 'react-icons/fi';
import Mascot from '../components/Mascot';
import { useTheme } from '../context/ThemeContext';

/* ═══════════════════════════ DATA ═══════════════════════════ */

const problems = [
  { icon: '😶', title: 'Không biết nói gì', desc: 'Biết từ vựng nhưng khó ghép thành câu.', color: '#38bdf8' },
  { icon: '😰', title: 'Sợ nói sai', desc: 'Lo ngữ pháp và phát âm chưa chính xác.', color: '#f87171' },
  { icon: '👤', title: 'Thiếu người luyện cùng', desc: 'Không có môi trường để thực hành thường xuyên.', color: '#fbbf24' },
  { icon: '🧠', title: 'Học nhưng khó áp dụng', desc: 'Biết kiến thức nhưng khó dùng trong thực tế.', color: '#8ECA3C' },
];

const steps = [
  { num: '01', title: 'Chọn tình huống', anchor: '#step-1' },
  { num: '02', title: 'Bắt đầu luyện tập', anchor: '#step-2' },
  { num: '03', title: 'Nhận phản hồi', anchor: '#step-3' },
];

const scenarios = [
  { emoji: '☕', title: 'Coffee Shop', level: 'A1–A2', duration: '5–7 phút', desc: 'Gọi đồ uống và thanh toán tại quầy.', color: '#ff9f43' },
  { emoji: '✈️', title: 'Airport Check-in', level: 'A2–B1', duration: '6–8 phút', desc: 'Làm thủ tục bay và chọn chỗ ngồi.', color: '#38bdf8' },
  { emoji: '💼', title: 'Job Interview', level: 'B1–B2', duration: '8–10 phút', desc: 'Trả lời câu hỏi về kinh nghiệm, thế mạnh.', color: '#a78bfa' },
  { emoji: '🏨', title: 'Hotel Check-in', level: 'A2–B1', duration: '5–7 phút', desc: 'Nhận phòng và yêu cầu dịch vụ.', color: '#f472b6' },
  { emoji: '🏥', title: 'Doctor Appointment', level: 'B1–C1', duration: '6–8 phút', desc: 'Miêu tả triệu chứng, nghe lời dặn.', color: '#34d399' },
  { emoji: '👥', title: 'Meeting Someone New', level: 'A1–B1', duration: '5–7 phút', desc: 'Chào hỏi và làm quen tự nhiên.', color: '#fbbf24' },
];

const metrics = [
  { name: 'Fluency', score: 88, color: '#8ECA3C' },
  { name: 'Grammar', score: 84, color: '#38bdf8' },
  { name: 'Vocabulary', score: 92, color: '#BBDC12' },
  { name: 'Pronunciation', score: 86, color: '#FBBF24' },
];

const navLinks = [
  { label: 'Cách hoạt động', href: '#how-it-works' },
  { label: 'Tình huống', href: '#step-1' },
  { label: 'Phản hồi', href: '#step-3' },
  { label: 'Động lực', href: '#habit' },
];

/* ═══════════════════════════ HELPERS ═══════════════════════════ */

function FadeIn({ children, delay = 0, y = 24 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      style={{ height: '100%' }}
    >
      {children}
    </motion.div>
  );
}

function SectionHeader({ eyebrow, title, highlight, sub, eyebrowColor = 'var(--primary-light)' }) {
  return (
    <FadeIn>
      <div style={{ textAlign: 'center', marginBottom: 44 }}>
        {eyebrow && (
          <p style={{ fontSize: '0.78rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: eyebrowColor, fontWeight: 700, marginBottom: 10 }}>
            {eyebrow}
          </p>
        )}
        <h2 style={{ fontSize: 'clamp(1.7rem, 3.2vw, 2.4rem)', fontWeight: 800 }}>
          {title} {highlight && <span className="gradient-text">{highlight}</span>}
        </h2>
        {sub && (
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', maxWidth: 560, margin: '12px auto 0', lineHeight: 1.6 }}>{sub}</p>
        )}
      </div>
    </FadeIn>
  );
}

/** Tiêu đề nhỏ cho từng bước trong mục "Cách hoạt động" */
function StepLabel({ num, title, desc }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 24 }}>
      <div style={{
        width: 44, height: 44, borderRadius: 14, flexShrink: 0,
        background: 'linear-gradient(135deg, #499A13, #8ECA3C)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontWeight: 800, fontSize: '0.95rem', boxShadow: '0 4px 18px rgba(73,154,19,0.4)',
      }}>
        {num}
      </div>
      <div>
        <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: 4 }}>{title}</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>{desc}</p>
      </div>
    </div>
  );
}

function FloatingChip({ children, style, delay = 0 }) {
  return (
    <motion.div
      className="lp-chip"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1, y: [0, -6, 0] }}
      transition={{ opacity: { delay }, scale: { delay }, y: { duration: 4, repeat: Infinity, delay } }}
      style={{
        position: 'absolute', padding: '10px 14px', borderRadius: 14,
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        backdropFilter: 'blur(16px)', boxShadow: 'var(--shadow-md)',
        fontSize: '0.8rem', whiteSpace: 'nowrap', color: 'var(--text-primary)', ...style,
      }}
    >
      {children}
    </motion.div>
  );
}

const sectionBase = { position: 'relative', zIndex: 1, padding: '84px 40px' };
const altBg = { background: 'var(--bg-subtle)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' };
const inner = { maxWidth: 1100, margin: '0 auto' };

/* ═══════════════════════════ PAGE ═══════════════════════════ */

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme();
  const [mood, setMood] = useState('confident');
  const cycleMood = () => {
    const list = ['confident', 'thinking', 'idea', 'celebrating', 'nervous'];
    setMood(list[(list.indexOf(mood) + 1) % list.length]);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', color: 'var(--text-primary)', overflow: 'hidden' }}>

      {/* Ambient glow */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        <div style={{ position: 'absolute', top: '-10%', left: '-5%', width: 650, height: 650, borderRadius: '50%', background: 'radial-gradient(circle, rgba(73,154,19,0.12) 0%, transparent 65%)', filter: 'blur(70px)' }} />
        <div style={{ position: 'absolute', bottom: '10%', right: '-5%', width: 550, height: 550, borderRadius: '50%', background: 'radial-gradient(circle, rgba(187,220,18,0.08) 0%, transparent 65%)', filter: 'blur(70px)' }} />
      </div>

      {/* ───────── NAVBAR ───────── */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 200,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 40px', height: 68,
        background: 'var(--bg-glass)', backdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border)',
      }}>
        <Link to="/" style={{ fontSize: '1.35rem', fontWeight: 900, fontFamily: 'var(--font-heading)', display: 'flex', alignItems: 'center', gap: 8, color: 'inherit' }}>
          🎙️ <span className="gradient-text">SpeakAI</span>
        </Link>

        <div className="hide-mobile" style={{ display: 'flex', gap: 28 }}>
          {navLinks.map((l) => (
            <a key={l.href} href={l.href} className="lp-navlink">{l.label}</a>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border)',
              color: 'var(--text-primary)',
              borderRadius: 20,
              padding: '6px 14px',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'var(--transition)',
            }}
          >
            {theme === 'dark' ? <><FiSun color="#F59E0B" /> Sáng</> : <><FiMoon color="#6366F1" /> Tối</>}
          </button>
          <Link to="/login" className="btn btn-secondary" style={{ padding: '8px 18px' }}>Đăng nhập</Link>
          <Link to="/register" className="btn btn-primary" style={{ padding: '8px 20px' }}>Start Speaking</Link>
        </div>
      </nav>

      {/* ───────── 1. HERO ───────── */}
      <section style={{ ...sectionBase, padding: '40px 40px 40px' }}>
        <div className="lp-grid-2" style={{ ...inner, maxWidth: 1180, display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 48, alignItems: 'center' }}>
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
            <h1 style={{ fontSize: 'clamp(2.3rem, 4.8vw, 3.5rem)', fontWeight: 900, lineHeight: 1.15, marginBottom: 20, letterSpacing: '-0.02em' }}>
              Nói tiếng Anh tự tin —<br />
              <span className="gradient-text">Không còn sợ sai.</span>
            </h1>
            <p style={{ fontSize: '1.08rem', color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 32, maxWidth: 500 }}>
              Luyện giao tiếp tiếng Anh qua những tình huống thực tế cùng AI. Nói, nhận phản hồi và cải thiện từng ngày.
            </p>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-primary btn-lg" style={{ boxShadow: '0 8px 30px rgba(73,154,19,0.45)' }}>
                Bắt đầu luyện tập
              </Link>
              <a href="#step-1" className="btn btn-secondary btn-lg">Xem tình huống</a>
            </div>
          </motion.div>

          {/* Hero visual: mascot làm trung tâm + chip nổi (không lặp mockup chat bên dưới) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.1 }}
            className="lp-hero-visual"
            style={{ position: 'relative', minHeight: 420, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <div style={{ position: 'absolute', width: 340, height: 340, borderRadius: '50%', background: 'radial-gradient(circle, rgba(142,202,60,0.22) 0%, transparent 70%)', filter: 'blur(20px)' }} />
            <Mascot
              state={mood}
              size="lg"
              message="Hi! Mình là bạn luyện nói của bạn. Cứ nói đi, sai cũng không sao! 😎"
              onClick={cycleMood}
            />
            <FloatingChip style={{ top: 30, left: 0 }} delay={0.3}>☕ <b>Coffee Shop</b> · A1</FloatingChip>
            <FloatingChip style={{ bottom: 60, left: -10 }} delay={0.5}>
              <span style={{ color: '#8ECA3C', fontWeight: 800 }}>Fluency 88</span> · +45 XP
            </FloatingChip>
            <FloatingChip style={{ bottom: 20, right: 0 }} delay={0.7}>
              <span style={{ color: '#FBBF24', fontWeight: 800 }}>🔥 7 ngày</span> streak
            </FloatingChip>
          </motion.div>
        </div>
      </section>

      {/* ───────── 2. HOW IT WORKS (3 bước, mỗi bước = 1 visual thật) ───────── */}
      <section id="how-it-works" style={sectionBase}>
        <div style={inner}>
          <SectionHeader eyebrow="Cách hoạt động" title="Biến kiến thức thành" highlight="khả năng giao tiếp" />

          {/* Step navigator */}
          <FadeIn>
            <div className="lp-steps" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, marginBottom: 64, flexWrap: 'wrap' }}>
              {steps.map((s, i) => (
                <div key={s.num} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <a href={s.anchor} className="lp-step-pill">
                    <span style={{ color: '#BBDC12', fontWeight: 800 }}>{s.num}</span> {s.title}
                  </a>
                  {i < steps.length - 1 && <FiArrowRight color="var(--text-muted)" className="hide-mobile" />}
                </div>
              ))}
            </div>
          </FadeIn>

          {/* STEP 01 — Scenarios */}
          <div id="step-1" style={{ scrollMarginTop: 90, marginBottom: 88 }}>
            <FadeIn><StepLabel num="01" title="Choose a Situation" desc="Practice English for real life — chọn tình huống đúng mục tiêu của bạn." /></FadeIn>
            <div className="lp-grid-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18 }}>
              {scenarios.map((sc, i) => (
                <FadeIn key={sc.title} delay={i * 0.06}>
                  <motion.div className="card" whileHover={{ y: -4 }} style={{ padding: '20px', height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                      <span style={{ fontSize: '1.9rem' }}>{sc.emoji}</span>
                      <div style={{ flex: 1 }}>
                        <h4 style={{ fontSize: '1rem' }}>{sc.title}</h4>
                        <div style={{ display: 'flex', gap: 8, marginTop: 4, fontSize: '0.72rem' }}>
                          <span style={{ color: sc.color, fontWeight: 700 }}>{sc.level}</span>
                          <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 3 }}><FiClock size={11} />{sc.duration}</span>
                        </div>
                      </div>
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 14, flex: 1 }}>{sc.desc}</p>
                    <Link to="/register" style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary-light)', display: 'flex', alignItems: 'center', gap: 6 }}>
                      Practice <FiArrowRight size={13} />
                    </Link>
                  </motion.div>
                </FadeIn>
              ))}
            </div>
          </div>

          {/* STEP 02 — Speaking room */}
          <div id="step-2" style={{ scrollMarginTop: 90, marginBottom: 88 }}>
            <FadeIn><StepLabel num="02" title="Luyện tập với AI" desc="Trò chuyện với AI như người bản xứ — luyện nói tự nhiên, học từ lỗi sai" /></FadeIn>
            <FadeIn delay={0.1}>
              <div className="card lp-grid-2" style={{ padding: 28, display: 'grid', gridTemplateColumns: '1.25fr 0.75fr', gap: 28, border: '1px solid rgba(142,202,60,0.3)' }}>
                {/* Chat */}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                    <div style={{ fontWeight: 700 }}>☕ Coffee Shop <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '0.82rem' }}>· AI Barista</span></div>
                    <span style={{ fontSize: '0.72rem', color: '#8ECA3C', fontWeight: 700 }}>● Listening</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
                    <div className="lp-bubble-ai">Hi! What can I get for you today? 😊</div>
                    <div className="lp-bubble-user">Can I have a medium latte, please?</div>
                    <div className="lp-bubble-ai">Sure! Would you like anything else?</div>
                    <div className="lp-bubble-user">How much it is?</div>
                  </div>
                  <div style={{ marginTop: 20, padding: '14px 16px', borderRadius: 14, background: 'var(--bg-subtle)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 14 }}>
                    <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 1.5, repeat: Infinity }}
                      style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg,#499A13,#8ECA3C)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 20px rgba(142,202,60,0.5)', flexShrink: 0 }}>
                      <FiMic size={20} color="white" />
                    </motion.div>
                    <div style={{ flex: 1, display: 'flex', gap: 3, alignItems: 'center', height: 22 }}>
                      {[8, 14, 20, 12, 6, 16, 22, 14, 8, 12, 18, 10, 6, 14, 18, 8, 12, 6, 16, 10].map((h, i) => (
                        <motion.div key={i} animate={{ height: [h * 0.4, h, h * 0.4] }}
                          transition={{ duration: 0.6 + (i % 3) * 0.2, repeat: Infinity, delay: i * 0.04 }}
                          style={{ width: 3, background: 'linear-gradient(to top,#499A13,#BBDC12)', borderRadius: 2 }} />
                      ))}
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Speech recognition</span>
                  </div>
                </div>

                {/* Assist panel */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <Mascot state="thinking" size="sm" message="Mình đang nghe nè 👂" subtext="" />
                  </div>
                  <div className="lp-assist" style={{ '--c': '#f87171' }}>
                    <b>✏️ Grammar</b>
                    <span><s style={{ color: '#f87171' }}>How much it is?</s> → <span style={{ color: '#8ECA3C', fontWeight: 600 }}>How much is it?</span></span>
                  </div>
                  <div className="lp-assist" style={{ '--c': '#8ECA3C' }}>
                    <b>📚 Vocabulary</b>
                    <span>pastry · takeaway · altogether</span>
                  </div>
                  <div className="lp-assist" style={{ '--c': '#FBBF24' }}>
                    <b>💡 Quick Tip</b>
                    <span>Thử "How much does it come to?" cho tự nhiên hơn.</span>
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>

          {/* STEP 03 — Feedback */}
          <div id="step-3" style={{ scrollMarginTop: 90 }}>
            <FadeIn><StepLabel num="03" title="Được AI phản hồi chi tiết" desc="Hiểu rõ cách cải thiện — 4 chỉ số rõ ràng sau mỗi buổi." /></FadeIn>
            <div className="lp-grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 18, marginBottom: 18 }}>
              {metrics.map((m, i) => (
                <FadeIn key={m.name} delay={i * 0.08}>
                  <div className="card" style={{ padding: '22px 20px', height: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
                      <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{m.name}</span>
                      <span style={{ fontSize: '1.8rem', fontWeight: 900, color: m.color, fontFamily: 'var(--font-heading)' }}>{m.score}</span>
                    </div>
                    <div className="progress-bar" style={{ height: 6 }}>
                      <motion.div initial={{ width: 0 }} whileInView={{ width: `${m.score}%` }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.2 + i * 0.1 }}
                        style={{ height: '100%', borderRadius: 4, background: m.color, boxShadow: `0 0 10px ${m.color}` }} />
                    </div>
                  </div>
                </FadeIn>
              ))}
            </div>
            <div className="lp-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
              <FadeIn delay={0.2}>
                <div className="card" style={{ padding: '20px 24px', borderLeft: '4px solid #8ECA3C', height: '100%' }}>
                  <div style={{ color: '#8ECA3C', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}><FiThumbsUp /> Strengths</div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Bạn duy trì cuộc hội thoại tốt và sử dụng từ vựng phù hợp.</p>
                </div>
              </FadeIn>
              <FadeIn delay={0.25}>
                <div className="card" style={{ padding: '20px 24px', borderLeft: '4px solid #FBBF24', height: '100%' }}>
                  <div style={{ color: '#FBBF24', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}><FiAlertCircle /> Improve</div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Thử sử dụng các mẫu câu tự nhiên hơn khi đưa ra yêu cầu.</p>
                </div>
              </FadeIn>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── 4. DAILY HABIT ───────── */}
      <section id="habit" style={{ ...sectionBase, ...altBg }}>
        <div style={inner}>
          <SectionHeader eyebrowColor="#FBBF24" eyebrow="Động lực" title="Biến việc luyện nói" highlight="thành thói quen hàng ngày." />
          <div className="lp-grid-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
            <FadeIn delay={0}>
              <div className="card" style={{ padding: 26, height: '100%', boxShadow: '0 0 30px rgba(255,159,67,0.08)' }}>
                <div style={{ fontSize: '2rem', marginBottom: 8 }}>🔥</div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: 4 }}>Streak</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', marginBottom: 16 }}>Duy trì chuỗi ngày học.</p>
                <div style={{ display: 'flex', gap: 5 }}>
                  {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d, i) => (
                    <div key={d} style={{ flex: 1, textAlign: 'center' }}>
                      <div style={{ height: 22, borderRadius: 6, marginBottom: 4, background: i < 5 ? 'linear-gradient(135deg,#ff9f43,#FBBF24)' : 'rgba(255,255,255,0.08)', boxShadow: i < 5 ? '0 0 8px rgba(251,191,36,0.4)' : 'none' }} />
                      <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>{d}</span>
                    </div>
                  ))}
                </div>
              </div>
            </FadeIn>
            <FadeIn delay={0.1}>
              <div className="card" style={{ padding: 26, height: '100%', boxShadow: '0 0 30px rgba(187,220,18,0.08)' }}>
                <div style={{ fontSize: '2rem', marginBottom: 8 }}>⭐</div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: 4 }}>XP</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', marginBottom: 16 }}>Nhận XP sau mỗi buổi luyện tập.</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: 6 }}>
                  <span>Level 5</span><span style={{ color: '#FBBF24', fontWeight: 700 }}>450 / 600 XP</span>
                </div>
                <div className="progress-bar">
                  <motion.div initial={{ width: 0 }} whileInView={{ width: '75%' }} viewport={{ once: true }} transition={{ duration: 1.2 }}
                    style={{ height: '100%', borderRadius: 4, background: 'linear-gradient(90deg,#499A13,#BBDC12)', boxShadow: '0 0 12px rgba(187,220,18,0.5)' }} />
                </div>
              </div>
            </FadeIn>
            <FadeIn delay={0.2}>
              <div className="card" style={{ padding: 26, height: '100%', boxShadow: '0 0 30px rgba(251,191,36,0.08)' }}>
                <div style={{ fontSize: '2rem', marginBottom: 8 }}>🏆</div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: 4 }}>Badges</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', marginBottom: 16 }}>Mở khóa thành tích mới.</p>
                <div style={{ display: 'flex', gap: 8 }}>
                  {['🎉', '🔥', '⚡', '🏅'].map((b, i) => (
                    <div key={b} style={{ width: 42, height: 42, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', background: i < 3 ? 'rgba(251,191,36,0.15)' : 'rgba(255,255,255,0.05)', border: `1px solid ${i < 3 ? 'rgba(251,191,36,0.35)' : 'var(--border)'}`, filter: i < 3 ? 'none' : 'grayscale(1) opacity(0.4)' }}>{b}</div>
                  ))}
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ───────── 5. FINAL CTA ───────── */}
      <section style={{ ...sectionBase, padding: '90px 40px 100px' }}>
        <FadeIn>
          <div style={{
            maxWidth: 780, margin: '0 auto', textAlign: 'center', padding: '52px 40px',
            background: 'linear-gradient(135deg, rgba(73,154,19,0.2), rgba(187,220,18,0.07))',
            border: '1px solid rgba(142,202,60,0.35)', borderRadius: 28,
            backdropFilter: 'blur(20px)', boxShadow: '0 0 60px rgba(73,154,19,0.18)',
          }}>
            <h2 style={{ fontSize: 'clamp(1.8rem, 3.4vw, 2.5rem)', fontWeight: 800, marginBottom: 14 }}>
              Sẵn sàng bắt đầu hành trình nói tiếng Anh của bạn?
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: 1.7, maxWidth: 520, margin: '0 auto 30px' }}>
              Tạo tài khoản miễn phí, chọn tình huống và bắt đầu luyện tập ngay hôm nay.
            </p>
            <Link to="/register" className="btn btn-primary btn-lg" style={{ padding: '16px 40px', boxShadow: '0 8px 30px rgba(73,154,19,0.45)' }}>
              Bắt đầu
            </Link>
          </div>
        </FadeIn>
      </section>

      {/* ───────── FOOTER ───────── */}
      <footer style={{ position: 'relative', zIndex: 1, borderTop: '1px solid var(--border)', padding: '32px 40px' }}>
        <div style={{ ...inner, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ fontWeight: 800, fontFamily: 'var(--font-heading)', fontSize: '1.15rem' }}>
            🎙️ <span className="gradient-text">SpeakAI</span>
          </div>
          <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap' }}>
            {navLinks.map((l) => <a key={l.href} href={l.href} className="lp-navlink">{l.label}</a>)}
          </div>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>© 2026 SpeakAI · Đồ án CNTT</span>
        </div>
      </footer>

      {/* ───────── Scoped styles ───────── */}
      <style>{`
        .lp-navlink { color: var(--text-secondary); font-size: 0.9rem; font-weight: 500; transition: color .2s; }
        .lp-navlink:hover { color: var(--primary-light); }
        .lp-step-pill {
          display: inline-flex; align-items: center; gap: 8px; padding: 10px 18px; border-radius: 999px;
          background: var(--bg-surface); border: 1px solid var(--border); color: var(--text-primary);
          font-weight: 600; font-size: 0.9rem; transition: var(--transition);
        }
        .lp-step-pill:hover { border-color: var(--border-active); box-shadow: var(--shadow-glow-sm); }
        .lp-bubble-ai, .lp-bubble-user { padding: 10px 14px; font-size: 0.88rem; line-height: 1.5; max-width: 80%; }
        .lp-bubble-ai { align-self: flex-start; background: var(--bg-subtle); color: var(--text-primary); border: 1px solid var(--border); border-radius: 0 14px 14px 14px; }
        .lp-bubble-user { align-self: flex-end; color: #fff; background: linear-gradient(135deg,#499A13,#35730d); border-radius: 14px 0 14px 14px; }
        .lp-assist {
          display: flex; flex-direction: column; gap: 4px; padding: 12px 14px; border-radius: 12px; font-size: 0.82rem;
          color: var(--text-secondary); background: color-mix(in srgb, var(--c) 10%, transparent);
          border: 1px solid color-mix(in srgb, var(--c) 30%, transparent);
        }
        .lp-assist b { color: var(--c); font-size: 0.78rem; margin-bottom: 2px; }

        @media (max-width: 960px) {
          .lp-grid-2 { grid-template-columns: 1fr !important; }
          .lp-grid-3 { grid-template-columns: repeat(2, 1fr) !important; }
          .lp-grid-4 { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 640px) {
          section { padding-left: 20px !important; padding-right: 20px !important; }
          nav { padding: 0 16px !important; }
          .lp-grid-3, .lp-grid-4 { grid-template-columns: 1fr !important; }
          .lp-hero-visual { min-height: 340px !important; }
          .lp-chip { display: none !important; }
        }
      `}</style>
    </div>
  );
}
