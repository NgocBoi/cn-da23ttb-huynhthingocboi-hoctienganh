import { useState, useEffect, useRef, useCallback } from 'react';
import { convertBlobToWav16k } from '../utils/audioWavEncoder';

/**
 * Custom Hook: useSpeechRecognition (STT)
 * Quản lý Web Speech Recognition kết hợp Web Audio API để đo volume / waveform sóng âm
 */
export function useSpeechRecognition({
  lang = 'en-US',
  continuous = true,
  interimResults = true,
  onResult,
  onError,
  onEnd
} = {}) {
  const [isSupported, setIsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [errorMessage, setErrorMessage] = useState(null);
  const [audioLevel, setAudioLevel] = useState(0); // 0 - 100
  const [audioWave, setAudioWave] = useState([12, 24, 18, 30, 20, 28, 16, 22]); // Default idle wave

  const recognitionRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(null);
  const isListeningRef = useRef(false);
  const isPausedRef = useRef(false);

  // Kiểm tra hỗ trợ trình duyệt
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    setIsSupported(Boolean(SpeechRecognition));
  }, []);

  // Cleanup Web Audio analyser & MediaRecorder
  const stopAudioAnalyser = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {}
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    analyserRef.current = null;
    setAudioLevel(0);
    setAudioWave([12, 18, 14, 22, 16, 20, 15, 18]);
  }, []);

  // Khởi động Web Audio analyser để lấy dữ liệu sóng âm thời gian thực & MediaRecorder
  const startAudioAnalyser = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true }
      });
      mediaStreamRef.current = stream;

      // Khởi tạo MediaRecorder để ghi âm lại âm thanh thật của người học
      try {
        if (typeof MediaRecorder !== 'undefined') {
          audioChunksRef.current = [];
          const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
            ? 'audio/webm;codecs=opus'
            : MediaRecorder.isTypeSupported('audio/webm')
            ? 'audio/webm'
            : MediaRecorder.isTypeSupported('audio/mp4')
            ? 'audio/mp4'
            : '';
          const options = mimeType ? { mimeType } : undefined;
          const recorder = new MediaRecorder(stream, options);
          recorder.ondataavailable = (event) => {
            if (event.data && event.data.size > 0) {
              audioChunksRef.current.push(event.data);
            }
          };
          recorder.start(200);
          mediaRecorderRef.current = recorder;
        }
      } catch (recErr) {
        console.warn('[useSpeechRecognition] MediaRecorder init error:', recErr);
      }

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.8;
      analyserRef.current = analyser;

      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const updateWave = () => {
        if (!analyserRef.current || isPausedRef.current || !isListeningRef.current) {
          animationFrameRef.current = requestAnimationFrame(updateWave);
          return;
        }

        analyserRef.current.getByteFrequencyData(dataArray);

        // Tính volume trung bình (0 - 100)
        let sum = 0;
        const waveBars = [];
        const step = Math.max(1, Math.floor(bufferLength / 8));

        for (let i = 0; i < 8; i++) {
          const val = dataArray[i * step] || 0;
          sum += val;
          // Scale chiều cao thanh sóng âm từ 8px đến 42px
          const scaledHeight = Math.max(8, Math.min(42, Math.round((val / 255) * 42) + 6));
          waveBars.push(scaledHeight);
        }

        const avgVolume = Math.min(100, Math.round((sum / (bufferLength * 255)) * 100 * 2.2));
        setAudioLevel(avgVolume);
        setAudioWave(waveBars);

        animationFrameRef.current = requestAnimationFrame(updateWave);
      };

      updateWave();
    } catch (err) {
      // Nếu không lấy được mic qua getUserMedia, dùng sóng âm mô phỏng
      console.warn('Microphone stream audio analyser fallback to simulated wave:', err);
    }
  }, []);

  // Khởi tạo SpeechRecognition instance
  const initRecognition = useCallback(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return null;

    const recognition = new SpeechRecognition();
    recognition.lang = lang;
    recognition.continuous = continuous;
    recognition.interimResults = interimResults;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let finalStr = '';
      let interimStr = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const item = event.results[i];
        const text = item[0].transcript;
        if (item.isFinal) {
          finalStr += (finalStr ? ' ' : '') + text;
        } else {
          interimStr += (interimStr ? ' ' : '') + text;
        }
      }

      if (finalStr) {
        setTranscript((prev) => (prev ? `${prev} ${finalStr}` : finalStr));
        if (onResult) onResult(finalStr, true);
      }
      setInterimTranscript(interimStr);
      if (interimStr && onResult) onResult(interimStr, false);
    };

    recognition.onerror = (event) => {
      // Lỗi 'aborted' xảy ra bình thường khi người dùng dừng nói, bấm nút gửi câu thoại hoặc hủy thu âm
      if (event.error === 'aborted') {
        return;
      }

      let msg = 'Đã xảy ra lỗi nhận diện giọng nói.';
      if (event.error === 'not-allowed') {
        msg = 'Trình duyệt bị từ chối quyền truy cập Micro. Hãy bật quyền Micro trong cài đặt.';
      } else if (event.error === 'no-speech') {
        msg = 'Không nhận thấy âm thanh giọng nói. Hãy nói to và rõ hơn nhé.';
      } else if (event.error === 'network') {
        msg = 'Lỗi kết nối mạng dịch vụ nhận diện giọng nói (STT).';
      } else if (event.error === 'audio-capture') {
        msg = 'Không tìm thấy micro hoặc micro đang bị ứng dụng khác chiếm dụng.';
      }
      setErrorMessage(msg);
      if (onError) onError(event);
    };

    recognition.onend = () => {
      // Nếu vẫn đang bật cờ listening mà không bị pause chủ động thì restart (cho continuous)
      if (isListeningRef.current && !isPausedRef.current && continuous) {
        try {
          recognition.start();
          return;
        } catch (e) {
          // Bỏ qua lỗi start lặp
        }
      }
      setIsListening(false);
      isListeningRef.current = false;
      stopAudioAnalyser();
      if (onEnd) onEnd();
    };

    return recognition;
  }, [lang, continuous, interimResults, onResult, onError, onEnd, stopAudioAnalyser]);

  // Bắt đầu thu âm
  const startListening = useCallback(async () => {
    setErrorMessage(null);
    if (!isSupported) {
      setErrorMessage('Trình duyệt của bạn chưa hỗ trợ Web Speech API. Vui lòng chuyển sang Chế độ Gõ chữ.');
      return;
    }

    try {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }

      const rec = initRecognition();
      if (!rec) return;

      recognitionRef.current = rec;
      rec.start();

      setIsListening(true);
      setIsPaused(false);
      isListeningRef.current = true;
      isPausedRef.current = false;

      await startAudioAnalyser();
    } catch (err) {
      console.error('Lỗi khi bắt đầu nhận diện giọng nói:', err);
      setIsListening(false);
      isListeningRef.current = false;
      setErrorMessage('Không thể khởi động micro. Vui lòng kiểm tra quyền truy cập micro.');
    }
  }, [isSupported, initRecognition, startAudioAnalyser]);

  // Dừng thu âm (giữ nguyên transcript)
  const stopListening = useCallback(() => {
    isListeningRef.current = false;
    isPausedRef.current = false;
    setIsListening(false);
    setIsPaused(false);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
    stopAudioAnalyser();
  }, [stopAudioAnalyser]);

  // Tạm dừng thu âm
  const pauseListening = useCallback(() => {
    if (!isListeningRef.current || isPausedRef.current) return;
    isPausedRef.current = true;
    setIsPaused(true);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
  }, []);

  // Tiếp tục thu âm sau khi tạm dừng
  const resumeListening = useCallback(() => {
    if (!isListeningRef.current || !isPausedRef.current) return;
    isPausedRef.current = false;
    setIsPaused(false);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (e) {}
    }
  }, []);

  // Hủy bỏ thu âm (xóa sạch transcript và chunk âm thanh hiện tại)
  const cancelListening = useCallback(() => {
    isListeningRef.current = false;
    isPausedRef.current = false;
    setIsListening(false);
    setIsPaused(false);
    setTranscript('');
    setInterimTranscript('');
    setErrorMessage(null);
    audioChunksRef.current = [];

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch (e) {}
    }
    stopAudioAnalyser();
  }, [stopAudioAnalyser]);

  // Lấy file audio Blob thu âm thật từ MediaRecorder (chuẩn hóa WAV 16kHz nếu trình duyệt hỗ trợ)
  const getAudioBlob = useCallback(() => {
    const finalizeChunks = async () => {
      if (audioChunksRef.current.length === 0) return null;
      const type = audioChunksRef.current[0]?.type || 'audio/webm';
      const rawBlob = new Blob(audioChunksRef.current, { type });
      audioChunksRef.current = [];
      return convertBlobToWav16k(rawBlob);
    };

    return new Promise((resolve) => {
      const recorder = mediaRecorderRef.current;
      if (!recorder || recorder.state === 'inactive') {
        finalizeChunks().then(resolve);
        return;
      }

      recorder.onstop = () => {
        finalizeChunks().then(resolve);
      };

      try {
        recorder.stop();
      } catch (err) {
        finalizeChunks().then(resolve);
      }
    });
  }, []);

  // Xóa đoạn chữ đã nhận diện
  const resetTranscript = useCallback(() => {
    setTranscript('');
    setInterimTranscript('');
  }, []);

  // Dọn dẹp tài nguyên khi unmount
  useEffect(() => {
    return () => {
      isListeningRef.current = false;
      isPausedRef.current = false;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }
      stopAudioAnalyser();
    };
  }, [stopAudioAnalyser]);

  // Xóa thông báo lỗi
  const clearError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  return {
    isSupported,
    isListening,
    isPaused,
    transcript,
    interimTranscript,
    fullTranscript: (transcript + (interimTranscript ? ' ' + interimTranscript : '')).trim(),
    errorMessage,
    clearError,
    audioLevel,
    audioWave,
    getAudioBlob,
    startListening,
    stopListening,
    pauseListening,
    resumeListening,
    cancelListening,
    resetTranscript,
    setTranscript
  };
}

export default useSpeechRecognition;

