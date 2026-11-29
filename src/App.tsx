import { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  AudioSettings,
  AvatarPose,
  ConfessionalStatus,
  LightingMood,
  LiturgySession,
  PrayerCandle,
} from './types/game';
import { ChurchScene } from './components/3d/ChurchScene';
import { PlayerAvatar } from './components/3d/PlayerAvatar';
import { CandleStand } from './components/3d/CandleStand';
import { ConfessionalBooth } from './components/3d/ConfessionalBooth';
import { AudioMixer } from './components/ui/AudioMixer';
import { LiturgySchedulePanel } from './components/ui/LiturgySchedulePanel';
import { TouchPad } from './components/ui/TouchPad';
import {
  incrementRosaryBead,
  loadActiveCandles,
  loadRosaryProgress,
  saveCandle,
} from './services/storageService';

export default function App() {
  const [mood, setMood] = useState<LightingMood>('night');
  const [pose, setPose] = useState<AvatarPose>('idle');
  const [avatarPos, setAvatarPos] = useState<[number, number, number]>([0, 0, 6.2]);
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

  const [audio, setAudio] = useState<AudioSettings>({
    organVolume: 0.45,
    rainVolume: 0.35,
    bellVolume: 0.5,
    muted: false,
  });

  useEffect(() => {
    setCandles(loadActiveCandles());
  }, []);

  const handleConfirmCandle = () => {
    if (selectedSlot === null) return;
    const updated = saveCandle(selectedSlot, intentionText, true);
    setCandles(updated);
    setIntentionText('');
    setSelectedSlot(null);
  };

  const handleStartSession = (session: LiturgySession) => {
    setActiveSession(session);
    setMood(session.recommendedMood);
    setAvatarPos([-3.3, 0, -0.82]);
    setPose('sitting');
  };

  const handleTouchMove = (dx: number, dz: number) => {
    setPose('walking');
    setAvatarPos(([x, y, z]) => [
      Math.max(-6.2, Math.min(6.2, x + dx)),
      y,
      Math.max(-6.8, Math.min(10.5, z + dz)),
    ]);
  };

  const handleBeadStep = () => {
    setRosary(incrementRosaryBead());
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 select-none font-sans">
      <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 3.2, 9.5], fov: 52 }}>
        <ChurchScene mood={mood} />
        <PlayerAvatar pose={pose} position={avatarPos} onPositionChange={setAvatarPos} />
        <CandleStand
          candles={candles}
          onLightSlot={(slot) => setSelectedSlot(slot)}
          onSelectCandle={(candle) => setViewingCandle(candle)}
        />
        <ConfessionalBooth
          status={confessionalStatus}
          onEnterConfessional={() => {
            setAvatarPos([-5.9, 0, 2.2]);
            setPose('confessing');
            setConfessionalStatus('in_session');
            setConfessionalOpen(true);
          }}
        />
      </Canvas>

      <button
        type="button"
        onClick={() => setQuietMode((v) => !v)}
        className="absolute top-3 right-3 z-20 rounded-full bg-black/60 px-3 py-1.5 text-xs text-white backdrop-blur-md hover:bg-black/80"
      >
        {quietMode ? 'Show Controls' : 'Quiet Mode'}
      </button>

      {!quietMode && (
        <>
          <div className="absolute top-3 left-3 z-10 space-y-2 max-w-[calc(100vw-8rem)]">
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
                  {m === 'morning' ? 'Morning' : m === 'sunset' ? 'Dusk' : 'Night'}
                </button>
              ))}
            </div>

            <div className="hidden sm:block">
              <AudioMixer settings={audio} onChange={setAudio} />
            </div>
          </div>

          <div className="absolute top-12 right-3 z-10 max-w-[calc(100vw-1.5rem)]">
            <LiturgySchedulePanel
              activeSession={activeSession}
              onStartSession={handleStartSession}
              onStopSession={() => setActiveSession(null)}
            />
          </div>

          <div className="absolute bottom-20 left-3 z-10 sm:hidden">
            <TouchPad onMove={handleTouchMove} />
          </div>

          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex flex-wrap justify-center gap-1.5 w-[95%] max-w-xl rounded-2xl bg-black/65 px-2.5 py-2 text-xs text-white backdrop-blur-md">
            <button
              type="button"
              onClick={() => setPose('idle')}
              className={`px-2.5 py-1.5 rounded-xl ${pose === 'idle' ? 'bg-white/25' : 'hover:bg-white/15'}`}
            >
              Walk
            </button>
            <button
              type="button"
              onClick={() => {
                setAvatarPos([-3.3, 0, -0.82]);
                setPose('sitting');
              }}
              className={`px-2.5 py-1.5 rounded-xl ${pose === 'sitting' ? 'bg-white/25' : 'hover:bg-white/15'}`}
            >
              Sit
            </button>
            <button
              type="button"
              onClick={() => setPose('kneeling')}
              className={`px-2.5 py-1.5 rounded-xl ${pose === 'kneeling' ? 'bg-white/25' : 'hover:bg-white/15'}`}
            >
              Kneel
            </button>
            <button
              type="button"
              onClick={() => setRosaryOpen((v) => !v)}
              className="px-2.5 py-1.5 rounded-xl bg-amber-500/30 hover:bg-amber-500/45 text-amber-200"
            >
              Beads ({rosary.beadsCompleted % 50}/50)
            </button>
          </div>
        </>
      )}

      {selectedSlot !== null && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-white/15 p-4 text-white space-y-3">
            <h3 className="text-sm font-semibold text-amber-300">Light a Candle (24h)</h3>
            <textarea
              rows={3}
              maxLength={120}
              value={intentionText}
              onChange={(e) => setIntentionText(e.target.value)}
              placeholder="Write a short intention (up to 120 chars, or leave blank for silent prayer)..."
              className="w-full rounded-xl bg-white/10 p-2.5 text-xs text-white placeholder:text-white/40 focus:outline-none"
            />
            <div className="flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setSelectedSlot(null)}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmCandle}
                className="px-3 py-1.5 rounded-lg bg-amber-500 text-black font-medium"
              >
                Light Candle
              </button>
            </div>
          </div>
        </div>
      )}

      {viewingCandle && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-xs rounded-2xl bg-slate-900 border border-amber-400/25 p-4 text-white space-y-3 text-xs">
            <div className="text-amber-300 font-semibold">Active Candle Intention</div>
            <p className="text-white/90 leading-relaxed">“{viewingCandle.intention}”</p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setViewingCandle(null)}
                className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25"
              >
                Hold in Stillness
              </button>
            </div>
          </div>
        </div>
      )}

      {confessionalOpen && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/65 p-4">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-white/15 p-4 text-white space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-emerald-300">Quiet Examination & Reflection</h3>
              <span className="text-[11px] text-white/55">Stored locally only</span>
            </div>
            <p className="text-white/75">
              Take a calm moment to reflect inwardly, let go of what weighs on you, and rest in quiet peace.
            </p>
            <textarea
              rows={4}
              value={confessionNote}
              onChange={(e) => setConfessionNote(e.target.value)}
              placeholder="Private reflection notes (never uploaded to any server)..."
              className="w-full rounded-xl bg-white/10 p-2.5 text-xs text-white placeholder:text-white/40 focus:outline-none"
            />
            <div className="flex justify-between items-center">
              <button
                type="button"
                onClick={() => setConfessionNote('')}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/80"
              >
                Clear Note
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
                Finish & Step Out
              </button>
            </div>
          </div>
        </div>
      )}

      {rosaryOpen && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-20 w-80 max-w-[calc(100vw-2rem)] rounded-2xl bg-slate-900/90 border border-amber-400/25 p-3.5 text-white backdrop-blur-md text-xs space-y-2.5">
          <div className="flex justify-between items-center">
            <span className="font-semibold text-amber-300">Prayer Beads</span>
            <button
              type="button"
              onClick={() => setRosaryOpen(false)}
              className="text-white/60 hover:text-white"
            >
              Close
            </button>
          </div>
          <p className="text-white/80 italic">
            “May stillness steady the mind and warmth remain in the heart.”
          </p>
          <div className="flex items-center justify-between">
            <span>
              Beads: <b>{rosary.beadsCompleted % 50}/50</b> • Rounds: <b>{rosary.rosariesCompleted}</b>
            </span>
            <button
              type="button"
              onClick={handleBeadStep}
              className="px-3 py-1.5 rounded-xl bg-amber-500 text-black font-semibold active:scale-95 transition"
            >
              Next Bead
            </button>
          </div>
        </div>
      )}
    </div>
  );
}