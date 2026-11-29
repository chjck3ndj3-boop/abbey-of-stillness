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
        <div className="font-semibold text-amber-300">{lang === 'vi' ? 'G\u00f3c Ri\u00eang T\u01b0 Gia \u0110\u00ecnh & B\u1ea1n B\u00e8' : 'Private Family / Friends Space'}</div>
        <p className="text-[11px] text-white/70 leading-relaxed">
          {lang === 'vi' ? 'D\u00e0nh m\u1ed9t g\u00f3c y\u00ean \u01b0\u1ee1ng cho gia \u0111\u00ecnh ho\u1eb7c b\u1ea1n b\u00e8 c\u00f9ng ng\u1ed3i, qu\u1ef3 v\u00e0 t\u0129nh nguy\u1ec7n trong s\u1ef1 t\u0129nh l\u1eb7ng.' : 'Reserve a calm corner for family or friends to sit, kneel, and pray together in quietness.'}
        </p>

        <input
          type="text"
          maxLength={24}
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder={lang === 'vi' ? 'T\u00ean g\u00f3c t\u0129nh nguy\u1ec7n (vd: T\u1ed1i gia \u0111\u00ecnh)' : 'Circle name (e.g., Family Evening)'}
          className="w-full rounded-lg bg-white/10 px-2.5 py-1.5 text-xs text-white placeholder:text-white/40 focus:outline-none"
        />

        <div className="grid grid-cols-2 gap-1.5">
          <input
            type="text"
            maxLength={14}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={lang === 'vi' ? 'M\u00e3 ph\u00f2ng' : 'Room code'}
            className="rounded-lg bg-white/10 px-2 py-1.5 text-xs text-white placeholder:text-white/40 focus:outline-none"
          />
          <input
            type="text"
            maxLength={16}
            value={hostName}
            onChange={(e) => setHostName(e.target.value)}
            placeholder={lang === 'vi' ? 'T\u00ean c\u1ee7a b\u1ea1n' : 'Your name'}
            className="rounded-lg bg-white/10 px-2 py-1.5 text-xs text-white placeholder:text-white/40 focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={() => onCreateCircle(code, label, hostName)}
          className="w-full rounded-lg bg-amber-500 py-1.5 text-black font-semibold hover:bg-amber-400 transition"
        >
          Open Private Corner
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
            Code: <span className="text-white/90 font-medium">{circle.code}</span> • Mood:{' '}
            <span className="capitalize">{currentMood}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onLeaveCircle}
          className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[11px] text-white/80"
        >
          Leave
        </button>
      </div>

      <div className="rounded-lg bg-white/5 p-2 space-y-1">
        <div className="text-[10px] uppercase tracking-wider text-white/50">Gathered Circle</div>
        {circle.members.map((m, i) => (
          <div key={m.id} className="flex items-center justify-between text-[11px]">
            <span className="text-white/90">{i === 0 ? `${m.displayName} (You)` : m.displayName}</span>
            <span className="text-amber-200/90 capitalize">{i === 0 ? currentPose : m.pose}</span>
          </div>
        ))}
      </div>

      <div className="space-y-1.5">
        <label className="block text-[10px] uppercase tracking-wider text-white/50">
          Shared Circle Intention
        </label>
        <input
          type="text"
          maxLength={100}
          value={intentionDraft}
          onChange={(e) => setIntentionDraft(e.target.value)}
          placeholder="Shared prayer for family or friends..."
          className="w-full rounded-lg bg-white/10 px-2.5 py-1.5 text-xs text-white placeholder:text-white/40 focus:outline-none"
        />
        <button
          type="button"
          onClick={() => onUpdateSharedIntention(intentionDraft)}
          className="w-full rounded-lg bg-white/15 hover:bg-white/25 py-1 text-[11px] text-amber-200 font-medium"
        >
          Save Shared Intention
        </button>
      </div>
    </div>
  );
}