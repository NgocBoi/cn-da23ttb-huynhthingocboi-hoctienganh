import { motion, AnimatePresence } from 'framer-motion';

export const MASCOT_STATES = {
  nervous: {
    src: '/mascot/nervous.jpg',
    defaultQuote: "I'm nervous… but let's try together! 🥺",
    subtext: "Đừng ngại nhé, mình cũng từng sợ nói tiếng Anh!",
    badge: '😰 Khởi động',
    borderColor: 'var(--primary-light)',
  },
  thinking: {
    src: '/mascot/thinking.jpg',
    defaultQuote: "Hmm… How do I say this? 🤔",
    subtext: "Thử nhớ lại từ vựng hoặc cấu trúc câu xem nào~",
    badge: '🤔 Đang suy nghĩ',
    borderColor: '#f59e0b',
  },
  idea: {
    src: '/mascot/idea.jpg',
    defaultQuote: "Oh! I got it! 💡",
    subtext: "Hiểu rồi nè! Ý tưởng này diễn đạt rất tự nhiên!",
    badge: '💡 Đã hiểu',
    borderColor: 'var(--secondary)',
  },
  confident: {
    src: '/mascot/confident.jpg',
    defaultQuote: "Let's talk! We got this! 😎",
    subtext: "Tự tin bắn tiếng Anh lưu loát thôi nào!",
    badge: '😎 Tự tin',
    borderColor: 'var(--primary)',
  },
  celebrating: {
    src: '/mascot/celebrating.jpg',
    defaultQuote: "Great job! You're on fire! 🥳",
    subtext: "Xuất sắc! Tiếp tục duy trì phong độ và streak nhé!",
    badge: '🥳 Ăn mừng',
    borderColor: '#fbbf24',
  },
};

export default function Mascot({
  state = 'confident',
  message,
  subtext,
  size = 'md', // 'sm' (60px), 'md' (100px), 'lg' (160px), 'xl' (220px)
  showBubble = true,
  bubblePosition = 'top', // 'top', 'right', 'bottom'
  interactive = true,
  onClick,
}) {
  const current = MASCOT_STATES[state] || MASCOT_STATES.confident;
  const quoteText = message || current.defaultQuote;
  const subTextContent = subtext !== undefined ? subtext : current.subtext;

  const sizeDimensions = {
    sm: { img: 64, bubbleMax: 200, fontSize: '0.8rem' },
    md: { img: 96, bubbleMax: 280, fontSize: '0.88rem' },
    lg: { img: 140, bubbleMax: 340, fontSize: '0.95rem' },
    xl: { img: 200, bubbleMax: 400, fontSize: '1.05rem' },
  }[size] || { img: 96, bubbleMax: 280, fontSize: '0.88rem' };

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: bubblePosition === 'top' ? 'column' : bubblePosition === 'bottom' ? 'column-reverse' : 'row',
        alignItems: 'center',
        gap: 12,
        position: 'relative',
        userSelect: 'none',
      }}
    >
      {/* Speech Bubble */}
      {showBubble && (
        <AnimatePresence mode="wait">
          <motion.div
            key={state + quoteText}
            initial={{ opacity: 0, y: bubblePosition === 'top' ? 6 : -6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.25 }}
            style={{
              background: 'var(--bg-card)',
              border: `1.5px solid ${current.borderColor}`,
              boxShadow: 'var(--shadow-md)',
              borderRadius: 16,
              padding: '10px 16px',
              maxWidth: sizeDimensions.bubbleMax,
              backdropFilter: 'blur(12px)',
              textAlign: 'center',
              position: 'relative',
            }}
          >
            <div style={{ display: 'inline-block', fontSize: '0.7rem', fontWeight: 700, padding: '2px 8px', borderRadius: 12, background: 'var(--bg-subtle)', color: current.borderColor, marginBottom: 4 }}>
              {current.badge} · Mochi
            </div>
            <div style={{ fontSize: sizeDimensions.fontSize, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.4 }}>
              {quoteText}
            </div>
            {subTextContent && (
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 4, lineHeight: 1.3 }}>
                {subTextContent}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      )}

      {/* Mascot Character Avatar */}
      <motion.div
        whileHover={interactive ? { scale: 1.06, rotate: [0, -3, 3, 0] } : {}}
        whileTap={interactive ? { scale: 0.95 } : {}}
        onClick={onClick}
        style={{
          width: sizeDimensions.img,
          height: sizeDimensions.img,
          cursor: interactive || onClick ? 'pointer' : 'default',
          position: 'relative',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            padding: 3,
            background: `linear-gradient(135deg, ${current.borderColor}, var(--primary))`,
            boxShadow: `0 4px 20px rgba(0, 0, 0, 0.3), 0 0 16px ${current.borderColor}40`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          <img
            src={current.src}
            alt="Mochi Mascot"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              borderRadius: '50%',
              background: '#fff',
            }}
          />
        </div>

        {/* Small floating pulse indicator */}
        <span
          style={{
            position: 'absolute',
            bottom: 2,
            right: 2,
            width: 14,
            height: 14,
            borderRadius: '50%',
            background: current.borderColor,
            border: '2px solid var(--bg-base)',
            boxShadow: `0 0 8px ${current.borderColor}`,
          }}
        />
      </motion.div>
    </div>
  );
}
