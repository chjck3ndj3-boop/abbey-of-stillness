import { useEffect, useState } from 'react';
import { AvatarPose, LightingMood } from '../../types/game';
import { PrayerCircle } from '../../types/circle';
import { TRANSLATIONS, AppLang } from '../../i18n/translations';

interface PrayerCirclePanelProps {
  lang?: AppLang;
  circle: PrayerCircle | null;
  currentPose: AvatarPose;
  currentMood: LightingMood;
  onCreateCircle: (code: string, label: string, hostName: string) => void;
  onUpdateSharedIntention: (text: string) => void;
  onLeaveCircle: () => void;
}

export function PrayerCirclePanel({
  lang = 'vi',
  circle,
  currentPose,
  currentMood,
  onCreateCircle,
  onUpdateSharedIntention,
  onLeaveCircle,
}: PrayerCirclePanelProps) {
  const t = TRANSLATIONS[lang];
  const [code, setCode] = useState('FAMILY-01');
  const [label, setLabel] = useState('Family & Friends Stillness');
  const [hostName, setHostName] = useState('Pilgrim');
  const [intentionDraft, setIntentionDraft] = useState(circle?.sharedIntention ?? '');

  useEffect(() => {
    setIntentionDraft(circle?.sharedIntention ?? '');
  }, [circle?.sharedIntention]);

  if (!circle) {
    return (
      <div className="rounded-xl bg-black/65 border border-white/10 p-3 text-white backdrop-blur-md text-xs w-72 max-w-full space-y-2">
        <div className="font-semibold text-amber-300">{t.privateSpaceTitle}</div>
        <p className="text-[11px] text-white/70 leading-relaxed">
          {t.privateSpaceDesc}
        </p>

        <input
          type="text"
          maxLength={24}
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder={t.circleNamePlaceholder}
          className="w-full rounded-lg bg-white/10 px-2.5 py-1.5 text-xs text-white placeholder:text-white/40 focus:outline-none"
        />

        <div className="grid grid-cols-2 gap-1.5">
          <input
            type="text"
            maxLength={14}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={t.roomCode}
            className="rounded-lg bg-white/10 px-2 py-1.5 text-xs text-white placeholder:text-white/40 focus:outline-none"
          />
          <input
            type="text"
            maxLength={16}
            value={hostName}
            onChange={(e) => setHostName(e.target.value)}
            placeholder={t.yourName}
            className="rounded-lg bg-white/10 px-2 py-1.5 text-xs text-white placeholder:text-white/40 focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={() => onCreateCircle(code, label, hostName)}
          className="w-full rounded-lg bg-amber-500 py-1.5 text-black font-semibold hover:bg-amber-400 transition"
        >
          {t.openPrivateCorner}
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-black/65 border border-amber-400/25 p-3 text-white backdrop-blur-md text-xs w-72 max-w-full space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-semibold text-amber-300">{circle.label}</div>
          <div className="text-[10px] text-white/60">
            {t.code}: <span className="text-white/90 font-medium">{circle.code}</span> • {t.moodLabel}:{' '}
            <span className="capitalize">{currentMood}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onLeaveCircle}
          className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[11px] text-white/80"
        >
          {t.leave}
        </button>
      </div>

      <div className="rounded-lg bg-white/5 p-2 space-y-1">
        <div className="text-[10px] uppercase tracking-wider text-white/50">{t.gatheredCircle}</div>
        {circle.members.map((m, i) => (
          <div key={m.id} className="flex items-center justify-between text-[11px]">
            <span className="text-white/90">{i === 0 ? `${m.displayName} (${t.you})` : m.displayName}</span>
            <span className="text-amber-200/90 capitalize">{i === 0 ? currentPose : m.pose}</span>
          </div>
        ))}
      </div>

      <div className="space-y-1.5">
        <label className="block text-[10px] uppercase tracking-wider text-white/50">
          {t.sharedCircleIntention}
        </label>
        <input
          type="text"
          maxLength={100}
          value={intentionDraft}
          onChange={(e) => setIntentionDraft(e.target.value)}
          placeholder={t.sharedPrayerPlaceholder}
          className="w-full rounded-lg bg-white/10 px-2.5 py-1.5 text-xs text-white placeholder:text-white/40 focus:outline-none"
        />
        <button
          type="button"
          onClick={() => onUpdateSharedIntention(intentionDraft)}
          className="w-full rounded-lg bg-white/15 hover:bg-white/25 py-1 text-[11px] text-amber-200 font-medium"
        >
          {t.saveSharedIntention}
        </button>
      </div>
    </div>
  );
}