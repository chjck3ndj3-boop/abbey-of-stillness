import { useCallback, useEffect, useRef, useState } from 'react';
import { SACRED_CHANT_TRACKS, SacredTrack, TrackKind } from '../../services/chantService';

interface ChantPlayerPanelProps {
  open: boolean;
  onClose: () => void;
}

export function ChantPlayerPanel({ open, onClose }: ChantPlayerPanelProps) {
  const [filterKind, setFilterKind] = useState<'all' | TrackKind>('all');
  const [selectedId, setSelectedId] = useState<string>(SACRED_CHANT_TRACKS[1].id);
  const [playing, setPlaying] = useState(false);
  const [continuousMode, setContinuousMode] = useState(true);
  const [volume, setVolume] = useState(0.8);
  const [noteStep, setNoteStep] = useState(0);

  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const droneOscRef = useRef<OscillatorNode | null>(null);
  const stepIdxRef = useRef(0);

  const visibleTracks =
    filterKind === 'all'
      ? SACRED_CHANT_TRACKS
      : SACRED_CHANT_TRACKS.filter((t) => t.kind === filterKind);

  const track: SacredTrack =
    SACRED_CHANT_TRACKS.find((item) => item.id === selectedId) ?? SACRED_CHANT_TRACKS[0];

  const stopDrone = useCallback(() => {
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
        master.gain.value = volume * 0.5;

        // Hiệu ứng ngân vang không gian thánh đường (stereo echo/reverb nhẹ)
        const delay = ctx.createDelay(1.0);
        delay.delayTime.value = 0.28;

        const feedback = ctx.createGain();
        feedback.gain.value = 0.34;

        const reverbFilter = ctx.createBiquadFilter();
        reverbFilter.type = 'lowpass';
        reverbFilter.frequency.value = 1450;

        const wetGain = ctx.createGain();
        wetGain.gain.value = 0.36;

        master.connect(ctx.destination);
        master.connect(delay);
        delay.connect(reverbFilter);
        reverbFilter.connect(feedback);
        feedback.connect(delay);
        reverbFilter.connect(wetGain);
        wetGain.connect(ctx.destination);

        ctxRef.current = ctx;
        masterGainRef.current = master;
      }

      const ctx = ctxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }

      stopDrone();

      // Nền trầm ấm duy trì hơi thở không gian
      if (masterGainRef.current) {
        const droneOsc = ctx.createOscillator();
        const droneFilter = ctx.createBiquadFilter();
        const droneGain = ctx.createGain();

        droneOsc.type = 'triangle';
        droneOsc.frequency.setValueAtTime(droneFreq, ctx.currentTime);

        droneFilter.type = 'lowpass';
        droneFilter.frequency.setValueAtTime(340, ctx.currentTime);

        droneGain.gain.setValueAtTime(0.14, ctx.currentTime);

        droneOsc.connect(droneFilter);
        droneFilter.connect(droneGain);
        droneGain.connect(masterGainRef.current);
        droneOsc.start();
        droneOscRef.current = droneOsc;
      }

      return ctx;
    },
    [stopDrone, volume]
  );

  // Phát nốt giai điệu + bè hòa âm sống động với độ ngân dài
  const singPhraseStep = useCallback(
    (melodyFreq: number, harmonyFreq: number, durationMs: number, stepIndex: number) => {
      const ctx = ctxRef.current;
      const master = masterGainRef.current;
      if (!ctx || !master) return;

      const now = ctx.currentTime;
      // Kéo dài nốt ngân để câu nhạc liền mạch, sống động hơn
      const dur = Math.max(1.5, (durationMs * 1.45) / 1000);

      const voices = [
        { freq: melodyFreq, type: 'sawtooth' as OscillatorType, gainPeak: 0.28, detune: -4, filterHz: 680 + (stepIndex % 4) * 110 },
        { freq: melodyFreq, type: 'sine' as OscillatorType, gainPeak: 0.22, detune: 4, filterHz: 950 },
        { freq: harmonyFreq, type: 'triangle' as OscillatorType, gainPeak: 0.18, detune: 0, filterHz: 560 },
      ];

      voices.forEach(({ freq, type, gainPeak, detune, filterHz }) => {
        const osc = ctx.createOscillator();
        const formant = ctx.createBiquadFilter();
        const voiceGain = ctx.createGain();

        // LFO rung nhẹ tạo sự ấm áp, có hồn như giọng hát/nhạc cụ sống
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(4.2, now);
        lfoGain.gain.setValueAtTime(2.2, now);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.detune);

        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime(detune, now);

        formant.type = 'bandpass';
        formant.frequency.setValueAtTime(filterHz, now);
        formant.Q.setValueAtTime(1.8, now);

        voiceGain.gain.setValueAtTime(0.0001, now);
        voiceGain.gain.linearRampToValueAtTime(gainPeak, now + 0.35);
        voiceGain.gain.setValueAtTime(gainPeak * 0.85, now + dur * 0.65);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        osc.connect(formant);
        formant.connect(voiceGain);
        voiceGain.connect(master);

        osc.start(now);
        lfo.start(now);
        osc.stop(now + dur + 0.08);
        lfo.stop(now + dur + 0.08);
      });
    },
    []
  );

  useEffect(() => {
    if (masterGainRef.current && ctxRef.current) {
      masterGainRef.current.gain.setTargetAtTime(
        playing ? volume * 0.5 : 0.0001,
        ctxRef.current.currentTime,
        0.06
      );
    }
  }, [playing, volume]);

  useEffect(() => {
    if (!playing) {
      stopDrone();
      return;
    }

    ensureEngine(track.droneHz);
    stepIdxRef.current = 0;
    setNoteStep(0);
    singPhraseStep(track.melodyHz[0], track.harmonyHz[0], track.stepMs, 0);

    const timer = window.setInterval(() => {
      const nextStep = stepIdxRef.current + 1;
      if (nextStep >= track.melodyHz.length) {
        if (continuousMode) {
          stepIdxRef.current = 0;
          setNoteStep(0);
          singPhraseStep(track.melodyHz[0], track.harmonyHz[0], track.stepMs, 0);
        } else {
          setPlaying(false);
        }
        return;
      }

      stepIdxRef.current = nextStep;
      setNoteStep(nextStep);
      const harm = track.harmonyHz[nextStep % track.harmonyHz.length];
      singPhraseStep(track.melodyHz[nextStep], harm, track.stepMs, nextStep);
    }, track.stepMs);

    return () => {
      window.clearInterval(timer);
      stopDrone();
    };
  }, [playing, continuousMode, track, ensureEngine, singPhraseStep, stopDrone]);

  useEffect(() => {
    return () => {
      stopDrone();
      if (ctxRef.current) {
        void ctxRef.current.close();
        ctxRef.current = null;
      }
    };
  }, [stopDrone]);

  if (!open) return null;

  return (
    <div className="rounded-xl bg-black/85 border border-amber-400/35 p-3.5 text-white backdrop-blur-md text-xs w-80 max-w-[92vw] space-y-2.5 shadow-2xl">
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

      {/* Bộ lọc chọn nhanh: Tất cả / Thánh ca / Kinh nhạc */}
      <div className="flex items-center gap-1">
        {(
          [
            { id: 'all', label: 'Tất cả' },
            { id: 'hymn', label: 'Thánh ca' },
            { id: 'chant', label: 'Kinh nhạc' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterKind(tab.id)}
            className={`flex-1 rounded-lg py-1 text-[11px] font-medium transition ${
              filterKind === tab.id
                ? 'bg-amber-500/30 border border-amber-400/60 text-amber-200'
                : 'bg-white/5 text-white/70 hover:bg-white/10'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="space-y-1.5 max-h-44 overflow-y-auto pr-0.5">
        {visibleTracks.map((item) => {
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
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-[11px]">{item.title}</span>
                <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-white/10 text-amber-300 shrink-0">
                  {item.kind === 'hymn' ? 'Thánh ca' : 'Kinh nhạc'}
                </span>
              </div>
              <div className="text-[10px] text-white/60 mt-0.5">{item.subtitle}</div>
            </button>
          );
        })}
      </div>

      {/* Chế độ phát dài liên tục */}
      <label className="flex items-center justify-between rounded-lg bg-white/5 px-2.5 py-1.5 text-[11px] cursor-pointer">
        <span className="text-white/85">Chế độ phát dài liên tục (Lặp chuỗi)</span>
        <input
          type="checkbox"
          checked={continuousMode}
          onChange={(e) => setContinuousMode(e.target.checked)}
          className="accent-amber-400 cursor-pointer"
        />
      </label>

      {playing && (
        <div className="flex items-center justify-between rounded-lg bg-amber-500/10 border border-amber-400/20 px-2.5 py-1.5 text-[11px] text-amber-200">
          <span>Đang ngân vang ({track.kind === 'hymn' ? 'Thánh ca' : 'Kinh nhạc'})...</span>
          <span>
            Nhịp {noteStep + 1}/{track.melodyHz.length}
          </span>
        </div>
      )}

      <label className="block space-y-1 pt-0.5">
        <div className="flex justify-between text-[11px] text-white/75">
          <span>Âm lượng</span>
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
        {playing ? 'Dừng Phát' : 'Phát Dài Kinh Nhạc & Thánh Ca'}
      </button>
    </div>
  );
}