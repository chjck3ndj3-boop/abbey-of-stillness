import { useEffect, useState } from 'react';
import { PRAYER_BOOK_ENTRIES, PrayerBookEntry } from '../../services/prayerBookService';
import { AppLang, LANG_SPEECH_LOCALE, TRANSLATIONS } from '../../i18n/translations';

interface PrayerBookModalProps {
  open: boolean;
  lang: AppLang;
  onClose: () => void;
  onUsePrayerInFrame: (text: string) => void;
}

export function PrayerBookModal({
  open,
  lang,
  onClose,
  onUsePrayerInFrame,
}: PrayerBookModalProps) {
  const t = TRANSLATIONS[lang];
  const [selectedId, setSelectedId] = useState<string>(PRAYER_BOOK_ENTRIES[0].id);
  const [speaking, setSpeaking] = useState(false);

  const entry: PrayerBookEntry =
    PRAYER_BOOK_ENTRIES.find((item) => item.id === selectedId) ?? PRAYER_BOOK_ENTRIES[0];

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  useEffect(() => {
    if (!open) stopSpeech();
    return () => stopSpeech();
  }, [open]);

  const handleToggleSpeak = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      stopSpeech();
      return;
    }
    stopSpeech();
    const utterance = new SpeechSynthesisUtterance(`${entry.title}. ${entry.passage}. ${entry.prayer}`);
    utterance.lang = LANG_SPEECH_LOCALE[lang];
    utterance.rate = 0.9;
    utterance.pitch = 0.96;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  if (!open) return null;

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-white/15 p-4 text-white space-y-3.5 text-xs shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
          <div>
            <h3 className="text-sm font-semibold text-amber-300">{t.bookTitle}</h3>
            <p className="text-[11px] text-white/60">{t.bookSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              onClose();
            }}
            className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white/80"
          >
            {t.close}
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PRAYER_BOOK_ENTRIES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                stopSpeech();
                setSelectedId(item.id);
              }}
              className={`px-2.5 py-1 rounded-lg transition ${
                item.id === entry.id
                  ? 'bg-amber-500 text-black font-medium'
                  : 'bg-white/10 text-white/80 hover:bg-white/20'
              }`}
            >
              {item.category}
            </button>
          ))}
        </div>

        <div className="rounded-xl bg-white/5 border border-white/10 p-3.5 space-y-2.5 max-h-60 overflow-y-auto">
          <div className="text-amber-200 font-semibold text-xs">{entry.title}</div>
          <p className="italic text-white/75 leading-relaxed">{entry.passage}</p>
          <p className="text-white/95 leading-relaxed">{entry.prayer}</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={handleToggleSpeak}
            className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-medium"
          >
            {speaking ? t.stopReading : t.readAloud}
          </button>

          <button
            type="button"
            onClick={() => {
              stopSpeech();
              onUsePrayerInFrame(entry.prayer);
              onClose();
            }}
            className="px-3 py-1.5 rounded-xl bg-amber-500 text-black font-semibold hover:bg-amber-400"
          >
            {t.openInPrayerFrame}
          </button>
        </div>
      </div>
    </div>
  );
}