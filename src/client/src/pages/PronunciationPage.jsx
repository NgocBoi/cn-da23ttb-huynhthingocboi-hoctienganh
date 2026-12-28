import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Volume2, ExternalLink } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import useSpeechSynthesis from '../hooks/useSpeechSynthesis';

const VOWELS = [
  {
    id: 'v_aa',
    symbol: 'ɑ',
    word: 'hot',
    phoneticCue: 'ah',
    tipVi: 'Mở rộng miệng theo chiều dọc, hạ thấp lưỡi khi phát âm /ɑ/.',
    tipEn: 'Open your mouth wide vertically and drop your tongue low for /ɑ/.',
    moreWords: ['hot', 'stop', 'clock', 'lot']
  },
  {
    id: 'v_ae',
    symbol: 'æ',
    word: 'cat',
    phoneticCue: 'aa',
    tipVi: 'Mở miệng rộng ngang như sắp cười và hạ hàm dưới xuống cho âm /æ/.',
    tipEn: 'Spread your lips slightly like a smile and drop your jaw for /æ/.',
    moreWords: ['cat', 'map', 'happy', 'bag']
  },
  {
    id: 'v_ah',
    symbol: 'ʌ',
    word: 'but',
    phoneticCue: 'uh',
    tipVi: 'Thả lỏng môi và lưỡi ở vị trí giữa, phát âm ngắn và dứt khoát /ʌ/.',
    tipEn: 'Keep your lips and tongue relaxed in the center for a short, crisp /ʌ/.',
    moreWords: ['but', 'cup', 'love', 'bus']
  },
  {
    id: 'v_eh',
    symbol: 'ɛ',
    word: 'bed',
    phoneticCue: 'eh',
    tipVi: 'Mở miệng vừa phải, đầu lưỡi chạm nhẹ răng dưới, phát âm ngắn /ɛ/.',
    tipEn: 'Relax your mouth slightly open with the tongue mid-front for short /ɛ/.',
    moreWords: ['bed', 'red', 'pen', 'head']
  },
  {
    id: 'v_ei',
    symbol: 'eɪ',
    word: 'say',
    phoneticCue: 'ay',
    tipVi: 'Nguyên âm đôi: bắt đầu từ /e/ rồi lướt nhẹ lên /ɪ/ khi khép nhẹ miệng.',
    tipEn: 'Diphthong: start cleanly at /e/ and glide smoothly up toward /ɪ/.',
    moreWords: ['say', 'day', 'make', 'train']
  },
  {
    id: 'v_er',
    symbol: 'ɝ',
    word: 'bird',
    phoneticCue: 'er',
    tipVi: 'Chu nhẹ môi, cuộn đầu lưỡi hơi cong lên (không chạm vòm miệng) cho âm /ɝ/.',
    tipEn: 'Round your lips lightly and curl the tongue tip back without touching the roof.',
    moreWords: ['bird', 'work', 'learn', 'first']
  },
  {
    id: 'v_ih',
    symbol: 'ɪ',
    word: 'ship',
    phoneticCue: 'ih',
    tipVi: 'Âm /ɪ/ ngắn và thả lỏng hơn /i/, không kéo dài môi sang hai bên.',
    tipEn: 'Keep /ɪ/ short and relaxed; do not stretch your lips like /i/.',
    moreWords: ['ship', 'sit', 'milk', 'ticket']
  },
  {
    id: 'v_iy',
    symbol: 'i',
    word: 'sheep',
    phoneticCue: 'ee',
    tipVi: 'Kéo nhẹ khóe miệng sang hai bên, nâng thân lưỡi cao và kéo dài nhẹ âm /i/.',
    tipEn: 'Spread your lips gently into a smile, raise the tongue high, and hold /i/ slightly.',
    moreWords: ['sheep', 'see', 'tea', 'please']
  },
  {
    id: 'v_ax',
    symbol: 'ə',
    word: 'about',
    phoneticCue: 'uh',
    tipVi: 'Âm schwa /ə/: âm yếu nhất tiếng Anh, thả lỏng hoàn toàn và đọc rất nhẹ.',
    tipEn: 'Schwa /ə/: keep mouth completely relaxed for a soft, unstressed sound.',
    moreWords: ['about', 'sofa', 'today', 'banana']
  },
  {
    id: 'v_ow',
    symbol: 'oʊ',
    word: 'boat',
    phoneticCue: 'oh',
    tipVi: 'Nguyên âm đôi: mở từ /o/ rồi thu tròn môi dần về âm /ʊ/.',
    tipEn: 'Diphthong: start with /o/ and round your lips inward toward /ʊ/.',
    moreWords: ['boat', 'go', 'home', 'phone']
  },
  {
    id: 'v_uh',
    symbol: 'ʊ',
    word: 'foot',
    phoneticCue: 'oo',
    tipVi: 'Thu môi hơi tròn nhưng thả lỏng, phát âm nhanh và ngắn /ʊ/.',
    tipEn: 'Loosely round your lips and pronounce /ʊ/ short and relaxed.',
    moreWords: ['foot', 'book', 'good', 'look']
  },
  {
    id: 'v_uw',
    symbol: 'u',
    word: 'food',
    phoneticCue: 'oo',
    tipVi: 'Chu tròn môi rõ ràng ra phía trước và kéo hơi dài âm /u/.',
    tipEn: 'Push your lips into a tight, small circle and hold the /u/ sound smoothly.',
    moreWords: ['food', 'moon', 'blue', 'room']
  },
  {
    id: 'v_aw',
    symbol: 'aʊ',
    word: 'cow',
    phoneticCue: 'ow',
    tipVi: 'Bắt đầu bằng miệng mở rộng /a/, sau đó thu tròn môi dần sang /ʊ/.',
    tipEn: 'Open wide for /a/, then glide smoothly as your lips round into /ʊ/.',
    moreWords: ['cow', 'now', 'house', 'down']
  },
  {
    id: 'v_ay',
    symbol: 'aɪ',
    word: 'time',
    phoneticCue: 'eye',
    tipVi: 'Mở miệng rõ âm /a/ rồi nâng lưỡi lướt nhanh lên âm /ɪ/.',
    tipEn: 'Start open on /a/ and glide upward clearly toward /ɪ/.',
    moreWords: ['time', 'hi', 'price', 'flight']
  },
  {
    id: 'v_oy',
    symbol: 'ɔɪ',
    word: 'boy',
    phoneticCue: 'oy',
    tipVi: 'Tròn môi với âm /ɔ/ rồi kéo khóe miệng nhẹ sang âm /ɪ/.',
    tipEn: 'Start with rounded /ɔ/, then relax and glide smoothly to /ɪ/.',
    moreWords: ['boy', 'toy', 'enjoy', 'voice']
  }
];

