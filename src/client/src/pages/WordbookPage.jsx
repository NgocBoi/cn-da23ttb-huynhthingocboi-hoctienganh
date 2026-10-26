import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  FiBook, FiSearch, FiVolume2, FiTrash2, FiPlus,
  FiRotateCw, FiCheck, FiArrowRight, FiStar, FiFilter
} from 'react-icons/fi';

// Initial default seed words if local storage is empty
const DEFAULT_SAVED_WORDS = [
  {
    id: 'w1',
    word: 'Proficient',
    ipa: '/prəˈfɪʃ.ənt/',
    pos: 'adj',
    meaning: 'Thành thạo, điêu luyện',
    example: 'I am proficient in English communication after 3 months of daily practice.',
    scenario: 'Job Interview',
    savedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    mastered: false,
  },
  {
    id: 'w2',
    word: 'Decaf',
    ipa: '/ˈdiː.kæf/',
    pos: 'noun',
    meaning: 'Cà phê đã khử caffeine',
    example: 'Could I get a decaf oat latte with one sugar, please?',
    scenario: 'Ordering at a Coffee Shop',
    savedAt: new Date(Date.now() - 86400000).toISOString(),
    mastered: true,
  },
  {
    id: 'w3',
    word: 'Collaborate',
    ipa: '/kəˈlæb.ə.reɪt/',
    pos: 'verb',
    meaning: 'Hợp tác, cộng tác',
    example: 'I love to collaborate with international developers on open-source projects.',
    scenario: 'Job Interview',
    savedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    mastered: false,
  },
  {
    id: 'w4',
    word: 'On the house',
    ipa: '/ɒn ðə haʊs/',
    pos: 'idiom',
    meaning: 'Miễn phí (quán/nhà hàng chiêu đãi)',
    example: 'Don’t worry about the cookie, it’s on the house!',
    scenario: 'Ordering at a Coffee Shop',
    savedAt: new Date().toISOString(),
    mastered: false,
  },
  {
    id: 'w5',
    word: 'Spontaneous',
    ipa: '/spɒnˈteɪ.ni.əs/',
    pos: 'adj',
    meaning: 'Tự nhiên, không gượng gạo, tự phát',
    example: 'Speaking with AI helps my reactions become more spontaneous.',
    scenario: 'Daily Social Talk',
    savedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    mastered: false,
  },
];

