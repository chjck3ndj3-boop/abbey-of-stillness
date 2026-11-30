import { useEffect, useState } from 'react';
import { LiturgySession } from '../../types/game';
import { LITURGY_SESSIONS } from '../../services/liturgyService';
import { localizeLiturgyStage } from '../../services/liturgyService';
import { TRANSLATIONS, AppLang } from '../../i18n/translations';

interface LiturgySchedulePanelProps {
  lang?: AppLang;
  activeSession: LiturgySession | null;
  onStartSession: (session: LiturgySession) => void;
  onStopSession: () => void;
}

export function LiturgySchedulePanel({
  lang = 'vi',
  activeSession,
  onStartSession,
  onStopSession,
}: LiturgySchedulePanelProps) {
  const t = TRANSLATIONS[lang];
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    if (!activeSession) {
      setStageIndex(0);
      return;
    }
    setStageIndex(0);
    const interval = window.setInterval(() => {
      setStageIndex((prev) => (prev + 1) % activeSession.stages.length);
    }, 25000);

    return () => window.clearInterval(interval);
  }, [activeSession]);

  return (
    <div className="rounded-xl bg-black/60 p-3 text-white backdrop-blur-md text-xs w-72 max-w-full space-y-2.5">
      <div className="flex items-center justify-between font-semibold">
        <span>{t.dailyHours}</span>
        {activeSession && (
          <button
            type="button"
            onClick={onStopSession}
            className="px-2 py-0.5 rounded bg-amber-500/30 hover:bg-amber-500/45 text-amber-200"
          >
            {t.leave}
          </button>
        )}
      </div>

      {activeSession ? (
        <div className="rounded-lg bg-white/10 p-2.5 space-y-1.5">
          <div className="text-amber-300 font-medium">{activeSession.title}</div>
          <div className="text-white/75 text-[11px]">
            {t.step} {stageIndex + 1}/{activeSession.stages.length}:{' '}
            <span className="text-white font-medium">{localizeLiturgyStage(activeSession.stages[stageIndex], lang)}</span>
          </div>
          <div className="flex gap-1 pt-1">
            {activeSession.stages.map((_, idx) => (
              <span
                key={idx}
                className={`h-1 flex-1 rounded ${
                  idx <= stageIndex ? 'bg-amber-300' : 'bg-white/20'
                }`}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-1.5 max-h-44 overflow-y-auto pr-0.5">
          {LITURGY_SESSIONS.map((session) => (
            <button
              key={session.id}
              type="button"
              onClick={() => onStartSession(session)}
              className="w-full text-left rounded-lg bg-white/10 hover:bg-white/20 p-2 transition"
            >
              <div className="flex justify-between items-center font-medium">
                <span>{session.title}</span>
                <span className="text-[10px] text-amber-200/85">{session.durationMinutes} {t.min}</span>
              </div>
              <div className="text-[11px] text-white/70 line-clamp-1">{session.subtitle}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