const CONSONANTS = [
  {
    id: 'c_b',
    symbol: 'b',
    word: 'book',
    phoneticCue: 'buh',
    tipVi: 'Mím hai môi rồi bật nhẹ hơi ra kèm rung dây thanh quản (âm hữu thanh).',
    tipEn: 'Press both lips together and release with voice vibration for /b/.',
    moreWords: ['book', 'bag', 'bus', 'table']
  },
  {
    id: 'c_ch',
    symbol: 'tʃ',
    word: 'chair',
    phoneticCue: 'chuh',
    tipVi: 'Chu nhẹ môi, đặt đầu lưỡi chạm lợi trên rồi bật mạnh luồng hơi vô thanh.',
    tipEn: 'Round lips slightly, press tongue behind upper teeth, and release a crisp puff.',
    moreWords: ['chair', 'check', 'lunch', 'watch']
  },
  {
    id: 'c_d',
    symbol: 'd',
    word: 'day',
    phoneticCue: 'duh',
    tipVi: 'Chạm đầu lưỡi vào nướu trên rồi bật xuống, có rung cổ họng.',
    tipEn: 'Tap the tongue tip firmly against the ridge behind upper teeth with voice.',
    moreWords: ['day', 'door', 'card', 'ready']
  },
  {
    id: 'c_f',
    symbol: 'f',
    word: 'fish',
    phoneticCue: 'fuh',
    tipVi: 'Đặt nhẹ răng trên lên môi dưới và thổi luồng hơi đều (không rung thanh quản).',
    tipEn: 'Rest upper teeth gently on your lower lip and blow air cleanly without voice.',
    moreWords: ['fish', 'food', 'coffee', 'left']
  },
  {
    id: 'c_g',
    symbol: 'g',
    word: 'go',
    phoneticCue: 'guh',
    tipVi: 'Nâng cuống lưỡi chạm vòm mềm rồi bật nhẹ kèm rung thanh quản.',
    tipEn: 'Raise the back of the tongue against the soft palate and release with voice.',
    moreWords: ['go', 'good', 'gate', 'bag']
  },
  {
    id: 'c_h',
    symbol: 'h',
    word: 'home',
    phoneticCue: 'huh',
    tipVi: 'Mở miệng tự nhiên và đẩy nhẹ luồng hơi từ cổ họng ra ngoài.',
    tipEn: 'Keep your mouth open for the next vowel and breathe out a soft /h/.',
    moreWords: ['home', 'hot', 'hello', 'help']
  },
  {
    id: 'c_jh',
    symbol: 'dʒ',
    word: 'job',
    phoneticCue: 'juh',
    tipVi: 'Khẩu hình giống âm /tʃ/ nhưng bật ra kèm độ rung cổ họng rõ ràng.',
    tipEn: 'Same lip/tongue position as /tʃ/, but add vocal cord vibration.',
    moreWords: ['job', 'juice', 'jacket', 'page']
  },
  {
    id: 'c_k',
    symbol: 'k',
    word: 'key',
    phoneticCue: 'kuh',
    tipVi: 'Nâng phần sau lưỡi chạm vòm mềm và bật hơi mạnh, không rung cổ họng.',
    tipEn: 'Lift the back of your tongue to block air briefly, then release a voiceless puff.',
    moreWords: ['key', 'cup', 'cake', 'check']
  },
  {
    id: 'c_l',
    symbol: 'l',
    word: 'lion',
    phoneticCue: 'luh',
    tipVi: 'Chạm đầu lưỡi vào nướu trên để luồng hơi đi qua hai bên cạnh lưỡi.',
    tipEn: 'Press the tongue tip cleanly to the ridge behind upper teeth with voice.',
    moreWords: ['lion', 'latte', 'left', 'hotel']
  },
  {
    id: 'c_m',
    symbol: 'm',
    word: 'moon',
    phoneticCue: 'muh',
    tipVi: 'Khép kín hai môi và đẩy âm vang nhẹ qua mũi.',
    tipEn: 'Close both lips gently and let the voiced sound resonate through your nose.',
    moreWords: ['moon', 'milk', 'menu', 'room']
  },
  {
    id: 'c_n',
    symbol: 'n',
    word: 'nose',
    phoneticCue: 'nuh',
    tipVi: 'Chạm đầu lưỡi lên lợi trên và đẩy âm mũi hữu thanh.',
    tipEn: 'Place tongue tip behind upper teeth and hum the voiced sound through your nose.',
    moreWords: ['nose', 'nice', 'name', 'train']
  },
  {
    id: 'c_ng',
    symbol: 'ŋ',
    word: 'sing',
    phoneticCue: 'ung',
    tipVi: 'Nâng cuống lưỡi chạm vòm mềm để âm vang qua mũi, không bật âm /g/ ở cuối.',
    tipEn: 'Lift back of tongue to let voiced air flow through your nose without a hard /g/.',
    moreWords: ['sing', 'long', 'morning', 'eating']
  },
  {
    id: 'c_p',
    symbol: 'p',
    word: 'pig',
    phoneticCue: 'puh',
    tipVi: 'Mím chặt hai môi rồi bật hơi mạnh vô thanh, không rung cổ họng.',
    tipEn: 'Close lips tightly and release a crisp puff of voiceless air.',
    moreWords: ['pig', 'pay', 'please', 'passport']
  },
  {
    id: 'c_r',
    symbol: 'ɹ',
    word: 'red',
    phoneticCue: 'ruh',
    tipVi: 'Cuộn nhẹ đầu lưỡi vào trong (không chạm vòm miệng) và hơi tròn môi.',
    tipEn: 'Curl the tongue tip slightly back without touching the roof and round lips gently.',
    moreWords: ['red', 'right', 'room', 'receipt']
  },
  {
    id: 'c_s',
    symbol: 's',
    word: 'see',
    phoneticCue: 'suh',
    tipVi: 'Khép nhẹ hai hàm răng, đẩy hơi xì sắc nét qua kẽ lưỡi, không rung thanh quản.',
    tipEn: 'Bring teeth close together and hiss air cleanly without vocal vibration.',
    moreWords: ['see', 'seat', 'sorry', 'bus']
  },
  {
    id: 'c_zh',
    symbol: 'ʒ',
    word: 'measure',
    phoneticCue: 'zhuh',
    tipVi: 'Chu nhẹ môi giống âm /ʃ/ nhưng giữ luồng hơi đi kèm rung cổ họng.',
    tipEn: 'Round lips slightly like /ʃ/ while sustaining vocal cord vibration.',
    moreWords: ['measure', 'decision', 'usually', 'television']
  },
  {
    id: 'c_sh',
    symbol: 'ʃ',
    word: 'shoe',
    phoneticCue: 'shuh',
    tipVi: 'Chu tròn môi về phía trước và thổi luồng hơi dài nhẹ như tiếng "suỵt".',
    tipEn: 'Push lips gently forward and blow a smooth, soft voiceless air stream.',
    moreWords: ['shoe', 'ship', 'cash', 'English']
  },
  {
    id: 'c_t',
    symbol: 't',
    word: 'time',
    phoneticCue: 'tuh',
    tipVi: 'Đặt đầu lưỡi vào nướu trên rồi bật hơi dứt khoát, không rung cổ họng.',
    tipEn: 'Press tongue tip behind upper teeth and release a crisp voiceless burst.',
    moreWords: ['time', 'tea', 'ticket', 'wait']
  },
  {
    id: 'c_dh',
    symbol: 'ð',
    word: 'then',
    phoneticCue: 'thuh',
    tipVi: 'Đặt nhẹ đầu lưỡi giữa hai hàm răng rồi đẩy hơi kèm rung dây thanh quản.',
    tipEn: 'Rest tongue tip gently between teeth and voice a smooth sound.',
    moreWords: ['then', 'this', 'there', 'weather']
  },
  {
    id: 'c_th',
    symbol: 'θ',
    word: 'think',
    phoneticCue: 'thuh',
    tipVi: 'Đặt nhẹ đầu lưỡi giữa hai hàm răng và thổi hơi êm ra ngoài (không rung thanh quản).',
    tipEn: 'Place tongue tip lightly between teeth and blow steady voiceless air.',
    moreWords: ['think', 'thanks', 'three', 'bath']
  },
  {
    id: 'c_v',
    symbol: 'v',
    word: 'very',
    phoneticCue: 'vuh',
    tipVi: 'Chạm nhẹ răng trên lên môi dưới giống /f/, nhưng phải rung cổ họng.',
    tipEn: 'Rest upper teeth gently on lower lip and vibrate your vocal cords.',
    moreWords: ['very', 'visit', 'love', 'five']
  },
  {
    id: 'c_w',
    symbol: 'w',
    word: 'water',
    phoneticCue: 'wuh',
    tipVi: 'Chu tròn môi nhỏ như sắp huýt sáo rồi mở nhanh sang nguyên âm sau.',
    tipEn: 'Purse lips into a tight small circle, then glide quickly into the vowel.',
    moreWords: ['water', 'wait', 'window', 'work']
  },
  {
    id: 'c_y',
    symbol: 'j',
    word: 'you',
    phoneticCue: 'yuh',
    tipVi: 'Nâng giữa lưỡi sát vòm cứng rồi lướt nhanh sang nguyên âm kế tiếp.',
    tipEn: 'Raise the middle tongue close to the roof and glide smoothly into the vowel.',
    moreWords: ['you', 'yes', 'yellow', 'yesterday']
  },
  {
    id: 'c_z',
    symbol: 'z',
    word: 'zoo',
    phoneticCue: 'zuh',
    tipVi: 'Khẩu hình giống âm /s/ nhưng giữ cổ họng rung đều như tiếng ong bay.',
    tipEn: 'Same tongue position as /s/, but add a continuous buzzing voice.',
    moreWords: ['zoo', 'zero', 'size', 'please']
  }
];

