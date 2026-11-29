import { useCallback, useEffect, useRef, useState } from 'react';
import { SACRED_CHANT_TRACKS, SacredChantTrack } from '../../services/chantService';

interface ChantPlayerPanelProps {
  open: boolean;
  onClose: () => void;
}

export function ChantPlayerPanel({ open, onClose }: ChantPlayerPanelProps) {
  const [selectedId, setSelectedId] = useState<string>(SACRED_CHANT_TRACKS[0].id);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.75);
  const [noteStep, setNoteStep] = useState(0);

  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const droneOscRef = useRef<OscillatorNode | null>(null);
  const stepIdxRef = useRef(0);

  const track: SacredChantTrack =
    SACRED_CHANT_TRACKS.find((item) => item.id === selectedId) ?? SACRED_CHANT_TRACKS[0];

  const stopEngine = useCallback(() => {
    if (droneOscRef.current) {
      try {
        droneOscRef.current.stop();
        droneOscRef.current.disconnect();
      } catch {
        // ignore
      }
      droneOscRef.current = null;
    }
  }, []);

  const ensureEngine = useCallback(
    (droneFreq: number) => {
      if (typeof window === 'undefined') return null;
      if (!ctxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        const ctx = new AudioCtx();
        const master = ctx.createGain();
        master.gain.value = volume * 0.45;
        master.connect(ctx.destination);
        ctxRef.current = ctx;
        masterGainRef.current = master;
      }

      const ctx = ctxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }

      stopEngine();

      // Nền trầm (Ison / Drone) giữ hơi tụng liên tục
      if (masterGainRef.current) {
        const droneOsc = ctx.createOscillator();
        const droneFilter = ctx.createBiquadFilter();
        const droneGain = ctx.createGain();

        droneOsc.type = 'sawtooth';
        droneOsc.frequency.setValueAtTime(droneFreq, ctx.currentTime);

        droneFilter.type = 'lowpass';
        droneFilter.frequency.setValueAtTime(320, ctx.currentTime);

        droneGain.gain.setValueAtTime(0.16, ctx.currentTime);

        droneOsc.connect(droneFilter);
        droneFilter.connect(droneGain);
        droneGain.connect(masterGainRef.current);
        droneOsc.start();
        droneOscRef.current = droneOsc;
      }

      return ctx;
    },
    [stopEngine, volume]
  );

  // Phát từng nốt giai điệu kinh tụng qua bộ lọc Formant nguyên âm "Ô / A"
  const singChantNote = useCallback(
    (freq: number, durationMs: number) => {
      const ctx = ctxRef.current;
      const master = masterGainRef.current;
      if (!ctx || !master) return;

      const now = ctx.currentTime;
      const dur = Math.max(0.9, durationMs / 1000);

      // 2 giọng bè hơi lệch tần số nhẹ (chorus) tạo cảm giác nhiều người cùng tụng
      const detunes = [-5, 5];
      detunes.forEach((detune) => {
        const osc = ctx.createOscillator();
        const formant1 = ctx.createBiquadFilter();
        const formant2 = ctx.createBiquadFilter();
        const noteGain = ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime(detune, now);

        // Bộ lọc nguyên âm trầm ấm của ca đoàn
        formant1.type = 'bandpass';
        formant1.frequency.setValueAtTime(480, now);
        formant1.Q.setValueAtTime(2.6, now);

        formant2.type = 'lowpass';
        formant2.frequency.setValueAtTime(920, now);

        noteGain.gain.setValueAtTime(0.0001, now);
        noteGain.gain.linearRampToValueAtTime(0.32, now + 0.25);
        noteGain.gain.setValueAtTime(0.28, now + dur * 0.65);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + dur * 1.15);

        osc.connect(formant1);
        formant1.connect(formant2);
        formant2.connect(noteGain);
        noteGain.connect(master);

        osc.start(now);
        osc.stop(now + dur * 1.2);
      });
    },
    []
  );

  useEffect(() => {
    if (masterGainRef.current && ctxRef.current) {
      masterGainRef.current.gain.setTargetAtTime(
        playing ? volume * 0.45 : 0.0001,
        ctxRef.current.currentTime,
        0.06
      );
    }
  }, [playing, volume]);

  useEffect(() => {
    if (!playing) {
      stopEngine();
      return;
    }

    ensureEngine(track.droneHz);
    stepIdxRef.current = 0;
    setNoteStep(0);
    singChantNote(track.melodyHz[0], track.stepMs);

    const timer = window.setInterval(() => {
      stepIdxRef.current = (stepIdxRef.current + 1) % track.melodyHz.length;
      setNoteStep(stepIdxRef.current);
      singChantNote(track.melodyHz[stepIdxRef.current], track.stepMs);
    }, track.stepMs);

    return () => {
      window.clearInterval(timer);
      stopEngine();
    };
  }, [playing, track, ensureEngine, singChantNote, stopEngine]);

  useEffect(() => {
    return () => {
      stopEngine();
      if (ctxRef.current) {
        void ctxRef.current.close();
        ctxRef.current = null;
      }
    };
  }, [stopEngine]);

  if (!open) return null;

  return (
    <div className="rounded-xl bg-black/80 border border-amber-400/35 p-3.5 text-white backdrop-blur-md text-xs w-76 max-w-[92vw] space-y-2.5 shadow-2xl">
      <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
        <span className="font-semibold text-amber-300">Kinh Nhạc & Thánh Ca</span>
        <button
          type="button"
          onClick={() => {
            setPlaying(false);
            onClose();
          }}
          className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[11px] text-white/80"
        >
          Đóng
        </button>
      </div>

      <div className="space-y-1.5">
        {SACRED_CHANT_TRACKS.map((item) => {
          const active = item.id === track.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedId(item.id);
                setPlaying(true);
              }}
              className={`w-full text-left rounded-lg px-2.5 py-2 transition ${
                active
                  ? 'bg-amber-500/25 border border-amber-400/60 text-amber-200'
                  : 'bg-white/5 hover:bg-white/10 text-white/85'
              }`}
            >
              <div className="font-medium text-[11px]">{item.title}</div>
              <div className="text-[10px] text-white/60">{item.subtitle}</div>
            </button>
          );
        })}
      </div>

      {playing && (
        <div className="flex items-center justify-between rounded-lg bg-amber-500/10 border border-amber-400/20 px-2.5 py-1.5 text-[11px] text-amber-200">
          <span>Đang tụng ngân nga...</span>
          <span>Nhịp {noteStep + 1}/{track.melodyHz.length}</span>
        </div>
      )}

      <label className="block space-y-1 pt-0.5">
        <div className="flex justify-between text-[11px] text-white/75">
          <span>Âm lượng Kinh Nhạc</span>
          <span>{Math.round(volume * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          className="w-full accent-amber-400 cursor-pointer"
        />
      </label>

      <button
        type="button"
        onClick={() => setPlaying((p) => !p)}
        className={`w-full rounded-lg py-2 font-semibold transition ${
          playing
            ? 'bg-rose-500/90 hover:bg-rose-500 text-white'
            : 'bg-amber-500 hover:bg-amber-400 text-black'
        }`}
      >
        {playing ? 'Dừng Kinh Nhạc' : 'Phát Kinh Nhạc'}
      </button>
    </div>
  );
}