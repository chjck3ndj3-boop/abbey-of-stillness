import { useEffect, useState , useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  AudioSettings,
  AvatarPose,
  ConfessionalStatus,
  LightingMood,
  LiturgySession,
  PrayerCandle,
} from './types/game';
import { PrayerCircle } from './types/circle';
import { ChurchScene } from './components/3d/ChurchScene';
import { PlayerAvatar } from './components/3d/PlayerAvatar';
import { CandleStand } from './components/3d/CandleStand';
import { ConfessionalBooth } from './components/3d/ConfessionalBooth';
import { AudioMixer } from './components/ui/AudioMixer';
import { LiturgySchedulePanel } from './components/ui/LiturgySchedulePanel';
import { PrayerBookModal } from './components/ui/PrayerBookModal';
import { ChantPlayerPanel } from './components/ui/ChantPlayerPanel';
import { VoicePrayerFrame } from './components/ui/VoicePrayerFrame';
import { PrayerCirclePanel } from './components/ui/PrayerCirclePanel';
import { SceneErrorBoundary } from './components/ui/SceneErrorBoundary';
import {
  incrementRosaryBead,
  loadActiveCandles,
  loadRosaryProgress,
  saveCandle,
} from './services/storageService';
import {
  createLocalCircle,
  leaveLocalCircle,
  loadLocalCircle,
  updateCircleMemberPose,
  updateCircleSharedIntention,
} from './services/circleService';
import { findNearestPewSeat, SeatTarget } from './utils/pewSeats';
import { stepWithCollision } from './utils/collision';
import { InfoContactModal } from './components/ui/InfoContactModal';
import {
  AppLang,
  detectInitialLang,
  LANG_LABELS,
  saveLang,
  TRANSLATIONS,
} from './i18n/translations';

const DEFAULT_CAMERA_POS: [number, number, number] = [0, 5.2, 14.5];

function getRealtimeMood(): LightingMood {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 17) return 'morning';
  if (hour >= 17 && hour < 20) return 'sunset';
  return 'night';
}

