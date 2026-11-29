import { useEffect, useRef, useState } from 'react';
import { AppLang, LANG_SPEECH_LOCALE, TRANSLATIONS } from '../../i18n/translations';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

interface VoicePrayerFrameProps {
  open: boolean;
  lang: AppLang;
  initialText?: string;
  onClose: () => void;
  onOfferCandle: (intentionText: string) => void;
}

export function VoicePrayerFrame({
  open,
  lang,
  initialText = '',
  onClose,
  onOfferCandle,
}: VoicePrayerFrameProps) {
  const t = TRANSLATIONS[lang];
  const [prayerText, setPrayerText] = useState(initialText);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [customNotice, setCustomNotice] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    setPrayerText(initialText);
    setCustomNotice(null);
  }, [initialText, lang]);

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Bỏ qua nếu đã dừng
      }
      recognitionRef.current = null;
    }
    setListening(false);
  };

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  useEffect(() => {
    if (!open) {
      stopListening();
      stopSpeaking();
    }
    return () => {
      stopListening();
      stopSpeaking();
    };
  }, [open]);

  const handleToggleVoiceInput = () => {
    if (listening) {
      stopListening();
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const RecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!RecognitionCtor) {
      setCustomNotice('Speech recognition unavailable in this browser; please type below.');
      return;
    }

    stopSpeaking();
    const recognition = new RecognitionCtor();
    recognition.lang = LANG_SPEECH_LOCALE[lang];
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      if (transcript.trim()) {
        setPrayerText((prev) => (prev ? `${prev.trim()} ${transcript.trim()}` : transcript.trim()));
      }
    };

    recognition.onerror = () => {
      setListening(false);
      setCustomNotice('Microphone unavailable. You can still write your prayer below.');
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
    setCustomNotice(null);
    setListening(true);
    recognition.start();
  };

  const handleSpeakBack = () => {
    const clean = prayerText.trim();
    if (!clean || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      stopSpeaking();
      return;
    }
    stopSpeaking();
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = LANG_SPEECH_LOCALE[lang];
    utterance.rate = 0.92;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  if (!open) return null;

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-amber-400/25 p-4 text-white space-y-3.5 text-xs shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
          <div>
            <h3 className="text-sm font-semibold text-amber-300">{t.frameTitle}</h3>
            <p className="text-[11px] text-white/60">{customNotice ?? t.frameHintDefault}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              stopListening();
              stopSpeaking();
              onClose();
            }}
            className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white/80"
          >
            {t.close}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleToggleVoiceInput}
            className={`px-3 py-1.5 rounded-xl font-medium transition ${
              listening
                ? 'bg-rose-500 text-white animate-pulse'
                : 'bg-white/15 hover:bg-white/25 text-amber-200'
            }`}
          >
            {listening ? t.stopSpeaking : t.speakPrayer}
          </button>

          <button
            type="button"
            onClick={handleSpeakBack}
            disabled={!prayerText.trim()}
            className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white"
          >
            {speaking ? t.stopPlayback : t.listenBack}
          </button>
        </div>

        <textarea
          rows={4}
          maxLength={240}
          value={prayerText}
          onChange={(e) => setPrayerText(e.target.value)}
          placeholder={t.framePlaceholder}
          className="w-full rounded-xl bg-white/10 border border-white/10 p-2.5 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-amber-400/50"
        />

        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              stopListening();
              stopSpeaking();
              setPrayerText('');
            }}
            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/75"
          >
            {t.clear}
          </button>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                stopListening();
                stopSpeaking();
                onClose();
              }}
              className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white"
            >
              {t.holdSilently}
            </button>
            <button
              type="button"
              onClick={() => {
                stopListening();
                stopSpeaking();
                onOfferCandle(prayerText.trim().slice(0, 120) || 'Peace and quiet grace');
              }}
              className="px-3 py-1.5 rounded-lg bg-amber-500 text-black font-semibold hover:bg-amber-400"
            >
              {t.offerWithCandle}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}