const PHONEME_YOUTUBE_IDS = {
  // 15 Vowels (American English — Sounds American)
  v_aa: 'R5CY1UniS68',
  v_ae: 'mynucZiy-Ug',
  v_ah: 'X1utTZqC3AI',
  v_eh: 'OLG3cCLcNiI',
  v_ei: '0RXzfRcjk-s',
  v_er: '6ppOrwjvslc',
  v_ih: 'Ok_HG-0lNCA',
  v_iy: 'PIu5WDIco0I',
  v_ax: 'm1mDSUSwNls',
  v_ow: '4kPJLHiiGdU',
  v_uh: 'moLTR-dLQQY',
  v_uw: 'lkM6CKBM2ns',
  v_aw: '-V690OA75bA',
  v_ay: '8uD-GuuSgyk',
  v_oy: 'ZfjPBN22mK8',
  // 24 Consonants (American English — Sounds American)
  c_b: 'LbCOXRz7Uf8',
  c_ch: 'WoyI_omRpcw',
  c_d: 'N73xPe0x79g',
  c_f: '05f62-73nrY',
  c_g: 'vP5XKYvxe0Q',
  c_h: 'dV6At0g4n78',
  c_jh: 'zJJ3hhHtjtI',
  c_k: 'zxrveu6yu6E',
  c_l: 'JamM8TgB_AA',
  c_m: 'tkiN8BsBEfA',
  c_n: '1eyr7O4TFmI',
  c_ng: '5xVq8T88oJw',
  c_p: 'V_n_rUKQSew',
  c_r: 'q5a2-KuHkBU',
  c_s: '6hWPXaPXrnQ',
  c_zh: 'k8ImSmVOSVA',
  c_sh: 'wINb4HFguck',
  c_t: 'mLlotV_0dRI',
  c_dh: 'EZb_EWVCUoE',
  c_th: 'qC0l6GQZtM4',
  c_v: 'U5Oro6v0klg',
  c_w: 'nMB5mX_PGHQ',
  c_y: '1G8SCotE2yg',
  c_z: 'ky7Jh9Bbjts'
};