export default function App() {
  const [lang, setLang] = useState<AppLang>(() => detectInitialLang());
  const t = TRANSLATIONS[lang];

  const [mood, setMood] = useState<LightingMood>(() => getRealtimeMood());
  const [pose, setPose] = useState<AvatarPose>('idle');
  const [avatarPos, setAvatarPos] = useState<[number, number, number]>([0, 0, 6.2]);
  const [cameraKey, setCameraKey] = useState(0);
  const [statusHint, setStatusHint] = useState<string>(() => TRANSLATIONS[detectInitialLang()].hintDefault);

  const [candles, setCandles] = useState<PrayerCandle[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [viewingCandle, setViewingCandle] = useState<PrayerCandle | null>(null);
  const [intentionText, setIntentionText] = useState('');

  const [confessionalOpen, setConfessionalOpen] = useState(false);
  const [confessionNote, setConfessionNote] = useState('');
  const [confessionalStatus, setConfessionalStatus] = useState<ConfessionalStatus>('available');

  const [activeSession, setActiveSession] = useState<LiturgySession | null>(null);
  const [rosaryOpen, setRosaryOpen] = useState(false);
  const [rosary, setRosary] = useState(() => loadRosaryProgress());
  const [quietMode, setQuietMode] = useState(false);
  const [sidePanelsOpen, setSidePanelsOpen] = useState(false);
  const [bellTriggerCount, setBellTriggerCount] = useState(0);
  const [mobileDrawer, setMobileDrawer] = useState<'sound' | 'hours' | 'circle' | null>(null);

  const [prayerBookOpen, setPrayerBookOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [chantOpen, setChantOpen] = useState(false);
  const [prayerFrameOpen, setPrayerFrameOpen] = useState(false);
  const [prayerFrameDraft, setPrayerFrameDraft] = useState('');

  const [circle, setCircle] = useState<PrayerCircle | null>(() => loadLocalCircle());

  const [audio, setAudio] = useState<AudioSettings>({
    organVolume: 0.15,
    rainVolume: 0.3,
    bellVolume: 0.75,
    muted: false,
  });

  useEffect(() => {
    setCandles(loadActiveCandles());
  }, []);

  const [visitDays, setVisitDays] = useState<number>(1);
  const [quickBarVisible, setQuickBarVisible] = useState<boolean>(true);

  useEffect(() => {
    try {
      const today = new Date().toISOString().slice(0, 10);
      const raw = localStorage.getItem('aos_visit_streak_v1');
      if (!raw) {
        localStorage.setItem('aos_visit_streak_v1', JSON.stringify({ lastDate: today, count: 1 }));
        setVisitDays(1);
        return;
      }
      const parsed = JSON.parse(raw) as { lastDate?: string; count?: number };
      const prevCount = typeof parsed.count === 'number' && parsed.count > 0 ? parsed.count : 1;
      if (parsed.lastDate === today) {
        setVisitDays(prevCount);
      } else {
        const nextCount = prevCount + 1;
        localStorage.setItem('aos_visit_streak_v1', JSON.stringify({ lastDate: today, count: nextCount }));
        setVisitDays(nextCount);
      }
    } catch {
      setVisitDays(1);
    }
  }, []);


  useEffect(() => {
    if (circle) {
      const synced = updateCircleMemberPose(pose);
      if (synced) setCircle(synced);
    }
  }, [pose]);

  const handleChangeLang = (next: AppLang) => {
    setLang(next);
    saveLang(next);
    setStatusHint(TRANSLATIONS[next].hintDefault);
  };

  const handleConfirmCandle = () => {
    if (selectedSlot === null) return;
    const updated = saveCandle(selectedSlot, intentionText, true);
    setCandles(updated);
    setBellTriggerCount((c) => c + 1);
    setIntentionText('');
    setSelectedSlot(null);
    setPose('idle');
    setStatusHint(t.hintCandleLit);
  };

  const handleStartSession = (session: LiturgySession) => {
    setActiveSession(session);
    setBellTriggerCount((c) => c + 1);
    setMood(session.recommendedMood);
    setMobileDrawer(null);
    setStatusHint(`${session.title}`);
  };

  const handleSelectSeat = (seat: SeatTarget) => {
    setWalkTarget(null);
    setPendingAction(null);
    setAvatarPos([seat.x, 0, seat.z]);
    setPose('sitting');
    setStatusHint(`Row ${seat.rowIndex + 1} (${seat.side === 'left' ? 'L' : 'R'})`);
  };

  const handleSitButton = () => {
    const nearest = findNearestPewSeat(avatarPos[0], avatarPos[2]);
    if (!nearest) {
      setStatusHint(t.hintNearPew);
      return;
    }
    handleSelectSeat(nearest);
  };
  const walkIdleTimerRef = useRef<number | null>(null);

  const triggerWalkStep = (dx: number, dz: number) => {
    if (walkTarget !== null || pendingAction !== null) { setWalkTarget(null); setPendingAction(null); }
    if (dx === 0 && dz === 0) return;
    setPose('walking');
    setAvatarPos(([x, y, z]) => {
      const [nextX, nextZ] = stepWithCollision(x, z, dx, dz);
      return [nextX, y, nextZ];
    });
    if (walkIdleTimerRef.current !== null) {
      window.clearTimeout(walkIdleTimerRef.current);
    }
    walkIdleTimerRef.current = window.setTimeout(() => {
      setPose((curr) => (curr === 'walking' ? 'idle' : curr));
    }, 240);
  };

    // aos_action_walk_v1
  const [walkTarget, setWalkTarget] = useState<[number, number, number] | null>(null);
  const [pendingAction, setPendingAction] = useState<'candle' | 'confessional' | null>(null);

      const wasMultiTouchRef = useRef(false);
  const resetMultiTouchTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onTouchStart = (ev: TouchEvent) => {
      if (ev.touches.length >= 2) {
        wasMultiTouchRef.current = true;
        setWalkTarget(null);
        setPendingAction(null);
        if (resetMultiTouchTimerRef.current) {
          window.clearTimeout(resetMultiTouchTimerRef.current);
          resetMultiTouchTimerRef.current = null;
        }
      }
    };
    const onTouchEnd = (ev: TouchEvent) => {
      if (wasMultiTouchRef.current && ev.touches.length === 0) {
        if (resetMultiTouchTimerRef.current) window.clearTimeout(resetMultiTouchTimerRef.current);
        resetMultiTouchTimerRef.current = window.setTimeout(() => {
          wasMultiTouchRef.current = false;
        }, 220);
      }
    };
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      if (resetMultiTouchTimerRef.current) window.clearTimeout(resetMultiTouchTimerRef.current);
    };
  }, []);
  const moveToFloorPoint = (worldX: number, worldZ: number) => {
    if (wasMultiTouchRef.current) return;
    const [clampedX, clampedZ] = stepWithCollision(avatarPos[0], avatarPos[2], worldX - avatarPos[0], worldZ - avatarPos[2]);
    const dist = Math.hypot(clampedX - avatarPos[0], clampedZ - avatarPos[2]);
    if (dist <= 0.12) return;
    setPendingAction(null);
    setPose('walking');
    setWalkTarget([clampedX, 0, clampedZ]);
  };
  const startWalkToAction = (action: 'candle' | 'confessional', target: [number, number, number]) => {
    const dist = Math.hypot(target[0] - avatarPos[0], target[2] - avatarPos[2]);
    const walkHintMap: Record<AppLang, { candle: string; confessional: string }> = {
      vi: {
        candle: 'Đang bước tới bục nến...',
        confessional: 'Đang bước tới buồng xám hối...',
      },
      en: {
        candle: 'Walking to the candle stand...',
        confessional: 'Walking to the confessional...',
      },
      es: {
        candle: 'Caminando hacia el candelero...',
        confessional: 'Caminando hacia el confesionario...',
      },
      fr: {
        candle: 'Marche vers le chandelier...',
        confessional: 'Marche vers le confessionnal...',
      },
    };

    if (dist <= 0.45) {
      setWalkTarget(null);
      setPendingAction(null);
      if (action === 'candle') {
        const firstFreeSlot = [0, 1, 2, 3, 4, 5].find((s) => !candles.some((c) => c.slotIndex === s)) ?? 0;
        setPose('kneeling');
        setSelectedSlot(firstFreeSlot);
      } else {
        setPose('confessing');
        setConfessionalStatus('in_session');
        setConfessionalOpen(true);
        setStatusHint(t.hintConfessional);
      }
      return;
    }

    setPendingAction(action);
    setWalkTarget(target);
    setPose('walking');
    setStatusHint(walkHintMap[lang][action]);
  };

  const handleArriveWalkTarget = () => {
    const act = pendingAction;
    setWalkTarget(null);
    setPendingAction(null);
    if (act === 'candle') {
      const firstFreeSlot = [0, 1, 2, 3, 4, 5].find((s) => !candles.some((c) => c.slotIndex === s)) ?? 0;
      setPose('kneeling');
      setSelectedSlot(firstFreeSlot);
    } else if (act === 'confessional') {
      setPose('kneeling');
      setConfessionalStatus('in_session');
      setConfessionalOpen(true);
      setStatusHint(t.hintConfessional);
    }
  };
  const handleTouchMove = (dx: number, dz: number) => {
    triggerWalkStep(dx, dz);
  };

  const handleBeadStep = () => {
    setRosary(incrementRosaryBead());
  };

    const handleStandUpQuick = () => {
    setWalkTarget(null);
    setPendingAction(null);
    setConfessionalOpen(false);
    setConfessionalStatus('available');
    setSelectedSlot(null);
    setPose('idle');
    setStatusHint(TRANSLATIONS[lang].hintDefault);
  };
  const handleResetView = () => {
    setCameraKey((k) => k + 1);
    setStatusHint(t.hintCameraReset);
  };

  const handleCreateCircle = (code: string, label: string, hostName: string) => {
    const created = createLocalCircle(code, label, hostName, mood);
    setCircle(created);
    setStatusHint(`${created.label} (${created.code})`);
  };

  const handleUpdateSharedIntention = (text: string) => {
    const updated = updateCircleSharedIntention(text);
    if (updated) {
      setCircle(updated);
    }
  };

  const handleLeaveCircle = () => {
    leaveLocalCircle();
    setCircle(null);
  };

    const renderSanitizedIntention = (raw?: string): string => {
    if (!raw) return 'Peace and quiet grace';
    const trimmed = raw.trim();
    if (!trimmed) return 'Peace and quiet grace';
    if (/[\u0080-\u00FF]/.test(trimmed) && !/[\u0100-\u024F\u1E00-\u1EFF]/.test(trimmed)) {
      return 'Peace and quiet grace';
    }
    return trimmed;
  };
  const dailyReflection = (() => {
    const quotes: Record<AppLang, string[]> = {
      vi: [
        'H\u00e3y d\u1eebng l\u1ea1i m\u1ed9t nh\u1ecbp th\u1edf, \u0111\u1ec3 s\u1ef1 t\u0129nh l\u1eb7ng l\u1eafng \u0111\u1ecdng l\u1ea1i.',
        'M\u1ed9t ng\u1ecdn n\u1ebfn nh\u1ecf c\u0169ng s\u01b0\u1edfi \u1ea5m c\u1ea3 m\u1ed9t g\u00f3c t\u00e2m h\u1ed3n.',
        'Bu\u1ed5ng b\u1ecf \u0111i v\u1ed9i v\u00e3, gi\u1eef l\u1ea1i m\u1ed9t l\u1eddi bi\u1ebft \u01a1n cho h\u00f4m nay.',
        'B\u00ecnh an b\u1eaft \u0111\u1ea7u khi ta b\u00e1t nh\u1ecbp l\u1ea1i v\u1edbi ch\u00ednh m\u00ecnh.',
        'Gi\u1eefa \u1ed3n \u00e3 th\u01b0\u1eddng nh\u1eadt, \u0111\u00f4i khi ch\u1ec9 c\u1ea7n ng\u1ed3i y\u00ean m\u00e3i.',
      ],
      en: [
        'Take a slow breath and let quietness settle within.',
        'Even a small candle warms a quiet corner of the heart.',
        'Lay down the rush and hold onto one word of gratitude today.',
        'Peace begins the moment we return to our own stillness.',
        'Amidst daily noise, sometimes it is enough simply to sit in peace.',
      ],
      es: [
        'Toma una respiraci\u00f3n lenta y deja que la quietud se asiente en ti.',
        'Incluso una peque\u00f1a vela calienta un rinc\u00f3n tranquilo del coraz\u00f3n.',
        'Deja la prisa y af\u00e9rrate a una palabra de gratitud hoy.',
        'La paz comienza cuando volvemos a nuestra propia quietud.',
        'Entre el ruido diario, a veces basta con sentarse en paz.',
      ],
      fr: [
        'Prenez une respiration lente et laissez le calme s\'installer en vous.',
        'M\u00eame une petite bougie r\u00e9chauffe un coin tranquille du c\u0153ur.',
        'Laissez la h\u00e2te de c\u00f4t\u00e9 et gardez un mot de gratitude pour aujourd\'hui.',
        'La paix commence au moment o\u00f9 nous retrouvons notre propre silence.',
        'Au milieu du bruit quotidien, il suffit parfois de s\'asseoir en paix.',
      ],
    };
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 0);
    const dayOfYear = Math.floor((now.getTime() - startOfYear.getTime()) / 86400000);
    const list = quotes[lang];
    return list[Math.abs(dayOfYear) % list.length];
  })();

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 select-none font-sans">
      <SceneErrorBoundary
        title={t.webglFallbackTitle}
        description={t.webglFallbackDesc}
        retryLabel={t.reloadSanctuary}
        onRetry={() => setCameraKey((k) => k + 1)}
      >
        <Canvas key={cameraKey} shadows dpr={[1, 2]} camera={{ position: DEFAULT_CAMERA_POS, fov: 52 }}>
          <ChurchScene onFloorTap={moveToFloorPoint} mood={mood} onSelectSeat={handleSelectSeat} />
          <PlayerAvatar pose={pose} position={avatarPos} onPositionChange={setAvatarPos}  walkTarget={walkTarget} onArriveTarget={handleArriveWalkTarget}/>
          <CandleStand
            candles={candles}
            onLightSlot={(slot) => {
              setAvatarPos([5.7, 0, -4.8]);
              setPose('kneeling');
              setSelectedSlot(slot);
            }}
            onSelectCandle={(candle) => setViewingCandle(candle)}
          />
          <ConfessionalBooth
            status={confessionalStatus}
            onEnterConfessional={() => {
              setWalkTarget(null);
              setPendingAction(null);
              setAvatarPos([-5.35, 0, 3.8]);
              setPose('confessing');
              setConfessionalStatus('in_session');
              setConfessionalOpen(true);
              setStatusHint(t.hintConfessional);
            }}
          />
        </Canvas>
      </SceneErrorBoundary>

      <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
        {!quietMode && (
        <>
          <button
          type="button"
          onClick={() => setInfoOpen(true)}
          className="whitespace-nowrap touch-manipulation touch-manipulation rounded-full bg-black/60 px-3 py-1.5 text-xs text-amber-200 backdrop-blur-md hover:bg-black/80"
        >
          Info
        </button>
        <button
            type="button"
            onClick={handleResetView}
            className="whitespace-nowrap touch-manipulation touch-manipulation rounded-full bg-black/60 px-3 py-1.5 text-xs text-white/90 backdrop-blur-md hover:bg-black/80"
          >
            {t.resetView}
          </button>
        </>
        )}
        <button
          type="button"
          onClick={() => {
            setQuietMode((v) => !v);
            setMobileDrawer(null);
          }}
          className="whitespace-nowrap touch-manipulation touch-manipulation rounded-full bg-black/60 px-3 py-1.5 text-xs text-white backdrop-blur-md hover:bg-black/80"
        >
          {quietMode ? t.showControls : t.quietMode}
        </button>
      </div>

      {!quietMode && (
        <>
          <div className="absolute top-3 left-3 z-10 space-y-2 max-w-[calc(100vw-11rem)]">
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="flex flex-wrap gap-1 rounded-xl bg-black/60 p-1.5 backdrop-blur-md text-xs text-white">
                {(['morning', 'sunset', 'night'] as LightingMood[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMood(m)}
                    className={`px-2.5 py-1 rounded-lg transition ${
                      mood === m ? 'bg-amber-500 text-black font-medium' : 'hover:bg-white/15'
                    }`}
                  >
                    {m === 'morning' ? t.morning : m === 'sunset' ? t.dusk : t.night}
                  </button>
                ))}
              </div>

              <div className="flex gap-1 rounded-xl bg-black/60 p-1.5 backdrop-blur-md text-[11px] text-white">
                {(['en', 'vi', 'es', 'fr'] as AppLang[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleChangeLang(code)}
                    className={`px-2 py-1 rounded-lg transition ${
                      lang === code ? 'bg-white/25 text-amber-300 font-semibold' : 'text-white/70 hover:bg-white/15'
                    }`}
                  >
                    {LANG_LABELS[code]}
                  </button>
                ))}
              </div>
            </div>

            {/* N m nhanh tr m n h nh (Mobile) */}
            <div className="flex lg:hidden flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setMobileDrawer((d) => (d === 'sound' ? null : 'sound'))}
                className={`sm:hidden rounded-xl px-2.5 py-1.5 text-xs backdrop-blur-md ${
                  mobileDrawer === 'sound' ? 'bg-amber-500 text-black font-medium' : 'bg-black/60 text-white'
                }`}
              >
                {t.sound}
              </button>
              <button
                type="button"
                onClick={() => setMobileDrawer((d) => (d === 'hours' ? null : 'hours'))}
                className={`md:hidden rounded-xl px-2.5 py-1.5 text-xs backdrop-blur-md ${
                  mobileDrawer === 'hours' ? 'bg-amber-500 text-black font-medium' : 'bg-black/60 text-white'
                }`}
              >
                {t.hours}
              </button>
              <button
                type="button"
                onClick={() => setMobileDrawer((d) => (d === 'circle' ? null : 'circle'))}
                className={`rounded-xl px-2.5 py-1.5 text-xs backdrop-blur-md ${
                  mobileDrawer === 'circle' ? 'bg-amber-500 text-black font-medium' : 'bg-black/60 text-white'
                }`}
              >
                {t.circle}
              </button>
            </div>

            {mobileDrawer === 'sound' && (
              <div className="sm:hidden">
                {sidePanelsOpen && <AudioMixer lang={lang} settings={audio} onChange={setAudio} bellTriggerCount={bellTriggerCount} />}
              </div>
            )}
            {mobileDrawer === 'hours' && (
              <div className="md:hidden">
                {sidePanelsOpen && <LiturgySchedulePanel
                  lang={lang} activeSession={activeSession}
                  onStartSession={handleStartSession}
                  onStopSession={() => setActiveSession(null)}
                />}
              </div>
            )}
            {mobileDrawer === 'circle' && (
              <div className="lg:hidden">
                {sidePanelsOpen && <PrayerCirclePanel
                  lang={lang} circle={circle}
                  currentPose={pose}
                  currentMood={mood}
                  onCreateCircle={handleCreateCircle}
                  onUpdateSharedIntention={handleUpdateSharedIntention}
                  onLeaveCircle={handleLeaveCircle}
                />}
              </div>
            )}

            <div className="hidden sm:block">
              {sidePanelsOpen && <AudioMixer lang={lang} settings={audio} onChange={setAudio} bellTriggerCount={bellTriggerCount} />}
            </div>

            <div className="hidden lg:block">
              {sidePanelsOpen && <PrayerCirclePanel
                lang={lang} circle={circle}
                currentPose={pose}
                currentMood={mood}
                onCreateCircle={handleCreateCircle}
                onUpdateSharedIntention={handleUpdateSharedIntention}
                onLeaveCircle={handleLeaveCircle}
              />}
            </div>
          </div>

          <div className="hidden md:block absolute top-14 right-3 z-10">
            {sidePanelsOpen && <LiturgySchedulePanel
              lang={lang} activeSession={activeSession}
              onStartSession={handleStartSession}
              onStopSession={() => setActiveSession(null)}
            />}
          </div>

          <div className="absolute bottom-24 left-3 z-10 sm:hidden">
