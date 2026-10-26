import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/Navbar';
import Mascot from '../components/Mascot';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { FiMic, FiMicOff, FiSend, FiX, FiVolume2 } from 'react-icons/fi';

// ── Speech Recognition hook ──
function useSpeechRecognition({ onResult, onEnd }) {
  const recRef = useRef(null);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const supported = 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;

  const start = useCallback(() => {
    if (!supported) return toast.error('Trình duyệt không hỗ trợ ghi âm. Dùng Chrome!');
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = true;
    rec.continuous = false;
    rec.onstart = () => setIsListening(true);
    rec.onresult = (e) => {
      const t = Array.from(e.results).map((r) => r[0].transcript).join('');
      setTranscript(t);
      if (e.results[e.results.length - 1].isFinal) onResult(t);
    };
    rec.onend = () => { setIsListening(false); onEnd?.(); };
    rec.onerror = (e) => { setIsListening(false); toast.error('Lỗi ghi âm: ' + e.error); };
    recRef.current = rec;
    rec.start();
  }, [supported, onResult, onEnd]);

  const stop = useCallback(() => { recRef.current?.stop(); setIsListening(false); }, []);

  return { isListening, transcript, setTranscript, start, stop, supported };
}

// ── Score circle ──
function ScoreCircle({ score, label, size = 64 }) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 80 ? '#00d4aa' : score >= 60 ? '#ffd700' : '#ff6b6b';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--bg-surface)" strokeWidth={6} />
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={6}
            strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.6s ease' }} />
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 800, color }}>{score}</div>
      </div>
      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textAlign: 'center' }}>{label}</span>
    </div>
  );
}

