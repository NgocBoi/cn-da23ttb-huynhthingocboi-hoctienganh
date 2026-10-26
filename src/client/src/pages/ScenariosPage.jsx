import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import {
  FiSearch, FiMic, FiBook, FiVolume2, FiX, FiArrowRight, FiStar, FiGlobe
} from 'react-icons/fi';

const CATEGORIES_VI = [
  { value: '', label: 'Tất cả chủ đề' },
  { value: 'social', label: 'Xã giao & Đời sống' },
  { value: 'work', label: 'Công việc & Phỏng vấn' },
  { value: 'travel', label: 'Du lịch & Sân bay' },
  { value: 'medical', label: 'Y tế & Sức khỏe' },
  { value: 'academic', label: 'Học thuật' },
];

const CATEGORIES_EN = [
  { value: '', label: 'All Topics' },
  { value: 'social', label: 'Daily & Social' },
  { value: 'work', label: 'Work & Interview' },
  { value: 'travel', label: 'Travel & Airport' },
  { value: 'medical', label: 'Medical & Health' },
  { value: 'academic', label: 'Academic & Debate' },
];

const DIFFICULTIES = ['', 'A1', 'A2', 'B1', 'B2', 'C1'];
const DIFF_COLORS = { A1: '#BBDC12', A2: '#8ECA3C', B1: '#499A13', B2: '#f59e0b', C1: '#ef4444' };

