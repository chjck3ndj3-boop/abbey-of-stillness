import { useCallback, useEffect, useRef, useState } from 'react';
import { SACRED_CHANT_TRACKS, SacredChantTrack } from '../../services/chantService';

interface ChantPlayerPanelProps {
  open: boolean;
  onClose: () => void;
}

export function ChantPlayerPanel({ open, onClose }: ChantPlayerPanelProps) {
  const [selectedId, setSelectedId] = useState<string>(SACRED_CHANT_TRACKS[0].id);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.55);

  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const stepIdxRef = useRef(0);

  const track: SacredChantTrack =
    SACRED_CHANT_TRACKS.find((item) => item.id === selectedId) ?? SACRED_CHANT_TRACKS[0];

  const triggerChord = useCallback(
    (freqs: number[]) => {
      if (typeof window === 'undefined') return;
      if (!ctxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const master = ctx.createGain();
        master.gain.value = volume * 0.22;
        master.connect(ctx.destination);
        ctxRef.current = ctx;
        gainRef.current = master;
      }

      const ctx = ctxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      if (!gainRef.current) return;

      const now = ctx.currentTime;
      const duration = Math.max(2.2, track.tempoMs / 1000);

      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const voiceGain = ctx.createGain();
        // Pha trộn sine + triangle lọc trầm để tạo tiếng ngân ấm như hợp xướng kinh nhạc
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        voiceGain.gain.setValueAtTime(0.0001, now);
        voiceGain.gain.linearRampToValueAtTime(0.32 / freqs.length, now + 0.65);
        voiceGain.gain.setValueAtTime(0.28 / freqs.length, now + duration * 0.65);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(voiceGain);
        voiceGain.connect(gainRef.current!);

        osc.start(now);
        osc.stop(now + duration + 0.08);
      });
    },
    [track.tempoMs, volume]
  );

  useEffect(() => {
    if (gainRef.current && ctxRef.current) {
      gainRef.current.gain.setTargetAtTime(
        playing ? volume * 0.22 : 0.0001,
        ctxRef.current.currentTime,
        0.08
      );
    }
  }, [playing, volume]);

  useEffect(() => {
    if (!playing) return;
    stepIdxRef.current = 0;
    triggerChord(track.chords[0]);

    const timer = window.setInterval(() => {
      stepIdxRef.current = (stepIdxRef.current + 1) % track.chords.length;
      triggerChord(track.chords[stepIdxRef.current]);
    }, track.tempoMs);

    return () => window.clearInterval(timer);
  }, [playing, track, triggerChord]);

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        void ctxRef.current.close();
        ctxRef.current = null;
      }
    };
  }, []);

  if (!open) return null;

  return (
    <div className="rounded-xl bg-black/75 border border-amber-400/25 p-3 text-white backdrop-blur-md text-xs w-72 max-w-full space-y-2.5 shadow-xl">
      <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
        <span className="font-semibold text-amber-300">Sacred Chant (Kinh Nhạc)</span>
        <button
          type="button"
          onClick={() => {
            setPlaying(false);
            onClose();
          }}
          className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[11px] text-white/80"
        >
          Close
        </button>
      </div>

      <div className="space-y-1">
        {SACRED_CHANT_TRACKS.map((item) => {
          const active = item.id === track.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedId(item.id);
                if (playing) {
                  stepIdxRef.current = 0;
                  triggerChord(item.chords[0]);
                }
              }}
              className={`w-full text-left rounded-lg px-2.5 py-1.5 transition ${
                active
                  ? 'bg-amber-500/25 border border-amber-400/50 text-amber-200'
                  : 'bg-white/5 hover:bg-white/10 text-white/85'
              }`}
            >
              <div className="font-medium text-[11px]">{item.title}</div>
              <div className="text-[10px] text-white/60">{item.subtitle}</div>
            </button>
          );
        })}
      </div>

      <label className="block space-y-1 pt-0.5">
        <div className="flex justify-between text-[11px] text-white/75">
          <span>Chant Volume</span>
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
        className={`w-full rounded-lg py-1.5 font-semibold transition ${
          playing
            ? 'bg-rose-500/85 hover:bg-rose-500 text-white'
            : 'bg-amber-500 hover:bg-amber-400 text-black'
        }`}
      >
        {playing ? 'Stop Chant (Dừng kinh nhạc)' : 'Play Chant (Phát kinh nhạc)'}
      </button>
    </div>
  );
}