function PhonemeGridSection({ title, items, selectedId, playingId, onSelectItem }) {
  return (
    <section className="space-y-4">
      {/* Tiêu đề chính giữa kèm đường kẻ hai bên */}
      <div className="flex items-center gap-4">
        <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700/80" />
        <h2 className="text-base sm:text-lg font-extrabold text-gray-900 dark:text-white tracking-tight shrink-0">
          {title}
        </h2>
        <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700/80" />
      </div>

      {/* Lưới thẻ âm gọn 3–4 cột */}
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
        {items.map((item) => {
          const isSelected = selectedId === item.id;
          const isPlaying = playingId === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectItem(item)}
              aria-label={`${item.symbol} - ${item.word}`}
              className={`group rounded-2xl border-2 px-2.5 py-3 flex flex-col items-center justify-center text-center transition-all duration-150 cursor-pointer select-none ${
                isPlaying
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 ring-4 ring-emerald-500/15 scale-[0.98]'
                  : isSelected
                  ? 'bg-emerald-50/70 dark:bg-gray-800 border-emerald-500 shadow-sm'
                  : 'bg-white dark:bg-gray-800/90 border-gray-200 dark:border-gray-700/90 hover:border-emerald-400 dark:hover:border-emerald-500/70 hover:shadow-sm active:scale-[0.98]'
              }`}
            >
              <span className="text-lg sm:text-xl font-extrabold text-gray-900 dark:text-white leading-tight font-sans">
                {item.symbol}
              </span>
              <span className="mt-0.5 text-xs font-medium text-gray-500 dark:text-gray-400 truncate max-w-full">
                {item.word}
              </span>
              <span
                className={`mt-2 h-1.5 w-8 sm:w-10 rounded-full transition-colors ${
                  isPlaying || isSelected
                    ? 'bg-emerald-500 dark:bg-emerald-400'
                    : 'bg-gray-200 dark:bg-gray-700 group-hover:bg-emerald-300 dark:group-hover:bg-emerald-700'
                }`}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default function PronunciationPage() {
  const { language } = useLanguage();
  const isEnMode = language === 'en';
  const tts = useSpeechSynthesis({ defaultRate: 0.85 });

  const [selectedSound, setSelectedSound] = useState(VOWELS[0]);
  const [playingId, setPlayingId] = useState(null);
  const [speakRate] = useState(0.85);

  const audioRef = useRef(null);
  const fallbackTimerRef = useRef(null);
  const playbackTokenRef = useRef(0);
  const ttsRef = useRef(tts);
  ttsRef.current = tts;

  const stopActiveAudio = useCallback(() => {
    playbackTokenRef.current += 1;
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current = null;
    }
    ttsRef.current?.cancel();
  }, []);

  useEffect(() => {
    return () => {
      stopActiveAudio();
    };
  }, [stopActiveAudio]);

  const playSingleWord = useCallback(
    (itemId, word) => {
      const currentTts = ttsRef.current;
      if (!currentTts?.isSupported || !word) return;
      stopActiveAudio();
      const token = playbackTokenRef.current;
      setPlayingId(itemId);
      currentTts.speak({
        id: `${itemId}_${token}`,
        text: word,
        speakRate,
        onEnd: () => {
          if (playbackTokenRef.current === token) {
            setPlayingId((prev) => (prev === itemId ? null : prev));
          }
        },
        onError: () => {
          if (playbackTokenRef.current === token) {
            setPlayingId((prev) => (prev === itemId ? null : prev));
          }
        }
      });
    },
    [speakRate, stopActiveAudio]
  );

  const playFallbackSequence = useCallback(
    (item, token) => {
      const currentTts = ttsRef.current;
      if (!currentTts?.isSupported || playbackTokenRef.current !== token) {
        setPlayingId((prev) => (prev === item.id ? null : prev));
        return;
      }

      const cueText = item.phoneticCue || item.word;
      currentTts.speak({
        id: `${item.id}_cue_${token}`,
        text: cueText,
        speakRate: Math.max(0.75, speakRate - 0.05),
        onEnd: () => {
          if (playbackTokenRef.current !== token) return;
          fallbackTimerRef.current = setTimeout(() => {
            if (playbackTokenRef.current !== token) return;
            ttsRef.current?.speak({
              id: `${item.id}_word_${token}`,
              text: item.word,
              speakRate,
              onEnd: () => {
                if (playbackTokenRef.current === token) {
                  setPlayingId((prev) => (prev === item.id ? null : prev));
                }
              },
              onError: () => {
                if (playbackTokenRef.current === token) {
                  setPlayingId((prev) => (prev === item.id ? null : prev));
                }
              }
            });
          }, 220);
        },
        onError: () => {
          if (playbackTokenRef.current === token) {
            setPlayingId((prev) => (prev === item.id ? null : prev));
          }
        }
      });
    },
    [speakRate]
  );

  const playPhonemeWithWord = useCallback(
    (item) => {
      if (!item?.id) return;
      stopActiveAudio();
      const token = playbackTokenRef.current;
      setPlayingId(item.id);

      const audio = new Audio(`/api/pronunciation/audio/${encodeURIComponent(item.id)}`);
      audio.playbackRate = speakRate;
      audioRef.current = audio;

      let fallbackTriggered = false;
      const triggerFallback = () => {
        if (fallbackTriggered || playbackTokenRef.current !== token) return;
        fallbackTriggered = true;
        playFallbackSequence(item, token);
      };

      audio.onended = () => {
        if (playbackTokenRef.current === token) {
          setPlayingId((prev) => (prev === item.id ? null : prev));
        }
      };

      audio.onerror = triggerFallback;

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(triggerFallback);
      }
    },
    [stopActiveAudio, speakRate, playFallbackSequence]
  );

  const handleSelectPhoneme = useCallback(
    (item) => {
      setSelectedSound(item);
      playPhonemeWithWord(item);
    },
    [playPhonemeWithWord]
  );

  const activeSound = selectedSound || VOWELS[0];
  const activeYoutubeId = activeSound ? PHONEME_YOUTUBE_IDS[activeSound.id] : '';

  return (
    <div className="max-w-7xl mx-auto space-y-5 pb-12 animate-fadeIn">
      {/* Đầu trang */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
            {isEnMode ? 'Pronunciation' : 'Phát âm'}
          </h1>
        </div>
      </div>

      {/* Bố cục chia 2 phần: Bên trái là thẻ IPA, Bên phải là khung Video + Hướng dẫn khẩu hình */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* PHẦN 1 (TRÁI): DANH SÁCH THẺ ÂM IPA */}
        <div className="lg:col-span-7 space-y-6 order-2 lg:order-1">
          <PhonemeGridSection
            title={isEnMode ? 'Vowels' : 'Nguyên âm'}
            items={VOWELS}
            selectedId={activeSound?.id}
            playingId={playingId}
            onSelectItem={handleSelectPhoneme}
          />

          <PhonemeGridSection
            title={isEnMode ? 'Consonants' : 'Phụ âm'}
            items={CONSONANTS}
            selectedId={activeSound?.id}
            playingId={playingId}
            onSelectItem={handleSelectPhoneme}
          />
        </div>

        {/* PHẦN 2 (PHẢI): VIDEO HƯỚNG DẪN KHẨU HÌNH + NGHE MẪU & TỪ LUYỆN THÊM */}
        <aside className="lg:col-span-5 lg:sticky lg:top-20 lg:mt-11 order-1 lg:order-2">
          <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 shadow-sm overflow-hidden">
            {/* Khung Video YouTube Embed 16:9 */}
            {activeYoutubeId && (
              <div className="relative w-full aspect-video bg-black">
                <iframe
                  key={activeYoutubeId}
                  src={`https://www.youtube-nocookie.com/embed/${activeYoutubeId}?rel=0&modestbranding=1`}
                  title={`Pronunciation guide for /${activeSound.symbol}/ (${activeSound.word})`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full border-0"
                />
              </div>
            )}

            {/* Thông tin âm + Mẹo đặt khẩu hình & từ luyện thêm */}
            <div className="p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-lg font-black text-gray-900 dark:text-white">
                    /{activeSound.symbol}/
                  </span>
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 truncate">
                    &ldquo;{activeSound.word}&rdquo;
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => playPhonemeWithWord(activeSound)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 cursor-pointer ${
                    playingId === activeSound.id
                      ? 'bg-emerald-600 text-white'
                      : 'bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100'
                  }`}
                  title={isEnMode ? 'Listen' : 'Nghe lại'}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{isEnMode ? 'Listen' : 'Nghe mẫu'}</span>
                </button>
              </div>

              <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
                {isEnMode ? activeSound.tipEn : activeSound.tipVi}
              </p>

              {Array.isArray(activeSound.moreWords) && activeSound.moreWords.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold text-gray-500 dark:text-gray-400">
                    {isEnMode ? 'Practice words:' : 'Từ luyện thêm:'}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {activeSound.moreWords.map((w) => {
                      const chipId = `${activeSound.id}_${w}`;
                      const isChipPlaying = playingId === chipId;
                      return (
                        <button
                          key={w}
                          type="button"
                          onClick={() => playSingleWord(chipId, w)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-semibold transition cursor-pointer ${
                            isChipPlaying
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 text-emerald-700 dark:text-emerald-300'
                              : 'bg-gray-50 dark:bg-gray-900/60 border-gray-200 dark:border-gray-700 hover:border-emerald-400 text-gray-700 dark:text-gray-200'
                          }`}
                        >
                          <Volume2 className="w-3 h-3 text-emerald-500" />
                          <span>{w}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeYoutubeId && (
                <div className="flex items-center justify-between gap-2 text-[11px] text-gray-500 dark:text-gray-400 pt-2.5 border-t border-gray-100 dark:border-gray-700/80">
                  <span>
                    {isEnMode ? 'Source: Sounds American (YouTube)' : 'Nguồn: Sounds American (YouTube)'}
                  </span>
                  <a
                    href={`https://www.youtube.com/watch?v=${activeYoutubeId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
                  >
                    <span>{isEnMode ? 'Open on YouTube' : 'Mở trên YouTube'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
