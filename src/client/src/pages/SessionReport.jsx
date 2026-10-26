import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Mascot from '../components/Mascot';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { FiArrowRight, FiAward, FiBook } from 'react-icons/fi';

function ScoreBar({ label, score }) {
  const color = score >= 80 ? 'var(--secondary)' : score >= 60 ? 'var(--gold)' : 'var(--accent)';
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.85rem' }}>
        <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
        <span style={{ fontWeight: 700, color }}>{score}/100</span>
      </div>
      <div className="progress-bar">
        <motion.div className="progress-fill" initial={{ width: 0 }} animate={{ width: `${score}%` }} transition={{ duration: 0.8, ease: 'easeOut' }}
          style={{ background: `linear-gradient(90deg, ${color}, ${color}99)` }} />
      </div>
    </div>
  );
}

export default function SessionReport() {
  const { sessionId } = useParams();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/sessions/${sessionId}`)
      .then((r) => setSession(r.data.session))
      .finally(() => setLoading(false));
  }, [sessionId]);

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)' }}>
      <div className="loader" />
    </div>
  );
  if (!session) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)', color: 'var(--text-muted)' }}>Session not found</div>;

  const { scores, feedback, newWordsLearned, scenario, durationMinutes, xpEarned, messages } = session;
  const overallColor = scores.overall >= 80 ? 'var(--secondary)' : scores.overall >= 60 ? 'var(--gold)' : 'var(--accent)';

  return (
    <div style={{ paddingBottom: 60 }}>
      <div className="container" style={{ padding: '32px 24px', maxWidth: 860 }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 36 }}>
            <div style={{ fontSize: '3.5rem', marginBottom: 12 }}>{scenario?.icon || '🎙️'}</div>
            <h1 style={{ fontSize: '1.8rem', marginBottom: 4 }}>Báo Cáo Buổi Học</h1>
            <p style={{ color: 'var(--text-secondary)' }}>{scenario?.title} · {durationMinutes} phút · {messages?.length} tin nhắn</p>
          </div>

          {/* Overall score with Mascot reaction */}
          <div className="card" style={{ padding: '32px 24px', textAlign: 'center', marginBottom: 24, background: `radial-gradient(circle at center, ${overallColor}11 0%, transparent 70%)` }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 20 }}>
              <Mascot
                state={scores.overall >= 80 ? 'celebrating' : scores.overall >= 65 ? 'confident' : 'thinking'}
                message={
                  scores.overall >= 80
                    ? "Great job! Buổi học xuất sắc ngoài mong đợi! 🥳"
                    : scores.overall >= 65
                    ? "Let's talk! Bạn nói khá tự nhiên rồi, tiếp tục duy trì nhé! 😎"
                    : "Hmm… Đừng nản lòng nhé, mỗi lần vấp là một lần nhớ sâu hơn! 🤔"
                }
                size="md"
                showBubble={true}
                bubblePosition="top"
              />
            </div>

            <div style={{ fontSize: '4.5rem', fontWeight: 900, color: overallColor, lineHeight: 1, marginBottom: 8 }}>{scores.overall}</div>
            <div style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', marginBottom: 16 }}>/ 100 điểm tổng thể</div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 20px', background: `${overallColor}22`, borderRadius: 20, color: overallColor, fontWeight: 600 }}>
              {xpEarned > 0 && <><FiAward /> +{xpEarned} XP kiếm được</>}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
            {/* Score breakdown */}
            <div className="card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: '1rem', marginBottom: 20 }}>📊 Chi tiết điểm số</h3>
              <ScoreBar label="🎙️ Phát âm" score={scores.pronunciation} />
              <ScoreBar label="💬 Trôi chảy" score={scores.fluency} />
              <ScoreBar label="✏️ Ngữ pháp" score={scores.grammar} />
              <ScoreBar label="📚 Từ vựng" score={scores.vocabulary} />
            </div>

            {/* Feedback */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {feedback?.strengths?.length > 0 && (
                <div className="card" style={{ padding: 20 }}>
                  <h4 style={{ fontSize: '0.9rem', color: 'var(--secondary)', marginBottom: 10 }}>✅ Điểm mạnh</h4>
                  {feedback.strengths.map((s, i) => <p key={i} style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 4 }}>• {s}</p>)}
                </div>
              )}
              {feedback?.improvements?.length > 0 && (
                <div className="card" style={{ padding: 20 }}>
                  <h4 style={{ fontSize: '0.9rem', color: 'var(--accent)', marginBottom: 10 }}>⚠️ Cần cải thiện</h4>
                  {feedback.improvements.map((s, i) => <p key={i} style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 4 }}>• {s}</p>)}
                </div>
              )}
            </div>
          </div>

          {/* Tips */}
          {feedback?.tips?.length > 0 && (
            <div className="card" style={{ padding: 24, marginBottom: 20 }}>
              <h3 style={{ fontSize: '1rem', marginBottom: 14 }}>💡 Gợi ý cải thiện</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
                {feedback.tips.map((tip, i) => (
                  <div key={i} style={{ padding: '10px 14px', background: 'rgba(108,99,255,0.08)', borderRadius: 10, fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    {tip}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Summary */}
          {feedback?.summary && (
            <div className="card" style={{ padding: 24, marginBottom: 20, background: 'rgba(0,212,170,0.05)', borderColor: 'rgba(0,212,170,0.2)' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: 10, color: 'var(--secondary)' }}>📝 Nhận xét tổng quan</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.9rem' }}>{feedback.summary}</p>
            </div>
          )}

          {/* New words */}
          {newWordsLearned?.length > 0 && (
            <div className="card" style={{ padding: 24, marginBottom: 28 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 8, margin: 0 }}>
                  <FiBook color="var(--gold)" /> Từ vựng mới đúc kết ({newWordsLearned.length})
                </h3>
                <Link to="/wordbook" style={{ fontSize: '0.8rem', color: '#58CC02', fontWeight: 700, textDecoration: 'none' }}>
                  Mở Sổ từ vựng →
                </Link>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
                {newWordsLearned.map((w, i) => (
                  <div
                    key={i}
                    style={{
                      padding: '12px 14px',
                      background: 'rgba(255, 215, 0, 0.08)',
                      border: '1px solid rgba(255, 215, 0, 0.2)',
                      borderRadius: 12,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 800, color: 'var(--gold)', fontSize: '0.95rem' }}>{w.word}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}>{w.meaning}</div>
                    </div>
                    <button
                      onClick={() => {
                        try {
                          const saved = JSON.parse(localStorage.getItem('speakai_saved_words') || '[]');
                          if (!saved.some((item) => item.word.toLowerCase() === w.word.toLowerCase())) {
                            saved.unshift({
                              id: 'w_' + Date.now() + '_' + i,
                              word: w.word,
                              ipa: '/.../',
                              pos: 'phrase',
                              meaning: w.meaning,
                              example: `Learned from ${scenario?.title || 'practice'}`,
                              scenario: scenario?.title || 'Luyện nói',
                              savedAt: new Date().toISOString(),
                              mastered: false,
                            });
                            localStorage.setItem('speakai_saved_words', JSON.stringify(saved));
                            toast.success(`⭐ Đã lưu "${w.word}" vào Sổ từ vựng!`);
                          } else {
                            toast('Từ này đã có trong Sổ từ vựng!', { icon: '📖' });
                          }
                        } catch {
                          toast.error('Lỗi lưu từ vựng.');
                        }
                      }}
                      style={{
                        background: 'rgba(255, 215, 0, 0.15)',
                        border: '1px solid rgba(255, 215, 0, 0.3)',
                        borderRadius: 8,
                        padding: '6px 8px',
                        color: 'var(--gold)',
                        cursor: 'pointer',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                      }}
                      title="Lưu vào Sổ từ vựng"
                    >
                      ⭐ Lưu
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/scenarios" className="btn btn-primary btn-lg">
              Luyện tiếp <FiArrowRight />
            </Link>
            <Link to="/dashboard" className="btn btn-secondary btn-lg">
              Về Dashboard
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