export default function SpeakingRoom() {
  const { scenarioId } = useParams();
  const navigate = useNavigate();
  const [scenario, setScenario] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [startTime] = useState(Date.now());
  const [phase, setPhase] = useState('loading'); // loading | intro | chat | finishing
  const [lastAnalysis, setLastAnalysis] = useState(null);
  const [hintVisible, setHintVisible] = useState(false);
  const chatEndRef = useRef(null);
  const hintTimerRef = useRef(null);

  // STT
  const { isListening, transcript, setTranscript, start, stop, supported } = useSpeechRecognition({
    onResult: (text) => { setInput(text); },
    onEnd: () => {},
  });

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  // Load scenario and start session
  useEffect(() => {
    (async () => {
      try {
        const [scenRes, sessionRes] = await Promise.all([
          api.get(`/scenarios/${scenarioId}`),
          api.post('/sessions/start', { scenarioId }),
        ]);
        setScenario(scenRes.data.scenario);
        setSessionId(sessionRes.data.session._id);
        // Add opening message from AI
        const opening = { role: 'assistant', content: scenRes.data.scenario.openingLine };
        setMessages([opening]);
        await api.post(`/sessions/${sessionRes.data.session._id}/message`, opening);
        
        // Track in-progress scenario
        try {
          const active = JSON.parse(localStorage.getItem('speakai_in_progress') || '[]');
          if (!active.includes(scenarioId)) {
            localStorage.setItem('speakai_in_progress', JSON.stringify([...active, scenarioId]));
          }
        } catch {}

        setPhase('chat');
      } catch (e) {
        toast.error('Không thể tải ngữ cảnh'); navigate('/scenarios');
      }
    })();
  }, [scenarioId]);

  // Hint timer: show after 7s of user silence
  const resetHintTimer = useCallback(() => {
    clearTimeout(hintTimerRef.current);
    setHintVisible(false);
    hintTimerRef.current = setTimeout(() => setHintVisible(true), 7000);
  }, []);

  useEffect(() => { if (phase === 'chat') resetHintTimer(); }, [messages, phase]);

  const sendMessage = async (text) => {
    if (!text.trim() || aiLoading) return;
    resetHintTimer();
    setInput('');
    setTranscript('');

    const userMsg = { role: 'user', content: text.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setAiLoading(true);

    try {
      const res = await api.post('/ai/chat', {
        userMessage: text.trim(),
        history: messages,
        scenario: { systemPrompt: scenario.systemPrompt, title: scenario.title },
      });

      setLastAnalysis(res.data.analysis);

      const userMsgWithAnalysis = {
        ...userMsg,
        pronunciationScore: res.data.analysis?.pronunciationScore,
        grammarIssues: res.data.analysis?.grammarIssues,
        vocabularyHighlights: res.data.analysis?.vocabularyHighlights,
        quickTip: res.data.analysis?.quickTip,
      };

      const aiMsg = { role: 'assistant', content: res.data.aiReply };
      setMessages((prev) => [...prev.slice(0, -1), userMsgWithAnalysis, aiMsg]);

      // Save both messages to backend
      await api.post(`/sessions/${sessionId}/message`, userMsgWithAnalysis);
      await api.post(`/sessions/${sessionId}/message`, aiMsg);
    } catch (e) {
      toast.error('Lỗi kết nối AI. Thử lại!');
    } finally {
      setAiLoading(false);
    }
  };

  const handleFinish = async () => {
    if (messages.length < 3) return toast.error('Hãy nói ít nhất 1 lượt trước khi kết thúc!');
    setPhase('finishing');
    try {
      const durationMinutes = Math.round((Date.now() - startTime) / 60000);
      const feedbackRes = await api.post('/ai/feedback', {
        messages, scenario: { title: scenario.title }, durationMinutes,
      });
      await api.post(`/sessions/${sessionId}/complete`, {
        scores: feedbackRes.data.scores,
        feedback: feedbackRes.data.feedback,
        newWordsLearned: feedbackRes.data.newWordsLearned,
        durationMinutes,
      });

      // Clear in-progress and mark completed
      try {
        const active = JSON.parse(localStorage.getItem('speakai_in_progress') || '[]');
        localStorage.setItem('speakai_in_progress', JSON.stringify(active.filter((id) => id !== scenarioId)));
        const completed = JSON.parse(localStorage.getItem('speakai_completed') || '[]');
        if (!completed.includes(scenarioId)) {
          localStorage.setItem('speakai_completed', JSON.stringify([...completed, scenarioId]));
        }
      } catch {}

      toast.success('Hoàn thành! Đang tạo báo cáo... 🎉');
      navigate(`/report/${sessionId}`);
    } catch (e) {
      toast.error('Lỗi khi lưu buổi học');
      setPhase('chat');
    }
  };

  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = 'en-US'; utt.rate = 0.9;
      window.speechSynthesis.speak(utt);
    }
  };

  const getMascotMood = () => {
    if (aiLoading) {
      return { state: 'thinking', message: "Hmm… AI đang phân tích câu nói... 🤔" };
    }
    if (messages.length <= 1) {
      return { state: 'nervous', message: "I'm nervous… nhưng bạn cứ mạnh dạn bấm mic nói nhé! 🥺" };
    }
    if (lastAnalysis) {
      const avg = ((lastAnalysis.pronunciationScore || 0) + (lastAnalysis.grammarScore || 0) + (lastAnalysis.fluencyScore || 0)) / 3;
      if (avg >= 80) {
        return { state: 'idea', message: "Oh! I got it! 💡 Bạn phản xạ câu vừa rồi cực chuẩn!" };
      }
      if (avg < 65) {
        return { state: 'thinking', message: "Hmm… How do I say this? 🤔 Đọc tip bên dưới nhé!" };
      }
    }
    if (messages.length >= 6) {
      return { state: 'confident', message: "Let's talk! 😎 Càng nói càng tự nhiên rồi đó!" };
    }
    return { state: 'confident', message: "Let's talk! Tiếp tục trả lời hội thoại nhé!" };
  };

  const mascotMood = getMascotMood();

  if (phase === 'loading') return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)' }}>
      <div style={{ textAlign: 'center' }}><div className="loader" style={{ margin: '0 auto 16px' }} /><p style={{ color: 'var(--text-muted)' }}>Đang chuẩn bị ngữ cảnh...</p></div>
    </div>
  );

  if (phase === 'finishing') return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)', flexDirection: 'column', gap: 16 }}>
      <Mascot state="celebrating" message="Great job! Đang hoàn thiện báo cáo... 🥳" size="lg" />
      <div className="loader" style={{ margin: '0 auto' }} />
      <p style={{ color: 'var(--text-muted)' }}>Đang phân tích buổi học với AI...</p>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      {/* Header */}
      <div style={{ padding: '14px 24px', background: 'var(--bg-card)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: '1.8rem' }}>{scenario?.icon}</span>
          <div>
            <div style={{ fontWeight: 700 }}>{scenario?.title}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              👤 {scenario?.aiPersona?.name} · {scenario?.aiPersona?.role}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{messages.length} tin nhắn</span>
          <button onClick={handleFinish} className="btn btn-success btn-sm">
            Kết thúc & Báo cáo
          </button>
          <button onClick={() => navigate('/scenarios')} className="btn btn-secondary btn-sm btn-icon">
            <FiX />
          </button>
        </div>
      </div>

      {/* Chat + Analysis panel */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Chat */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <AnimatePresence initial={false}>
              {messages.map((msg, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start', gap: 6 }}>

                  <div style={{ maxWidth: '72%', padding: '12px 16px', borderRadius: msg.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                    background: msg.role === 'user' ? 'linear-gradient(135deg, var(--primary), var(--primary-dark))' : 'var(--bg-card)',
                    border: msg.role === 'assistant' ? '1px solid var(--border)' : 'none',
                    color: 'var(--text-primary)', lineHeight: 1.6, fontSize: '0.95rem',
                  }}>
                    {msg.content}
                    {msg.role === 'assistant' && (
                      <button onClick={() => speakText(msg.content)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', marginLeft: 8, padding: 0, verticalAlign: 'middle' }} title="Nghe phát âm">
                        <FiVolume2 size={14} />
                      </button>
                    )}
                  </div>

                  {/* Inline user analysis */}
                  {msg.role === 'user' && msg.grammarIssues?.length > 0 && (
                    <div style={{ maxWidth: '72%', padding: '8px 12px', background: 'rgba(255,107,107,0.08)', border: '1px solid rgba(255,107,107,0.2)', borderRadius: 10, fontSize: '0.78rem' }}>
                      {msg.grammarIssues.slice(0, 1).map((g, j) => (
                        <div key={j} style={{ color: 'var(--text-secondary)' }}>
                          ✏️ <span style={{ color: 'var(--accent)', textDecoration: 'line-through' }}>{g.original}</span> → <span style={{ color: 'var(--secondary)' }}>{g.suggestion}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {msg.role === 'user' && msg.quickTip && (
                    <div style={{ maxWidth: '72%', padding: '6px 12px', background: 'rgba(108,99,255,0.08)', borderRadius: 8, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      💡 {msg.quickTip}
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {/* AI typing indicator */}
            {aiLoading && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ padding: '12px 16px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px 16px 16px 4px', display: 'flex', gap: 6 }}>
                  {[0, 1, 2].map((j) => <div key={j} style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--primary)', animation: `pulse 1.2s ease-in-out ${j * 0.2}s infinite` }} />)}
                </div>
              </motion.div>
            )}

            {/* Hint */}
            {hintVisible && !aiLoading && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', padding: '10px 16px', background: 'rgba(73,154,19,0.1)', border: '1px solid rgba(142,202,60,0.25)', borderRadius: 10, fontSize: '0.82rem', color: 'var(--primary-light)', maxWidth: 400, margin: '0 auto' }}>
                💬 Gợi ý: Hãy tiếp tục trả lời bằng tiếng Anh. Đừng ngại mắc lỗi!
              </motion.div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input bar */}
          <div style={{ padding: '16px 20px', background: 'var(--bg-card)', borderTop: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
              {/* Mic button */}
              <button onClick={isListening ? stop : start}
                className={`btn btn-icon ${isListening ? 'btn-danger' : 'btn-secondary'}`}
                style={{ width: 44, height: 44, borderRadius: '50%', flexShrink: 0, position: 'relative' }}
                title={isListening ? 'Dừng ghi âm' : 'Bắt đầu nói'}>
                {isListening ? <FiMicOff /> : <FiMic />}
                {isListening && <span style={{ position: 'absolute', inset: -3, borderRadius: '50%', border: '2px solid var(--accent)', animation: 'pulse 1s ease infinite' }} />}
              </button>

              {/* Waveform when listening */}
              {isListening && (
                <div className="waveform" style={{ flexShrink: 0 }}>
                  {[1, 2, 3, 4, 5].map((b) => (
                    <div key={b} className="waveform-bar" style={{ height: `${20 + Math.random() * 20}px` }} />
                  ))}
                </div>
              )}

              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input); } }}
                placeholder={isListening ? 'Đang ghi âm...' : 'Nhập tin nhắn hoặc bấm mic để nói...'}
                style={{ flex: 1, background: 'var(--bg-glass)', border: '1px solid var(--border)', borderRadius: 12, padding: '10px 14px', color: 'var(--text-primary)', fontSize: '0.95rem', resize: 'none', minHeight: 44, maxHeight: 120, fontFamily: 'inherit', outline: 'none', transition: 'var(--transition)' }}
                rows={1}
              />
              <button onClick={() => sendMessage(input)} className="btn btn-primary btn-icon" style={{ width: 44, height: 44, borderRadius: '50%', flexShrink: 0 }} disabled={!input.trim() || aiLoading}>
                <FiSend />
              </button>
            </div>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 8, textAlign: 'center' }}>
              {supported ? '🎙️ Nhấn mic để nói tiếng Anh · Enter để gửi' : '⚠️ Dùng Chrome để hỗ trợ ghi âm'}
            </p>
          </div>
        </div>

        {/* Right panel: Companion & Live Analysis */}
        <div style={{ width: 260, background: 'var(--bg-card)', borderLeft: '1px solid var(--border)', padding: '20px 16px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
          
          {/* Mochi Companion Card */}
          <div style={{ padding: '14px 10px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: 16, textAlign: 'center' }}>
            <Mascot
              state={mascotMood.state}
              message={mascotMood.message}
              size="sm"
              showBubble={true}
              bubblePosition="top"
            />
          </div>

          {/* If analysis is available */}
          {lastAnalysis ? (
            <div>
              <h4 style={{ fontSize: '0.8rem', marginBottom: 12, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Phân tích real-time</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
                <ScoreCircle score={lastAnalysis.pronunciationScore || 0} label="Phát âm" size={58} />
                <ScoreCircle score={lastAnalysis.fluencyScore || 0} label="Trôi chảy" size={58} />
                <ScoreCircle score={lastAnalysis.grammarScore || 0} label="Ngữ pháp" size={58} />
                <ScoreCircle score={lastAnalysis.vocabularyScore || 0} label="Từ vựng" size={58} />
              </div>

              {lastAnalysis.quickTip && (
                <div style={{ padding: '10px 12px', background: 'rgba(73,154,19,0.15)', border: '1px solid rgba(142,202,60,0.2)', borderRadius: 10, fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 12 }}>
                  💡 {lastAnalysis.quickTip}
                </div>
              )}

              {/* Vocabulary */}
              {lastAnalysis.vocabularyHighlights?.length > 0 && (
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 6 }}>✨ Từ vựng hay</div>
                  {lastAnalysis.vocabularyHighlights.map((v, i) => (
                    <div key={i} style={{ fontSize: '0.76rem', padding: '4px 0', borderBottom: '1px solid var(--border)' }}>
                      <span style={{ color: 'var(--secondary)', fontWeight: 600 }}>{v.word}</span>
                      <span style={{ color: 'var(--text-muted)' }}> — {v.meaning}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div style={{ padding: '12px 14px', background: 'rgba(255,255,255,0.02)', borderRadius: 14, border: '1px solid var(--border)' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary-light)', marginBottom: 6 }}>
                🎯 Mục tiêu tình huống
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {scenario?.description || 'Hãy đóng vai và phản hồi tự nhiên với AI bằng tiếng Anh.'}
              </p>
              <div style={{ marginTop: 12, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                🎙️ Nhấn nút mic tròn bên dưới và bắt đầu nói câu đầu tiên nhé!
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