</div>

          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 w-[96%] max-w-3xl">
            <div className="whitespace-nowrap touch-manipulation hidden sm:block rounded-full bg-black/50 px-3 py-1 text-[11px] text-white/75 backdrop-blur-sm">
              {statusHint}
            </div>
            <div className="flex flex-wrap justify-center gap-1.5 w-full rounded-2xl bg-black/65 px-2.5 py-2 text-xs text-white backdrop-blur-md">
              <button
                type="button"
                onClick={() => {
                  setPose('idle');
                  setStatusHint(t.hintWalking);
                }}
                className={`px-2.5 py-1.5 rounded-xl ${pose === 'idle' ? 'bg-white/25' : 'hover:bg-white/15'}`}
              >
                {t.walk}
              </button>
              <button
                type="button"
                onClick={handleSitButton}
                className={`px-2.5 py-1.5 rounded-xl ${pose === 'sitting' ? 'bg-white/25' : 'hover:bg-white/15'}`}
              >
                {t.sit}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPose('kneeling');
                  setStatusHint(t.hintKneeling);
                }}
                className={`px-2.5 py-1.5 rounded-xl ${pose === 'kneeling' ? 'bg-white/25' : 'hover:bg-white/15'}`}
              >
                {t.kneel}
              </button>
              <button
                type="button"
                onClick={() => setPrayerBookOpen(true)}
                className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/35 hover:bg-amber-500/30 text-amber-200 font-medium"
              >
                {t.book}
              </button>
              <button
                type="button"
                onClick={() => setChantOpen((v) => !v)}
                className={`px-2.5 py-1.5 rounded-xl font-medium transition ${
                  chantOpen ? 'bg-amber-500 text-black' : 'bg-amber-500/20 border border-amber-400/35 hover:bg-amber-500/30 text-amber-200'
                }`}
              >Kinh nhạc</button>
              <button
                type="button"
                onClick={() => {
                  setPose('kneeling');
                  setPrayerFrameDraft('');
                  setPrayerFrameOpen(true);
                }}
                className="px-2.5 py-1.5 rounded-xl bg-amber-500/30 hover:bg-amber-500/45 text-amber-200"
              >
                {t.pray}
              </button>
              <button
                type="button"
                onClick={() => setRosaryOpen((v) => !v)}
                className="px-2.5 py-1.5 rounded-xl bg-amber-500/30 hover:bg-amber-500/45 text-amber-200"
              >
                {t.beads} ({rosary.beadsCompleted % 50}/50)
              </button>
            </div>
          </div>
        </>
      )}

      {selectedSlot !== null && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-white/15 p-4 text-white space-y-3">
            <h3 className="text-sm font-semibold text-amber-300">{t.candleModalTitle}</h3>
            <textarea
              rows={3}
              maxLength={120}
              value={intentionText}
              onChange={(e) => setIntentionText(e.target.value)}
              placeholder={t.candlePlaceholder}
              className="w-full rounded-xl bg-white/10 p-2.5 text-xs text-white placeholder:text-white/40 focus:outline-none"
            />
            <div className="flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setSelectedSlot(null);
                  setPose('idle');
                }}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmCandle}
                className="px-3 py-1.5 rounded-lg bg-amber-500 text-black font-medium"
              >
                {t.lightCandle}
              </button>
            </div>
          </div>
        </div>
      )}

      {viewingCandle && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-xs rounded-2xl bg-slate-900 border border-amber-400/25 p-4 text-white space-y-3 text-xs">
            <div className="text-amber-300 font-semibold">{t.activeCandleTitle}</div>
            <p className="text-white/90 leading-relaxed">{renderSanitizedIntention(viewingCandle.intention)}</p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setViewingCandle(null)}
                className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25"
              >
                {t.holdInStillness}
              </button>
            </div>
          </div>
        </div>
      )}

      {confessionalOpen && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/65 p-4">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-white/15 p-4 text-white space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-emerald-300">{t.confessionalTitle}</h3>
              <span className="text-[11px] text-white/55">{t.storedLocally}</span>
            </div>
            <p className="text-white/75">{t.confessionalDesc}</p>
            <textarea
              rows={4}
              value={confessionNote}
              onChange={(e) => setConfessionNote(e.target.value)}
              placeholder={t.confessionalPlaceholder}
              className="w-full rounded-xl bg-white/10 p-2.5 text-xs text-white placeholder:text-white/40 focus:outline-none"
            />
            <div className="flex justify-between items-center">
              <button
                type="button"
                onClick={() => setConfessionNote('')}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/80"
              >
                {t.clearNote}
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfessionalOpen(false);
                  setConfessionalStatus('available');
                  setPose('idle');
                }}
                className="px-3 py-1.5 rounded-lg bg-emerald-500 text-black font-medium"
              >
                {t.finishStepOut}
              </button>
            </div>
          </div>
        </div>
      )}

      {rosaryOpen && (
        <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-20 w-80 max-w-[calc(100vw-2rem)] rounded-2xl bg-slate-900/90 border border-amber-400/25 p-3.5 text-white backdrop-blur-md text-xs space-y-2.5">
          <div className="flex justify-between items-center">
            <span className="font-semibold text-amber-300">{t.prayerBeadsTitle}</span>
            <button
              type="button"
              onClick={() => setRosaryOpen(false)}
              className="text-white/60 hover:text-white"
            >
              {t.close}
            </button>
          </div>
          <p className="text-white/80 italic">{t.beadsQuote}</p>
          <div className="flex items-center justify-between">
            <span>
              {t.beadsLabel}: <b>{rosary.beadsCompleted % 50}/50</b> ”¢ {t.roundsLabel}:{' '}
              <b>{rosary.rosariesCompleted}</b>
            </span>
            <button
              type="button"
              onClick={handleBeadStep}
              className="px-3 py-1.5 rounded-xl bg-amber-500 text-black font-semibold active:scale-95 transition"
            >
              {t.nextBead}
            </button>
          </div>
        </div>
      )}

      <PrayerBookModal
        open={prayerBookOpen}
        lang={lang}
        onClose={() => setPrayerBookOpen(false)}
        onUsePrayerInFrame={(text) => {
          setPrayerFrameDraft(text);
          setPrayerFrameOpen(true);
        }}
      />

      <div className="fixed bottom-20 right-3 z-20">
        <ChantPlayerPanel open={chantOpen} onClose={() => setChantOpen(false)} />
      </div>

      <VoicePrayerFrame
        open={prayerFrameOpen}
        lang={lang}
        initialText={prayerFrameDraft}
        onClose={() => {
          setPrayerFrameOpen(false);
          setPose('idle');
        }}
        onOfferCandle={(text) => {
          setPrayerFrameOpen(false);
          setIntentionText(text);
          setSelectedSlot(0);
        }}
      />
      <InfoContactModal open={infoOpen} lang={lang} onClose={() => setInfoOpen(false)} />

      {!quietMode && quickBarVisible && (
        <div className="fixed bottom-16 left-1/2 -translate-x-1/2 z-20 flex flex-wrap items-center justify-center gap-1.5 rounded-2xl bg-black/65 px-3 py-2 text-[11px] text-amber-100 backdrop-blur-md border border-amber-200/15 max-w-[95vw]">
          <span className="text-amber-300/90 font-medium">
            {lang === 'vi'
              ? 'Ng\u00e0y ' + visitDays + ' \u2022 N\u1ebfn \u0111ang ch\u00e1y: ' + candles.length
              : 'Day ' + visitDays + ' \u2022 Active candles: ' + candles.length}
          </span>
          <span className="hidden md:inline text-white/75 italic max-w-xs truncate">"{dailyReflection}"</span>
                    {(pose === 'sitting' || pose === 'kneeling' || pose === 'confessing') && (
            <button
              type="button"
              onClick={handleStandUpQuick}
              className="whitespace-nowrap touch-manipulation touch-manipulation rounded-full bg-emerald-500/25 px-2.5 py-1 text-emerald-200 hover:bg-emerald-500/40"
            >
              {lang === 'vi'
                ? 'Đứng dậy'
                : lang === 'es'
                  ? 'Ponerse de pie'
                  : lang === 'fr'
                    ? 'Se lever'
                    : 'Stand Up'}
            </button>
          )}
          <button
            type="button"
            onClick={() => startWalkToAction('candle', [5.7, 0, -4.8])}
            className="whitespace-nowrap touch-manipulation touch-manipulation rounded-full bg-amber-500/25 px-2.5 py-1 text-amber-200 hover:bg-amber-500/40"
          >
            {lang === 'vi' ? 'Th\u1eafp n\u1ebfn' : 'Light Candle'}
          </button>
          <button
            type="button"
            onClick={() => startWalkToAction('confessional', [-5.35, 0, 3.8])}
            className="whitespace-nowrap touch-manipulation touch-manipulation rounded-full bg-rose-500/25 px-2.5 py-1 text-rose-200 hover:bg-rose-500/40"
          >
            {lang === 'vi' ? 'X\u00e1m h\u1ed1i' : 'Confession'}
          </button>
          <button
            type="button"
            onClick={() => setChantOpen((v) => !v)}
            className="whitespace-nowrap touch-manipulation touch-manipulation rounded-full bg-white/10 px-2.5 py-1 text-white/90 hover:bg-white/20"
          >
            {lang === 'vi' ? 'Nghe Th\u00e1nh ca' : 'Sacred Chant'}
          </button>
          <button
            type="button"
            onClick={() => setPrayerBookOpen(true)}
            className="whitespace-nowrap touch-manipulation touch-manipulation rounded-full bg-white/10 px-2.5 py-1 text-white/90 hover:bg-white/20"
          >
            {lang === 'vi' ? '\u0110\u1ecdc Kinh' : 'Scripture'}
          </button>
          <button
            type="button"
            onClick={() => setQuickBarVisible(false)}
            aria-label="Hide bar"
            className="whitespace-nowrap touch-manipulation touch-manipulation rounded-full px-1.5 py-0.5 text-white/60 hover:text-white"
          >
            x
          </button>
        </div>
      )}
    </div>
  );
}