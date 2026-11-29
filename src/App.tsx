import { useEffect, useState } from 'react';
import { InfoContactModal } from './components/ui/InfoContactModal';
import { Canvas } from '@react-three/fiber';
import { InfoContactModal } from './components/ui/InfoContactModal';
import {
import { InfoContactModal } from './components/ui/InfoContactModal';
  AudioSettings,
  AvatarPose,
  ConfessionalStatus,
  LightingMood,
  LiturgySession,
  PrayerCandle,
} from './types/game';
import { PrayerCircle } from './types/circle';
import { InfoContactModal } from './components/ui/InfoContactModal';
import { ChurchScene } from './components/3d/ChurchScene';
import { InfoContactModal } from './components/ui/InfoContactModal';
import { PlayerAvatar } from './components/3d/PlayerAvatar';
import { InfoContactModal } from './components/ui/InfoContactModal';
import { CandleStand } from './components/3d/CandleStand';
import { InfoContactModal } from './components/ui/InfoContactModal';
import { ConfessionalBooth } from './components/3d/ConfessionalBooth';
import { InfoContactModal } from './components/ui/InfoContactModal';
import { AudioMixer } from './components/ui/AudioMixer';
import { InfoContactModal } from './components/ui/InfoContactModal';
import { LiturgySchedulePanel } from './components/ui/LiturgySchedulePanel';
import { InfoContactModal } from './components/ui/InfoContactModal';
import { TouchPad } from './components/ui/TouchPad';
import { InfoContactModal } from './components/ui/InfoContactModal';
import { PrayerBookModal } from './components/ui/PrayerBookModal';
import { InfoContactModal } from './components/ui/InfoContactModal';
import { ChantPlayerPanel } from './components/ui/ChantPlayerPanel';
import { InfoContactModal } from './components/ui/InfoContactModal';
import { VoicePrayerFrame } from './components/ui/VoicePrayerFrame';
import { InfoContactModal } from './components/ui/InfoContactModal';
import { PrayerCirclePanel } from './components/ui/PrayerCirclePanel';
import { InfoContactModal } from './components/ui/InfoContactModal';
import { SceneErrorBoundary } from './components/ui/SceneErrorBoundary';
import { InfoContactModal } from './components/ui/InfoContactModal';
import {
import { InfoContactModal } from './components/ui/InfoContactModal';
  incrementRosaryBead,
  loadActiveCandles,
  loadRosaryProgress,
  saveCandle,
} from './services/storageService';
import {
import { InfoContactModal } from './components/ui/InfoContactModal';
  createLocalCircle,
  leaveLocalCircle,
  loadLocalCircle,
  updateCircleMemberPose,
  updateCircleSharedIntention,
} from './services/circleService';
import { findNearestPewSeat, SeatTarget } from './utils/pewSeats';
import { InfoContactModal } from './components/ui/InfoContactModal';
import { stepWithCollision } from './utils/collision';
import { InfoContactModal } from './components/ui/InfoContactModal';
import {
import { InfoContactModal } from './components/ui/InfoContactModal';
  AppLang,
  detectInitialLang,
  LANG_LABELS,
  saveLang,
  TRANSLATIONS,
} from './i18n/translations';

const DEFAULT_CAMERA_POS: [number, number, number] = [0, 3.2, 9.5];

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

  const handleTouchMove = (dx: number, dz: number) => {
    setPose('walking');
    setAvatarPos(([x, y, z]) => {
      const [nextX, nextZ] = stepWithCollision(x, z, dx, dz);
      return [nextX, y, nextZ];
    });
  };

  const handleBeadStep = () => {
    setRosary(incrementRosaryBead());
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

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 select-none font-sans">
      <SceneErrorBoundary
        title={t.webglFallbackTitle}
        description={t.webglFallbackDesc}
        retryLabel={t.reloadSanctuary}
        onRetry={() => setCameraKey((k) => k + 1)}
      >
        <Canvas key={cameraKey} shadows dpr={[1, 2]} camera={{ position: DEFAULT_CAMERA_POS, fov: 52 }}>
          <ChurchScene mood={mood} onSelectSeat={handleSelectSeat} />
          <PlayerAvatar pose={pose} position={avatarPos} onPositionChange={setAvatarPos} />
          <CandleStand
            candles={candles}
            onLightSlot={(slot) => {
              setAvatarPos([4.6, 0, -6.2]);
              setPose('kneeling');
              setSelectedSlot(slot);
            }}
            onSelectCandle={(candle) => setViewingCandle(candle)}
          />
          <ConfessionalBooth
            status={confessionalStatus}
            onEnterConfessional={() => {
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
          className="rounded-full bg-black/60 px-3 py-1.5 text-xs text-amber-200 backdrop-blur-md hover:bg-black/80"
        >
          Info
        </button>
        <button
            type="button"
            onClick={handleResetView}
            className="rounded-full bg-black/60 px-3 py-1.5 text-xs text-white/90 backdrop-blur-md hover:bg-black/80"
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
          className="rounded-full bg-black/60 px-3 py-1.5 text-xs text-white backdrop-blur-md hover:bg-black/80"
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

            {/* NÃƒÆ’Ã‚Âºt mÃƒÂ¡Ã‚Â»Ã…Â¸ nhanh trÃƒÆ’Ã‚Âªn mÃƒÆ’Ã‚Â n hÃƒÆ’Ã‚Â¬nh nhÃƒÂ¡Ã‚Â»Ã‚Â (Mobile) */}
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
                <AudioMixer settings={audio} onChange={setAudio} bellTriggerCount={bellTriggerCount} />
              </div>
            )}
            {mobileDrawer === 'hours' && (
              <div className="md:hidden">
                <LiturgySchedulePanel
                  activeSession={activeSession}
                  onStartSession={handleStartSession}
                  onStopSession={() => setActiveSession(null)}
                />
              </div>
            )}
            {mobileDrawer === 'circle' && (
              <div className="lg:hidden">
                <PrayerCirclePanel
                  circle={circle}
                  currentPose={pose}
                  currentMood={mood}
                  onCreateCircle={handleCreateCircle}
                  onUpdateSharedIntention={handleUpdateSharedIntention}
                  onLeaveCircle={handleLeaveCircle}
                />
              </div>
            )}

            <div className="hidden sm:block">
              <AudioMixer settings={audio} onChange={setAudio} bellTriggerCount={bellTriggerCount} />
            </div>

            <div className="hidden lg:block">
              <PrayerCirclePanel
                circle={circle}
                currentPose={pose}
                currentMood={mood}
                onCreateCircle={handleCreateCircle}
                onUpdateSharedIntention={handleUpdateSharedIntention}
                onLeaveCircle={handleLeaveCircle}
              />
            </div>
          </div>

          <div className="hidden md:block absolute top-14 right-3 z-10">
            <LiturgySchedulePanel
              activeSession={activeSession}
              onStartSession={handleStartSession}
              onStopSession={() => setActiveSession(null)}
            />
          </div>

          <div className="absolute bottom-24 left-3 z-10 sm:hidden">
            <TouchPad onMove={handleTouchMove} />
          </div>

          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 w-[96%] max-w-3xl">
            <div className="hidden sm:block rounded-full bg-black/50 px-3 py-1 text-[11px] text-white/75 backdrop-blur-sm">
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
              >
                Chant
              </button>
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
            <p className="text-white/90 leading-relaxed">ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œ{viewingCandle.intention}ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â</p>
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
              {t.beadsLabel}: <b>{rosary.beadsCompleted % 50}/50</b> ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¢ {t.roundsLabel}:{' '}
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
    </div>
  );
}