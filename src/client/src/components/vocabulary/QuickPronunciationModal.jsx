import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, Volume2, Mic, Square, Loader2, Plus, Check } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis';
import { convertBlobToWav16k } from '../../utils/audioWavEncoder';
import {
  assessVocabPronunciationApi,
  createVocabularyApi
} from '../../services/vocabularyService';

export default function QuickPronunciationModal({
  isOpen,
  wordItem,
  onClose,
  onSaved
}) {
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const text = (vi, en) => (isEnMode ? en : vi);
  const tts = useSpeechSynthesis({ defaultRate: 0.94 });
  const { cancel: cancelSpeech, speak: speakText } = tts;

  const [isRecording, setIsRecording] = useState(false);
  const [isAssessing, setIsAssessing] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [savingWord, setSavingWord] = useState(false);
  const [savedLocal, setSavedLocal] = useState(false);

  const activeAudioRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const chunksRef = useRef([]);
  const timeoutRef = useRef(null);

  const stopPlayback = useCallback(() => {
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }
    cancelSpeech();
  }, [cancelSpeech]);

  const cleanupRecorder = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.onstop = null;
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    mediaRecorderRef.current = null;
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    chunksRef.current = [];
    setIsRecording(false);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      stopPlayback();
      cleanupRecorder();
      setResult(null);
      setErrorMsg('');
      setIsAssessing(false);
      setSavedLocal(false);
    } else {
      setResult(null);
      setErrorMsg('');
      setSavedLocal(Boolean(wordItem?.savedDoc));
    }
    return () => {
      stopPlayback();
      cleanupRecorder();
    };
  }, [isOpen, wordItem?.word, wordItem?.savedDoc, stopPlayback, cleanupRecorder]);

  if (!isOpen || !wordItem) return null;

  const playSample = (rate = 1.0) => {
    stopPlayback();
    if (rate === 1.0 && wordItem.audioUrl) {
      const audio = new Audio(wordItem.audioUrl);
      activeAudioRef.current = audio;
      audio.onerror = () => {
        if (activeAudioRef.current === audio) activeAudioRef.current = null;
        speakText({ id: `qp_${wordItem.word}`, text: wordItem.word, speakRate: rate });
      };
      audio.play().catch(() => {
        if (activeAudioRef.current === audio) activeAudioRef.current = null;
        speakText({ id: `qp_${wordItem.word}`, text: wordItem.word, speakRate: rate });
      });
      return;
    }
    speakText({ id: `qp_${wordItem.word}_${rate}`, text: wordItem.word, speakRate: rate });
  };

  const handleToggleRecord = async () => {
    if (isAssessing) return;

    if (isRecording) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setErrorMsg(
        text('Trình duyệt của bạn chưa hỗ trợ ghi âm micro.', 'Your browser does not support recording.')
      );
      return;
    }

    stopPlayback();
    setErrorMsg('');
    setResult(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      chunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        const mimeType = recorder.mimeType || 'audio/webm';
        const rawBlob = new Blob(chunksRef.current, { type: mimeType });
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((t) => t.stop());
          mediaStreamRef.current = null;
        }
        mediaRecorderRef.current = null;
        chunksRef.current = [];
        setIsRecording(false);

        if (!rawBlob || rawBlob.size < 200) {
          setErrorMsg(
            text('Chưa thu được giọng nói, vui lòng đọc gần micro hơn.', 'Audio too short, please try again.')
          );
          return;
        }

        setIsAssessing(true);
        try {
          const wavBlob = await convertBlobToWav16k(rawBlob);
          const res = await assessVocabPronunciationApi(wavBlob, wordItem.word);
          if (res?.azureConfigured === false) {
            setErrorMsg(
              text(
                'Hệ thống chưa cấu hình Azure Speech key để chấm phát âm chi tiết.',
                'Azure Speech pronunciation scoring is not configured on the server.'
              )
            );
            return;
          }
          if (!res?.data) {
            setErrorMsg(
              text(
                'Chưa nhận diện rõ từ này. Hãy đọc to và rõ ràng hơn rồi thử lại.',
                'Could not clearly recognize the word. Please try again.'
              )
            );
            return;
          }
          setResult(res.data);
        } catch (err) {
          setErrorMsg(
            err?.response?.data?.message ||
              text('Không thể chấm điểm phát âm lúc này.', 'Could not score pronunciation right now.')
          );
        } finally {
          setIsAssessing(false);
        }
      };

      recorder.start();
      setIsRecording(true);

      timeoutRef.current = setTimeout(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
          mediaRecorderRef.current.stop();
        }
      }, 4500);
    } catch {
      setErrorMsg(
        text('Không thể truy cập micro. Hãy cấp quyền micro cho trình duyệt.', 'Microphone access denied.')
      );
      cleanupRecorder();
    }
  };

  const handleSaveToNotebook = async () => {
    if (savingWord || savedLocal) return;
    setSavingWord(true);
    try {
      await createVocabularyApi({
        word: wordItem.word,
        phonetic: wordItem.phonetic || '',
        partOfSpeech: wordItem.pos || wordItem.partOfSpeech || '',
        meaning: wordItem.meaningVi || wordItem.meaning || wordItem.word,
        exampleSentence: wordItem.example || wordItem.spokenSentence || '',
        exampleTranslation: wordItem.exampleTranslation || '',
        audioUrl: wordItem.audioUrl || '',
        sourceType: 'custom'
      });
      setSavedLocal(true);
      if (onSaved) await onSaved();
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message ||
          text('Không thể lưu từ vào sổ tay.', 'Could not save word to notebook.')
      );
    } finally {
      setSavingWord(false);
    }
  };

  const latestScore =
    typeof wordItem.accuracyScore === 'number' ? wordItem.accuracyScore : null;
  const displayScore = result
    ? result.accuracyScore ?? result.pronScore ?? 0
    : latestScore;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-5 shadow-2xl space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-[11px] font-bold">
              {text('Luyện phát âm nhanh', 'Quick Pronunciation Drill')}
            </span>
            <h3 className="text-2xl font-black text-gray-900 dark:text-white mt-1 break-words">
              {wordItem.word}
            </h3>
            <div className="flex items-center gap-2 flex-wrap mt-0.5">
              {wordItem.phonetic && (
                <span className="text-xs font-mono text-gray-400">{wordItem.phonetic}</span>
              )}
              {typeof displayScore === 'number' && (
                <span
                  className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold ${
                    displayScore >= 80
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                      : displayScore >= 60
                      ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                      : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {result ? text('Điểm mới:', 'New score:') : text('Điểm gần nhất:', 'Last score:')}{' '}
                  {displayScore}/100
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200/80 dark:border-gray-700 space-y-1.5">
          <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
            {wordItem.meaningVi || wordItem.savedDoc?.meaning || wordItem.word}
          </p>
          {wordItem.spokenSentence && (
            <p className="text-xs text-gray-500 dark:text-gray-400 italic">
              &ldquo;{wordItem.spokenSentence}&rdquo;
            </p>
          )}
        </div>

        {/* Nghe mẫu chuẩn / chậm */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => playSample(1.0)}
            className="py-2.5 px-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-emerald-500 text-xs font-bold text-gray-800 dark:text-gray-200 flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Volume2 className="w-4 h-4 text-emerald-600" />
            <span>{text('Nghe chuẩn (1.0x)', 'Listen (1.0x)')}</span>
          </button>

          <button
            type="button"
            onClick={() => playSample(0.7)}
            className="py-2.5 px-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-emerald-500 text-xs font-bold text-gray-800 dark:text-gray-200 flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Volume2 className="w-4 h-4 text-amber-600" />
            <span>{text('Nghe chậm (0.7x)', 'Slow (0.7x)')}</span>
          </button>
        </div>

        {/* Nút ghi âm chấm Azure */}
        <div className="space-y-2.5">
          <button
            type="button"
            disabled={isAssessing}
            onClick={handleToggleRecord}
            className={`w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 ${
              isRecording
                ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
            }`}
          >
            {isAssessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{text('Đang chấm phát âm Azure...', 'Scoring with Azure...')}</span>
              </>
            ) : isRecording ? (
              <>
                <Square className="w-4 h-4 fill-current" />
                <span>{text('Dừng ghi âm để chấm điểm', 'Stop & Score')}</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                <span>{text('Đọc lại & chấm điểm Azure', 'Record & Score')}</span>
              </>
            )}
          </button>

          {errorMsg && (
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 text-center">
              {errorMsg}
            </p>
          )}

          {result && (
            <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/50 space-y-2 text-xs animate-fadeIn">
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-700 dark:text-gray-200">
                  {text('Kết quả chấm Azure:', 'Azure Result:')}
                </span>
                <span className="font-black text-emerald-700 dark:text-emerald-300">
                  {result.accuracyScore ?? result.pronScore ?? 0}/100 ·{' '}
                  {(result.accuracyScore ?? result.pronScore ?? 0) >= 80
                    ? text('Phát âm chuẩn!', 'Great!')
                    : (result.accuracyScore ?? result.pronScore ?? 0) >= 60
                    ? text('Khá tốt, đọc rõ hơn chút nữa', 'Good, keep practicing')
                    : text('Cần luyện thêm', 'Needs practice')}
                </span>
              </div>

              {Array.isArray(result.words) && result.words.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {result.words.map((pw, idx) => (
                    <span
                      key={`${pw.word}_${idx}`}
                      className="px-2 py-0.5 rounded-md bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-[11px] font-bold text-gray-700 dark:text-gray-200"
                    >
                      {pw.word} ({pw.accuracyScore ?? 0})
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-2 border-t border-gray-100 dark:border-gray-700/80 flex items-center justify-between gap-2">
          {!savedLocal ? (
            <button
              type="button"
              disabled={savingWord}
              onClick={handleSaveToNotebook}
              className="px-3 py-1.5 rounded-xl border border-emerald-600/50 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{savingWord ? text('Đang lưu...', 'Saving...') : text('Lưu vào sổ từ', 'Save to notebook')}</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <Check className="w-3.5 h-3.5" />
              <span>{text('Đã có trong sổ từ', 'In your notebook')}</span>
            </span>
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-gray-100 dark:bg-gray-700 text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 cursor-pointer"
          >
            {text('Đóng', 'Close')}
          </button>
        </div>
      </div>
    </div>
  );
}