export default function WordbookPage() {
  const [words, setWords] = useState(() => {
    try {
      const saved = localStorage.getItem('speakai_saved_words');
      return saved ? JSON.parse(saved) : DEFAULT_SAVED_WORDS;
    } catch {
      return DEFAULT_SAVED_WORDS;
    }
  });

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all, learning, mastered
  const [flashcardMode, setFlashcardMode] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Modal thêm từ mới thủ công
  const [showAddModal, setShowAddModal] = useState(false);
  const [newWord, setNewWord] = useState({ word: '', ipa: '', pos: 'noun', meaning: '', example: '', scenario: 'Thêm thủ công' });

  // Sync with localStorage
  useEffect(() => {
    localStorage.setItem('speakai_saved_words', JSON.stringify(words));
  }, [words]);

  const handleSpeak = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    } else {
      toast.error('Trình duyệt không hỗ trợ phát âm.');
    }
  };

  const handleToggleMaster = (id) => {
    setWords((prev) =>
      prev.map((w) => (w.id === id ? { ...w, mastered: !w.mastered } : w))
    );
    toast.success('Đã cập nhật trạng thái từ vựng!');
  };

  const handleDelete = (id) => {
    setWords((prev) => prev.filter((w) => w.id !== id));
    toast('Đã xóa từ khỏi sổ từ vựng', { icon: '🗑️' });
  };

  const handleAddWord = (e) => {
    e.preventDefault();
    if (!newWord.word.trim() || !newWord.meaning.trim()) {
      toast.error('Vui lòng nhập từ vựng và ý nghĩa!');
      return;
    }
    const item = {
      id: 'w_' + Date.now(),
      word: newWord.word.trim(),
      ipa: newWord.ipa.trim() || '/.../',
      pos: newWord.pos,
      meaning: newWord.meaning.trim(),
      example: newWord.example.trim() || `Example with ${newWord.word}`,
      scenario: newWord.scenario || 'Ghi chép tự do',
      savedAt: new Date().toISOString(),
      mastered: false,
    };
    setWords([item, ...words]);
    setShowAddModal(false);
    setNewWord({ word: '', ipa: '', pos: 'noun', meaning: '', example: '', scenario: 'Thêm thủ công' });
    toast.success(`🎉 Đã thêm "${item.word}" vào Sổ từ vựng!`);
  };

  // Filtered list
  const filteredWords = words.filter((w) => {
    const matchSearch =
      w.word.toLowerCase().includes(search.toLowerCase()) ||
      w.meaning.toLowerCase().includes(search.toLowerCase()) ||
      (w.scenario && w.scenario.toLowerCase().includes(search.toLowerCase()));

    if (filter === 'learning') return matchSearch && !w.mastered;
    if (filter === 'mastered') return matchSearch && w.mastered;
    return matchSearch;
  });

  const activeCard = filteredWords[cardIndex] || filteredWords[0];

  return (
    <div style={{ paddingBottom: 60 }}>
      <main className="container" style={{ padding: '24px 24px 40px', maxWidth: 1100 }}>

        {/* ════════════════════════════════════════════════════════════
            HEADER SECTION
        ════════════════════════════════════════════════════════════ */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 26,
          flexWrap: 'wrap',
          gap: 16,
        }}>
          <div>
            <h1 style={{
              fontSize: '1.85rem',
              fontWeight: 900,
              fontFamily: 'var(--font-heading)',
              marginBottom: 4,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              color: 'var(--text-primary)',
            }}>
              <span style={{ color: '#58CC02' }}>📖</span> Sổ Từ Vựng Thực Hành
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Kho lưu trữ từ vựng bạn đã bắt gặp và lưu lại trong các buổi luyện nói với AI
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {/* Nút chế độ Flashcard */}
            <button
              onClick={() => {
                setFlashcardMode(!flashcardMode);
                setIsFlipped(false);
                setCardIndex(0);
              }}
              style={{
                padding: '10px 18px',
                borderRadius: 14,
                background: flashcardMode ? 'linear-gradient(135deg, #00E5FF, #0284C7)' : 'var(--bg-surface)',
                border: flashcardMode ? 'none' : '1px solid var(--border)',
                color: flashcardMode ? '#0F172A' : 'var(--text-primary)',
                fontWeight: 800,
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                cursor: 'pointer',
                boxShadow: flashcardMode ? '0 4px 16px rgba(0, 229, 255, 0.4)' : 'none',
              }}
            >
              <FiRotateCw size={16} />
              {flashcardMode ? 'Thoát Flashcard' : 'Luyện Flashcard'}
            </button>

            {/* Nút Thêm từ mới */}
            <button
              onClick={() => setShowAddModal(true)}
              style={{
                padding: '10px 18px',
                borderRadius: 14,
                background: '#58CC02',
                border: 'none',
                color: '#fff',
                fontWeight: 800,
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                cursor: 'pointer',
                boxShadow: '0 3px 0 #3b8800',
              }}
            >
              <FiPlus size={16} /> Thêm từ mới
            </button>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════
            FLASHCARD TRAINING MODE
        ════════════════════════════════════════════════════════════ */}
        {flashcardMode && filteredWords.length > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{
              borderRadius: 24,
              border: '2px solid rgba(0, 229, 255, 0.4)',
              background: 'var(--bg-card)',
              padding: '36px 30px',
              textAlign: 'center',
              marginBottom: 32,
              boxShadow: 'var(--shadow-lg), 0 0 30px rgba(0, 229, 255, 0.15)',
              position: 'relative',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#0284C7', background: 'rgba(0,229,255,0.12)', padding: '4px 12px', borderRadius: 10 }}>
                THẺ {cardIndex + 1} / {filteredWords.length}
              </span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Bấm vào thẻ để lật xem nghĩa
              </span>
            </div>

            {/* Flip Card Area */}
            <div
              onClick={() => setIsFlipped(!isFlipped)}
              style={{
                minHeight: 180,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                padding: '20px',
                background: 'var(--bg-subtle)',
                borderRadius: 18,
                border: '1.5px dashed var(--border)',
              }}
            >
              {!isFlipped ? (
                <>
                  <div style={{ fontSize: '2.4rem', fontWeight: 900, color: 'var(--text-primary)', marginBottom: 8 }}>
                    {activeCard?.word}
                  </div>
                  <div style={{ fontSize: '1rem', color: '#0284C7', fontFamily: 'monospace', marginBottom: 12, fontWeight: 700 }}>
                    {activeCard?.ipa}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    (Nhấp để xem nghĩa tiếng Việt)
                  </span>
                </>
              ) : (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                  <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#D97706', marginBottom: 10 }}>
                    {activeCard?.meaning}
                  </div>
                  <p style={{ fontSize: '0.92rem', color: 'var(--text-primary)', fontStyle: 'italic', maxWidth: 500, margin: '0 auto', lineHeight: 1.5 }}>
                    "{activeCard?.example}"
                  </p>
                  <div style={{ marginTop: 10, fontSize: '0.75rem', color: '#58CC02', fontWeight: 700 }}>
                    Từ bối cảnh: {activeCard?.scenario}
                  </div>
                </motion.div>
              )}
            </div>

            {/* Flashcard navigation buttons */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 14, marginTop: 24, alignItems: 'center' }}>
              <button
                onClick={() => {
                  setCardIndex((prev) => (prev > 0 ? prev - 1 : filteredWords.length - 1));
                  setIsFlipped(false);
                }}
                className="btn btn-secondary btn-sm"
              >
                ← Thẻ trước
              </button>
              <button
                onClick={() => handleSpeak(activeCard?.word)}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'rgba(0, 229, 255, 0.15)',
                  border: '1px solid #00E5FF',
                  color: '#0284C7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
                title="Nghe phát âm"
              >
                <FiVolume2 size={20} />
              </button>
              <button
                onClick={() => handleToggleMaster(activeCard?.id)}
                style={{
                  padding: '9px 16px',
                  borderRadius: 12,
                  background: activeCard?.mastered ? 'rgba(88, 204, 2, 0.18)' : 'var(--bg-subtle)',
                  border: activeCard?.mastered ? '1px solid #58CC02' : '1px solid var(--border)',
                  color: activeCard?.mastered ? '#58CC02' : 'var(--text-primary)',
                  fontWeight: 800,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                }}
              >
                {activeCard?.mastered ? '✓ Đã thuộc từ này' : 'Đánh dấu đã thuộc'}
              </button>
              <button
                onClick={() => {
                  setCardIndex((prev) => (prev < filteredWords.length - 1 ? prev + 1 : 0));
                  setIsFlipped(false);
                }}
                className="btn btn-primary btn-sm"
              >
                Thẻ kế tiếp →
              </button>
            </div>
          </motion.div>
        )}

        {/* ════════════════════════════════════════════════════════════
            FILTERS & SEARCH BAR
        ════════════════════════════════════════════════════════════ */}
        <div style={{
          display: 'flex',
          gap: 12,
          marginBottom: 24,
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          {/* Search box */}
          <div style={{ position: 'relative', flex: '1 1 260px' }}>
            <FiSearch style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Tìm từ vựng, nghĩa tiếng Việt, bài học..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input"
              style={{ paddingLeft: 40, borderRadius: 14 }}
            />
          </div>

          {/* Status filter buttons */}
          <div style={{ display: 'flex', gap: 8 }}>
            {[
              { id: 'all', label: `Tất cả (${words.length})` },
              { id: 'learning', label: `Đang ôn (${words.filter((w) => !w.mastered).length})` },
              { id: 'mastered', label: `Đã thuộc (${words.filter((w) => w.mastered).length})` },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                style={{
                  padding: '9px 16px',
                  borderRadius: 12,
                  background: filter === f.id ? 'rgba(88, 204, 2, 0.18)' : 'var(--bg-surface)',
                  border: filter === f.id ? '1.5px solid #58CC02' : '1px solid var(--border)',
                  color: filter === f.id ? '#58CC02' : 'var(--text-secondary)',
                  fontWeight: 800,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════
            WORD CARDS GRID
        ════════════════════════════════════════════════════════════ */}
        {filteredWords.length > 0 ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: 16,
          }}>
            {filteredWords.map((w) => (
              <div
                key={w.id}
                style={{
                  borderRadius: 18,
                  border: w.mastered ? '1.5px solid rgba(88, 204, 2, 0.5)' : '1px solid var(--border)',
                  background: w.mastered
                    ? 'linear-gradient(135deg, rgba(88, 204, 2, 0.08) 0%, var(--bg-card) 100%)'
                    : 'var(--bg-card)',
                  padding: '20px 22px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: 'var(--shadow-card)',
                  transition: 'all 0.2s ease',
                  position: 'relative',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.borderColor = '#58CC02';
                  e.currentTarget.style.boxShadow = '0 10px 24px rgba(0,0,0,0.08), 0 0 14px rgba(88, 204, 2, 0.15)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.borderColor = w.mastered ? 'rgba(88, 204, 2, 0.5)' : 'var(--border)';
                  e.currentTarget.style.boxShadow = 'var(--shadow-card)';
                }}
              >
                <div>
                  {/* Top card bar: word + audio + tag */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--text-primary)' }}>
                          {w.word}
                        </span>
                        <button
                          onClick={() => handleSpeak(w.word)}
                          style={{
                            background: 'rgba(0, 229, 255, 0.12)',
                            border: 'none',
                            borderRadius: 8,
                            width: 26,
                            height: 26,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#0284C7',
                            cursor: 'pointer',
                          }}
                          title="Phát âm"
                        >
                          <FiVolume2 size={14} />
                        </button>
                      </div>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 3 }}>
                        <span style={{ fontSize: '0.78rem', color: '#0284C7', fontFamily: 'monospace', fontWeight: 700 }}>
                          {w.ipa}
                        </span>
                        <span style={{ fontSize: '0.68rem', padding: '1px 6px', borderRadius: 4, background: 'var(--bg-subtle)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
                          {w.pos}
                        </span>
                      </div>
                    </div>

                    {/* Mastered / Learning badge */}
                    <button
                      onClick={() => handleToggleMaster(w.id)}
                      style={{
                        background: w.mastered ? 'rgba(88, 204, 2, 0.2)' : 'var(--bg-subtle)',
                        border: w.mastered ? '1px solid #58CC02' : '1px solid var(--border)',
                        borderRadius: 20,
                        padding: '3px 10px',
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        color: w.mastered ? '#58CC02' : 'var(--text-secondary)',
                        cursor: 'pointer',
                      }}
                      title="Chuyển trạng thái"
                    >
                      {w.mastered ? '✓ Đã thuộc' : 'Đang học'}
                    </button>
                  </div>

                  {/* Meaning */}
                  <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#D97706', margin: '10px 0 6px' }}>
                    {w.meaning}
                  </div>

                  {/* Example sentence */}
                  <p style={{
                    fontSize: '0.84rem',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.5,
                    fontStyle: 'italic',
                    background: 'var(--bg-subtle)',
                    padding: '8px 12px',
                    borderRadius: 10,
                    borderLeft: '3px solid #58CC02',
                    border: '1px solid var(--border)',
                    borderLeftWidth: 3,
                    margin: '8px 0 12px',
                  }}>
                    "{w.example}"
                  </p>
                </div>

                {/* Card Footer: Scenario origin + Delete */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: 10,
                  borderTop: '1px solid var(--border)',
                  fontSize: '0.74rem',
                  color: 'var(--text-muted)',
                }}>
                  <span>📍 {w.scenario}</span>
                  <button
                    onClick={() => handleDelete(w.id)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: '0.72rem',
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = '#ef4444'}
                    onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                    title="Xóa từ"
                  >
                    <FiTrash2 size={13} /> Xóa
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{
            textAlign: 'center',
            padding: '60px 20px',
            background: 'var(--bg-subtle)',
            borderRadius: 20,
            border: '1.5px dashed var(--border)',
            color: 'var(--text-muted)',
          }}>
            <div style={{ fontSize: '3rem', marginBottom: 12 }}>📖</div>
            <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: 6 }}>
              Chưa có từ vựng nào phù hợp
            </h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', maxWidth: 460, margin: '0 auto 20px' }}>
              Hãy bước vào phòng luyện nói để thu thập thêm từ vựng mới hoặc tự thêm từ bạn muốn ghi nhớ ngay bây giờ!
            </p>
            <Link to="/scenarios" className="btn btn-primary btn-sm">
              Luyện nói để nạp từ mới →
            </Link>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════
            MODAL: THÊM TỪ VỰNG MỚI THỦ CÔNG
        ════════════════════════════════════════════════════════════ */}
        <AnimatePresence>
          {showAddModal && (
            <div style={{
              position: 'fixed',
              inset: 0,
              zIndex: 1000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
            }}>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowAddModal(false)}
                style={{ position: 'absolute', inset: 0, background: 'var(--bg-modal-backdrop)', backdropFilter: 'blur(6px)' }}
              />

              <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 15 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 15 }}
                style={{
                  position: 'relative',
                  width: '100%',
                  maxWidth: 520,
                  borderRadius: 22,
                  border: '1.5px solid rgba(88, 204, 2, 0.4)',
                  background: 'var(--bg-card)',
                  padding: '28px 28px',
                  boxShadow: 'var(--shadow-lg), 0 0 30px rgba(88, 204, 2, 0.2)',
                  zIndex: 1001,
                }}
              >
                <h3 style={{ fontSize: '1.25rem', fontWeight: 900, marginBottom: 16, color: '#58CC02' }}>
                  ✍️ Thêm Từ Vựng Vào Sổ
                </h3>

                <form onSubmit={handleAddWord} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div>
                    <label style={{ fontSize: '0.78rem', color: '#94A3B8', fontWeight: 700, display: 'block', marginBottom: 4 }}>
                      Từ tiếng Anh (*)
                    </label>
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g. Articulate, Fluent..."
                      value={newWord.word}
                      onChange={(e) => setNewWord({ ...newWord, word: e.target.value })}
                      required
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 12 }}>
                    <div>
                      <label style={{ fontSize: '0.78rem', color: '#94A3B8', fontWeight: 700, display: 'block', marginBottom: 4 }}>
                        Phiên âm IPA
                      </label>
                      <input
                        type="text"
                        className="input"
                        placeholder="e.g. /ˈfluː.ənt/"
                        value={newWord.ipa}
                        onChange={(e) => setNewWord({ ...newWord, ipa: e.target.value })}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.78rem', color: '#94A3B8', fontWeight: 700, display: 'block', marginBottom: 4 }}>
                        Từ loại
                      </label>
                      <select
                        className="input"
                        value={newWord.pos}
                        onChange={(e) => setNewWord({ ...newWord, pos: e.target.value })}
                      >
                        <option value="noun">noun (danh từ)</option>
                        <option value="verb">verb (động từ)</option>
                        <option value="adj">adj (tính từ)</option>
                        <option value="adv">adv (trạng từ)</option>
                        <option value="idiom">idiom (thành ngữ)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.78rem', color: '#94A3B8', fontWeight: 700, display: 'block', marginBottom: 4 }}>
                      Nghĩa tiếng Việt (*)
                    </label>
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g. Lưu loát, trôi chảy..."
                      value={newWord.meaning}
                      onChange={(e) => setNewWord({ ...newWord, meaning: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.78rem', color: '#94A3B8', fontWeight: 700, display: 'block', marginBottom: 4 }}>
                      Câu ví dụ
                    </label>
                    <textarea
                      className="input"
                      rows={2}
                      placeholder="e.g. She is a fluent English speaker."
                      value={newWord.example}
                      onChange={(e) => setNewWord({ ...newWord, example: e.target.value })}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                    <button
                      type="button"
                      onClick={() => setShowAddModal(false)}
                      className="btn btn-secondary btn-sm"
                    >
                      Hủy
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary btn-sm"
                      style={{ padding: '8px 20px', fontWeight: 800 }}
                    >
                      Lưu từ vựng
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </main>
    </div>
  );
}