export default function ScenariosPage() {
  const { language, setLanguage, isVi } = useLanguage();
  const { isLight } = useTheme();
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [search, setSearch] = useState('');

  // Selected scenario for detail modal
  const [selectedScenario, setSelectedScenario] = useState(null);

  // Check if scenario is in-progress (started but not completed)
  const isScenarioInProgress = (scen) => {
    if (!scen) return false;
    try {
      const completedLocal = JSON.parse(localStorage.getItem('speakai_completed') || '[]');
      if (scen.isCompleted || completedLocal.includes(scen._id)) return false;
      if (scen.isInProgress) return true;
      const activeLocal = JSON.parse(localStorage.getItem('speakai_in_progress') || '[]');
      return activeLocal.includes(scen._id);
    } catch {
      return false;
    }
  };

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (difficulty) params.set('difficulty', difficulty);
    api.get(`/scenarios?${params}`)
      .then((r) => setScenarios(r.data.scenarios || []))
      .catch(() => setScenarios([]))
      .finally(() => setLoading(false));
  }, [category, difficulty]);

  const handleSpeak = (word, e) => {
    if (e) e.stopPropagation();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(word);
      u.lang = 'en-US';
      u.rate = 0.9;
      window.speechSynthesis.speak(u);
    } else {
      toast.error(isVi ? 'Trình duyệt không hỗ trợ phát âm.' : 'Speech synthesis not supported.');
    }
  };

  const handleSaveToWordbook = (wordItem, scenarioTitle, e) => {
    if (e) e.stopPropagation();
    try {
      const saved = JSON.parse(localStorage.getItem('speakai_saved_words') || '[]');
      const exists = saved.some((w) => w.word.toLowerCase() === wordItem.word.toLowerCase());
      if (exists) {
        toast(isVi ? 'Từ này đã có trong Sổ từ vựng của bạn!' : 'Word already in your Wordbook!', { icon: '📖' });
        return;
      }
      const newEntry = {
        id: 'w_' + Date.now(),
        word: wordItem.word,
        ipa: wordItem.ipa || '/.../',
        pos: wordItem.pos || 'phrase',
        meaning: wordItem.meaning,
        example: wordItem.example || `Example with ${wordItem.word}`,
        scenario: scenarioTitle || (isVi ? 'Luyện nói' : 'Speaking Practice'),
        savedAt: new Date().toISOString(),
        mastered: false,
      };
      localStorage.setItem('speakai_saved_words', JSON.stringify([newEntry, ...saved]));
      toast.success(isVi ? `⭐ Đã lưu "${wordItem.word}" vào Sổ từ vựng!` : `⭐ Saved "${wordItem.word}" to Wordbook!`);
    } catch {
      toast.error(isVi ? 'Lỗi khi lưu từ vựng.' : 'Failed to save word.');
    }
  };

  const filtered = scenarios.filter((s) =>
    s.title.toLowerCase().includes(search.toLowerCase()) ||
    (s.titleVi && s.titleVi.toLowerCase().includes(search.toLowerCase())) ||
    (s.description && s.description.toLowerCase().includes(search.toLowerCase())) ||
    (s.descriptionVi && s.descriptionVi.toLowerCase().includes(search.toLowerCase()))
  );

  const categories = isVi ? CATEGORIES_VI : CATEGORIES_EN;

  return (
    <div style={{ paddingBottom: 40 }}>
      <main className="container" style={{ padding: '16px 20px 32px', maxWidth: 1100 }}>

        {/* ════════════════════════════════════════════════════════════
            FILTERS, SEARCH & LANGUAGE QUICK TOGGLE
        ════════════════════════════════════════════════════════════ */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Search Input */}
          <div style={{ position: 'relative', flex: '1 1 240px' }}>
            <FiSearch style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#64748B' }} />
            <input
              className="input"
              placeholder={isVi ? 'Tìm theo chủ đề, tiêu đề, từ khóa...' : 'Search by topic, title, keyword...'}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                paddingLeft: 40,
                borderRadius: 14,
                fontSize: '0.88rem',
              }}
            />
          </div>

          {/* Difficulty selector */}
          <select
            className="input"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            style={{
              width: 'auto',
              minWidth: 140,
              borderRadius: 14,
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border)',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.85rem',
            }}
          >
            <option value="" style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}>
              {isVi ? 'Tất cả cấp độ' : 'All Levels'}
            </option>
            {DIFFICULTIES.filter(Boolean).map((d) => (
              <option key={d} value={d} style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}>
                {isVi ? `Cấp độ ${d}` : `Level ${d}`}
              </option>
            ))}
          </select>

          {/* Quick Language Toggle */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: 3,
            gap: 2,
            boxShadow: isLight ? '0 1px 3px rgba(0,0,0,0.05)' : 'none',
          }}>
            <button
              type="button"
              onClick={() => setLanguage('vi')}
              style={{
                padding: '6px 11px',
                borderRadius: 9,
                border: 'none',
                background: language === 'vi' ? 'linear-gradient(135deg, #58CC02, #3b8800)' : 'transparent',
                color: language === 'vi' ? '#ffffff' : 'var(--text-muted)',
                fontSize: '0.78rem',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                transition: 'all 0.15s ease',
              }}
              title="Tiếng Việt"
            >
              🇻🇳 VI
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              style={{
                padding: '6px 11px',
                borderRadius: 9,
                border: 'none',
                background: language === 'en' ? 'linear-gradient(135deg, #00E5FF, #0099b8)' : 'transparent',
                color: language === 'en' ? '#0F172A' : 'var(--text-muted)',
                fontSize: '0.78rem',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                transition: 'all 0.15s ease',
              }}
              title="English"
            >
              🇬🇧 EN
            </button>
          </div>

          {/* Category Filter Pills */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', width: '100%' }}>
            {categories.map((c) => (
              <button
                key={c.value}
                onClick={() => setCategory(c.value)}
                style={{
                  padding: '7px 14px',
                  borderRadius: 12,
                  background: category === c.value ? 'linear-gradient(135deg, #58CC02, #3b8800)' : 'var(--bg-surface)',
                  border: category === c.value ? 'none' : '1px solid var(--border)',
                  color: category === c.value ? '#ffffff' : 'var(--text-primary)',
                  fontWeight: 700,
                  fontSize: '0.82rem',
                  fontFamily: 'var(--font-heading)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  boxShadow: category === c.value ? '0 2px 10px rgba(88, 204, 2, 0.35)' : 'none',
                }}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════
            THẺ TÌNH HUỐNG (SCENARIO CARDS):
            - Không sử dụng icon
            - Hiển thị tên tiếng Anh
            - Mô tả (theo ngôn ngữ chung vi hoặc en)
            - Cấp độ & Trạng thái (đang thực hiện nếu chưa hoàn thành, không hoặc hoàn thành thì không hiện)
            - Không cần hiện thời gian thực hiện
            - Không cần "chi tiết & Luyện->"
            - Người dùng click vào thẻ để mở modal chi tiết & luyện tập
        ════════════════════════════════════════════════════════════ */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
            <div className="loader" />
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: 16,
          }}>
            {filtered.map((s, i) => {
              const inProgress = isScenarioInProgress(s);

              return (
                <motion.div
                  key={s._id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.025 }}
                  onClick={() => setSelectedScenario(s)}
                  style={{
                    borderRadius: 16,
                    border: inProgress
                      ? '1.5px solid rgba(245, 158, 11, 0.6)'
                      : '1px solid var(--border)',
                    background: inProgress
                      ? (isLight ? 'rgba(254, 243, 199, 0.45)' : 'linear-gradient(135deg, rgba(245, 158, 11, 0.08) 0%, rgba(15, 23, 42, 0.95) 100%)')
                      : 'var(--bg-card)',
                    padding: '20px 22px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-start',
                    boxShadow: inProgress
                      ? '0 6px 20px rgba(245, 158, 11, 0.12)'
                      : 'var(--shadow-card)',
                    transition: 'all 0.18s ease',
                    position: 'relative',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-3px)';
                    e.currentTarget.style.borderColor = '#58CC02';
                    e.currentTarget.style.boxShadow = isLight ? '0 12px 28px rgba(0,0,0,0.08), 0 0 16px rgba(88, 204, 2, 0.15)' : '0 12px 30px rgba(0,0,0,0.5), 0 0 20px rgba(88, 204, 2, 0.18)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.borderColor = inProgress ? 'rgba(245, 158, 11, 0.6)' : 'var(--border)';
                    e.currentTarget.style.boxShadow = inProgress ? '0 6px 20px rgba(245, 158, 11, 0.12)' : 'var(--shadow-card)';
                  }}
                >
                  {/* Header Row: Cấp độ + Trạng thái (Không sử dụng icon) */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    {/* Cấp độ */}
                    <span style={{
                      fontSize: '0.74rem',
                      fontWeight: 800,
                      padding: '3px 10px',
                      borderRadius: 6,
                      background: `${DIFF_COLORS[s.difficulty] || '#58CC02'}22`,
                      color: DIFF_COLORS[s.difficulty] || '#58CC02',
                      letterSpacing: '0.04em',
                    }}>
                      {isVi ? `Cấp độ ${s.difficulty}` : `Level ${s.difficulty}`}
                    </span>

                    {/* Trạng thái: Chỉ hiện khi đang thực hiện (chưa hoàn thành), không hoặc hoàn thành thì không hiện */}
                    {inProgress && (
                      <span style={{
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        padding: '3px 10px',
                        borderRadius: 8,
                        background: 'rgba(245, 158, 11, 0.15)',
                        border: '1px solid rgba(245, 158, 11, 0.4)',
                        color: '#F59E0B',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        boxShadow: '0 0 10px rgba(245, 158, 11, 0.2)',
                      }}>
                        ⏳ {isVi ? 'Đang thực hiện' : 'In Progress'}
                      </span>
                    )}
                  </div>

                  {/* Tên tiếng Anh */}
                  <h3 style={{
                    fontSize: '1.12rem',
                    fontWeight: 800,
                    color: 'var(--text-primary)',
                    marginBottom: 8,
                    lineHeight: 1.35,
                  }}>
                    {s.title}
                  </h3>

                  {/* Mô tả (hiển thị theo ngôn ngữ chung đã chọn) */}
                  <p style={{
                    fontSize: '0.84rem',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.55,
                    margin: 0,
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}>
                    {isVi ? (s.descriptionVi || s.description) : s.description}
                  </p>
                </motion.div>
              );
            })}

            {filtered.length === 0 && (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: 10 }}>🔍</div>
                <h3 style={{ color: 'var(--text-primary)' }}>{isVi ? 'Không tìm thấy tình huống phù hợp' : 'No matching scenarios found'}</h3>
                <p style={{ fontSize: '0.86rem', marginTop: 4, color: 'var(--text-secondary)' }}>
                  {isVi ? 'Thử đổi từ khóa hoặc bộ lọc danh mục nhé.' : 'Try changing your keyword or topic filter.'}
                </p>
              </div>
            )}
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════
            MODAL CHI TIẾT TÌNH HUỐNG KHI BẤM VÀO THẺ:
            - Tên tình huống
            - Cấp độ
            - Bối cảnh
            - AI đóng vai (Ví dụ: Tom - a friendly waiter at a small restaurant)
        ════════════════════════════════════════════════════════════ */}
        <AnimatePresence>
          {selectedScenario && (
            <div style={{
              position: 'fixed',
              inset: 0,
              zIndex: 1000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
            }}>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedScenario(null)}
                style={{ position: 'absolute', inset: 0, background: isLight ? 'rgba(15, 23, 42, 0.45)' : 'rgba(0,0,0,0.78)', backdropFilter: 'blur(8px)' }}
              />

              {/* Modal Box */}
              <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 15 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 15 }}
                style={{
                  position: 'relative',
                  width: '100%',
                  maxWidth: 580,
                  borderRadius: 22,
                  border: isLight ? '1.5px solid var(--border)' : '1.5px solid rgba(88, 204, 2, 0.4)',
                  background: 'var(--bg-surface)',
                  padding: '26px 26px',
                  boxShadow: isLight ? '0 20px 50px rgba(0,0,0,0.12), 0 0 30px rgba(88, 204, 2, 0.1)' : '0 25px 60px rgba(0,0,0,0.8), 0 0 35px rgba(88, 204, 2, 0.2)',
                  zIndex: 1001,
                  maxHeight: '90vh',
                  overflowY: 'auto',
                }}
              >
                {/* Modal Header: Cấp độ + Trạng thái & Nút Đóng */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {/* Cấp độ */}
                    <span style={{
                      fontSize: '0.74rem',
                      fontWeight: 800,
                      padding: '4px 12px',
                      borderRadius: 6,
                      background: `${DIFF_COLORS[selectedScenario.difficulty] || '#58CC02'}25`,
                      color: DIFF_COLORS[selectedScenario.difficulty] || '#58CC02',
                      border: `1px solid ${DIFF_COLORS[selectedScenario.difficulty] || '#58CC02'}50`,
                      letterSpacing: '0.04em',
                    }}>
                      {isVi ? `Cấp độ: ${selectedScenario.difficulty}` : `Level: ${selectedScenario.difficulty}`}
                    </span>

                    {/* Trạng thái nếu đang thực hiện */}
                    {isScenarioInProgress(selectedScenario) && (
                      <span style={{
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        padding: '4px 10px',
                        borderRadius: 8,
                        background: 'rgba(245, 158, 11, 0.15)',
                        border: '1px solid rgba(245, 158, 11, 0.4)',
                        color: '#F59E0B',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                      }}>
                        ⏳ {isVi ? 'Đang thực hiện' : 'In Progress'}
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => setSelectedScenario(null)}
                    style={{
                      background: 'var(--bg-subtle)',
                      border: '1px solid var(--border)',
                      borderRadius: '50%',
                      width: 32,
                      height: 32,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--text-secondary)',
                      cursor: 'pointer',
                    }}
                    title={isVi ? 'Đóng' : 'Close'}
                  >
                    <FiX size={18} />
                  </button>
                </div>

                {/* 1. Tên tình huống */}
                <div style={{ marginBottom: 18 }}>
                  <h2 style={{
                    fontSize: '1.35rem',
                    fontWeight: 900,
                    color: 'var(--text-primary)',
                    lineHeight: 1.25,
                    marginBottom: 4,
                  }}>
                    {selectedScenario.title}
                  </h2>
                  {isVi && selectedScenario.titleVi && (
                    <div style={{ fontSize: '0.92rem', color: '#58CC02', fontWeight: 700 }}>
                      {selectedScenario.titleVi}
                    </div>
                  )}
                </div>

                {/* 2. Bối cảnh */}
                <div style={{
                  padding: '14px 16px',
                  borderRadius: 14,
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border)',
                  marginBottom: 16,
                }}>
                  <div style={{
                    fontSize: '0.74rem',
                    fontWeight: 800,
                    color: '#0284C7',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    marginBottom: 6,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}>
                    {isVi ? '🎭 Bối cảnh:' : '🎭 Context:'}
                  </div>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-primary)', lineHeight: 1.6, margin: 0 }}>
                    {isVi ? (selectedScenario.descriptionVi || selectedScenario.description) : selectedScenario.description}
                  </p>
                  {isVi && selectedScenario.description && selectedScenario.descriptionVi && (
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic', marginTop: 6, margin: 0 }}>
                      "{selectedScenario.description}"
                    </p>
                  )}
                </div>

                {/* 3. AI đóng vai (Ví dụ: Tom - a friendly waiter at a small restaurant) */}
                <div style={{
                  padding: '14px 16px',
                  borderRadius: 14,
                  background: isLight ? 'rgba(0, 229, 255, 0.08)' : 'linear-gradient(135deg, rgba(0, 229, 255, 0.08) 0%, rgba(15, 23, 42, 0.6) 100%)',
                  border: '1px solid rgba(0, 229, 255, 0.25)',
                  marginBottom: 20,
                }}>
                  <div style={{
                    fontSize: '0.74rem',
                    fontWeight: 800,
                    color: '#0284C7',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    marginBottom: 8,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}>
                    {isVi ? '🤖 AI đóng vai:' : '🤖 AI Role:'}
                  </div>

                  <div>
                    {/* Định dạng chuẩn theo yêu cầu: Name - Role */}
                    <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                      {selectedScenario.aiPersona?.name || 'Tom'} - <span style={{ color: '#0284C7' }}>{selectedScenario.aiPersona?.role || 'a friendly conversation partner'}</span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                      {selectedScenario.aiPersona?.personality && `${isVi ? 'Tính cách' : 'Personality'}: ${selectedScenario.aiPersona.personality}`}
                      {selectedScenario.aiPersona?.accent && ` • ${isVi ? 'Giọng' : 'Accent'}: ${selectedScenario.aiPersona.accent}`}
                    </div>
                  </div>
                </div>

                {/* Kho từ vựng then chốt trong Modal */}
                {selectedScenario.vocabulary && selectedScenario.vocabulary.length > 0 && (
                  <div style={{ marginBottom: 22 }}>
                    <div style={{
                      fontSize: '0.74rem',
                      fontWeight: 800,
                      color: '#D97706',
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      marginBottom: 10,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}>
                      <FiBook size={14} /> {isVi ? 'Từ vựng then chốt' : 'Key Vocabulary'} ({selectedScenario.vocabulary.length})
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 180, overflowY: 'auto', paddingRight: 4 }}>
                      {selectedScenario.vocabulary.map((v, vIdx) => (
                        <div
                          key={vIdx}
                          style={{
                            padding: '10px 12px',
                            borderRadius: 10,
                            background: 'var(--bg-subtle)',
                            border: '1px solid var(--border)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            fontSize: '0.82rem',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <button
                              onClick={(e) => handleSpeak(v.word, e)}
                              style={{
                                background: 'rgba(0, 229, 255, 0.12)',
                                border: 'none',
                                borderRadius: 5,
                                width: 22,
                                height: 22,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#0284C7',
                                cursor: 'pointer',
                              }}
                              title={isVi ? 'Nghe phát âm' : 'Listen pronunciation'}
                            >
                              <FiVolume2 size={12} />
                            </button>
                            <strong style={{ color: 'var(--text-primary)' }}>{v.word}</strong>
                            <span style={{ color: 'var(--text-secondary)' }}>: {v.meaning}</span>
                          </div>

                          <button
                            onClick={(e) => handleSaveToWordbook(v, selectedScenario.title, e)}
                            style={{
                              padding: '4px 8px',
                              borderRadius: 6,
                              background: 'rgba(251, 191, 36, 0.12)',
                              border: '1px solid rgba(251, 191, 36, 0.25)',
                              color: '#D97706',
                              fontWeight: 700,
                              fontSize: '0.72rem',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 3,
                            }}
                          >
                            <FiStar size={11} /> {isVi ? 'Lưu' : 'Save'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Modal Footer Actions: Luyện tập */}
                <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                  <button
                    onClick={() => setSelectedScenario(null)}
                    style={{
                      padding: '12px 18px',
                      borderRadius: 12,
                      background: 'var(--bg-subtle)',
                      border: '1px solid var(--border)',
                      color: 'var(--text-primary)',
                      fontWeight: 700,
                      fontSize: '0.88rem',
                      cursor: 'pointer',
                    }}
                  >
                    {isVi ? 'Đóng' : 'Close'}
                  </button>

                  <Link
                    to={`/speak/${selectedScenario._id}`}
                    style={{
                      flex: 1,
                      padding: '12px 20px',
                      borderRadius: 12,
                      background: '#58CC02',
                      color: '#ffffff',
                      fontWeight: 900,
                      fontSize: '0.92rem',
                      textDecoration: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      boxShadow: '0 4px 0 #3b8800, 0 8px 18px rgba(88, 204, 2, 0.35)',
                      transition: 'all 0.12s ease',
                    }}
                  >
                    <FiMic size={17} />
                    <span>{isVi ? 'Bắt đầu hội thoại 🎙️' : 'Start Practice 🎙️'}</span>
                    <FiArrowRight size={16} />
                  </Link>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </main>
    </div>
  );
}
