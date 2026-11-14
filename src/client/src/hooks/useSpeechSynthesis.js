import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Custom Hook: useSpeechSynthesis (TTS)
 * Quản lý đọc văn bản AI, chọn giọng đọc tiếng Anh bản ngữ và chuyển đổi tốc độ phát (0.75x / 1.0x / 1.2x)
 */
export function useSpeechSynthesis({ defaultRate = 1.0, defaultPitch = 1.0 } = {}) {
  const [isSupported, setIsSupported] = useState(
    () => typeof window !== 'undefined' && 'speechSynthesis' in window
  );
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentSpeakingId, setCurrentSpeakingId] = useState(null);
  const [rate, setRate] = useState(defaultRate);
  const [pitch, setPitch] = useState(defaultPitch);
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);

  const utteranceRef = useRef(null);

  // Lấy danh sách giọng đọc tiếng Anh
  const populateVoices = useCallback(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    const availableVoices = window.speechSynthesis.getVoices();
    // Lọc các giọng tiếng Anh
    const englishVoices = availableVoices.filter(
      (v) => v.lang.startsWith('en') || v.lang.includes('US') || v.lang.includes('GB')
    );

    const voiceList = englishVoices.length > 0 ? englishVoices : availableVoices;
    setVoices(voiceList);

    // Ưu tiên chọn giọng tự nhiên: Google US English, Microsoft Jenny/Guy/Aria, Samantha
    const preferredVoice =
      voiceList.find((v) => /Google US English|Natural|Jenny|Guy|Samantha/i.test(v.name)) ||
      voiceList.find((v) => v.lang === 'en-US') ||
      voiceList[0] ||
      null;

    setSelectedVoice((prev) => prev || preferredVoice);
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setIsSupported(true);
      populateVoices();

      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = populateVoices;
      }
    }
  }, [populateVoices]);

  // Hủy đọc hiện tại
  const cancel = useCallback(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsPaused(false);
    setCurrentSpeakingId(null);
  }, []);

  // Tạm dừng đọc
  const pause = useCallback(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis && isSpeaking) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  }, [isSpeaking]);

  // Tiếp tục đọc
  const resume = useCallback(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis && isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    }
  }, [isPaused]);

  // Phát âm văn bản
  const speak = useCallback(
    ({
      id = null,
      text = '',
      speakRate = rate,
      speakPitch = pitch,
      voice = selectedVoice,
      onEnd,
      onError
    } = {}) => {
      if (!isSupported || !text) return;

      // Nếu đang đọc chính câu này thì bấm lại để tắt (toggle)
      if (isSpeaking && currentSpeakingId === id) {
        cancel();
        return;
      }

      // Hủy câu đang đọc trước đó
      cancel();

      // Loại bỏ markdown hoặc ký tự thừa trong câu thoại
      const cleanText = text.replace(/[*_#`~[\]]/g, '').trim();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'en-US';
      utterance.rate = speakRate;
      utterance.pitch = speakPitch;
      if (voice) {
        utterance.voice = voice;
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
        setIsPaused(false);
        setCurrentSpeakingId(id);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        setIsPaused(false);
        setCurrentSpeakingId(null);
        if (onEnd) onEnd();
      };

      utterance.onerror = (e) => {
        // Lỗi 'interrupted' thường do người dùng bấm dừng hoặc chuyển câu, không cần báo lỗi
        if (e.error !== 'interrupted' && e.error !== 'canceled') {
          console.error('SpeechSynthesis error:', e);
          if (onError) onError(e);
        }
        setIsSpeaking(false);
        setIsPaused(false);
        setCurrentSpeakingId(null);
      };

      utteranceRef.current = utterance;
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        window.speechSynthesis.speak(utterance);
      }
    },
    [isSupported, isSpeaking, currentSpeakingId, cancel, rate, pitch, selectedVoice]
  );

  // Đổi tốc độ đọc mặc định
  const changeRate = useCallback((newRate) => {
    setRate(newRate);
  }, []);

  // Đổi giọng đọc
  const changeVoice = useCallback((newVoice) => {
    setSelectedVoice(newVoice);
  }, []);

  // Cleanup khi unmount
  useEffect(() => {
    return () => {
      cancel();
    };
  }, [cancel]);

  return {
    isSupported,
    isSpeaking,
    isPaused,
    currentSpeakingId,
    rate,
    voices,
    selectedVoice,
    speak,
    cancel,
    pause,
    resume,
    setRate: changeRate,
    setVoice: changeVoice
  };
}

export default useSpeechSynthesis;

