import { useEffect, useRef } from 'react';
import { AudioSettings } from '../../types/game';

interface AudioMixerProps {
  settings: AudioSettings;
  onChange: (next: AudioSettings) => void;
}

export function AudioMixer({ settings, onChange }: AudioMixerProps) {
  const ctxRef = useRef<AudioContext | null>(null);
  const rainGainRef = useRef<GainNode | null>(null);
  const organGainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    if (settings.muted) {
      if (rainGainRef.current) rainGainRef.current.gain.value = 0;
      if (organGainRef.current) organGainRef.current.gain.value = 0;
      return;
    }

    if (!ctxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      ctxRef.current = ctx;

      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.04;
      }

      const rainSource = ctx.createBufferSource();
      rainSource.buffer = noiseBuffer;
      rainSource.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 900;

      const rainGain = ctx.createGain();
      rainGain.gain.value = settings.rainVolume * 0.35;
      rainSource.connect(filter).connect(rainGain).connect(ctx.destination);
      rainSource.start();
      rainGainRef.current = rainGain;

      const organGain = ctx.createGain();
      organGain.gain.value = settings.organVolume * 0.12;
      organGain.connect(ctx.destination);
      organGainRef.current = organGain;

      [130.81, 196.0, 329.63].forEach((freq) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        osc.connect(organGain);
        osc.start();
      });
    } else {
      if (ctxRef.current.state === 'suspended') {
        ctxRef.current.resume();
      }
      if (rainGainRef.current) rainGainRef.current.gain.value = settings.rainVolume * 0.35;
      if (organGainRef.current) organGainRef.current.gain.value = settings.organVolume * 0.12;
    }
  }, [settings]);

  return (
    <div className="rounded-xl bg-black/60 p-3 text-white backdrop-blur-md text-xs space-y-2 w-60">
      <div className="flex items-center justify-between font-medium">
        <span>Ambient Sound</span>
        <button
          type="button"
          onClick={() => onChange({ ...settings, muted: !settings.muted })}
          className="px-2 py-0.5 rounded bg-white/15 hover:bg-white/25"
        >
          {settings.muted ? 'Unmute' : 'Mute'}
        </button>
      </div>

      <label className="block">
        <span className="flex justify-between">
          <span>Organ Pad</span>
          <span>{Math.round(settings.organVolume * 100)}%</span>
        </span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={settings.organVolume}
          onChange={(e) => onChange({ ...settings, organVolume: Number(e.target.value) })}
          className="w-full"
        />
      </label>

      <label className="block">
        <span className="flex justify-between">
          <span>Soft Rain</span>
          <span>{Math.round(settings.rainVolume * 100)}%</span>
        </span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={settings.rainVolume}
          onChange={(e) => onChange({ ...settings, rainVolume: Number(e.target.value) })}
          className="w-full"
        />
      </label>
    </div>
  );
}
