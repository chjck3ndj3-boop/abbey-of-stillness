import { useCallback, useEffect, useRef } from 'react';
import { AudioSettings } from '../../types/game';

interface AudioMixerProps {
  lang?: 'vi' | 'en' | 'es' | 'fr';
  settings: AudioSettings;
  onChange: (next: AudioSettings) => void;
  bellTriggerCount?: number;
}

export function AudioMixer({
  lang = 'vi', settings, onChange, bellTriggerCount = 0 }: AudioMixerProps) {
  const ctxRef = useRef<AudioContext | null>(null);
  const organGainRef = useRef<GainNode | null>(null);
  const rainGainRef = useRef<GainNode | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const lastTriggerRef = useRef<number>(bellTriggerCount);

  const ensureAudioEngine = useCallback(() => {
    if (typeof window === 'undefined') return null;

    if (!ctxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      const masterGain = ctx.createGain();
      masterGain.gain.value = settings.muted ? 0 : 1;
      masterGain.connect(ctx.destination);

      // 1. Organ Pad êm dịu (âm lượng thấp để làm nền tĩnh lặng)
      const organGain = ctx.createGain();
      organGain.gain.value = settings.organVolume * 0.06;
      organGain.connect(masterGain);

      const organFilter = ctx.createBiquadFilter();
      organFilter.type = 'lowpass';
      organFilter.frequency.value = 420;
      organFilter.connect(organGain);

      const chordFreqs = [130.81, 196.0, 246.94, 293.66];
      chordFreqs.forEach((freq) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        osc.connect(organFilter);
        osc.start();
      });

      // 2. Soft Rain (Pink noise lọc trầm)
      const rainGain = ctx.createGain();
      rainGain.gain.value = settings.rainVolume * 0.08;
      rainGain.connect(masterGain);

      const rainFilter = ctx.createBiquadFilter();
      rainFilter.type = 'lowpass';
      rainFilter.frequency.value = 680;
      rainFilter.connect(rainGain);

      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
        b6 = white * 0.115926;
      }

      const rainSource = ctx.createBufferSource();
      rainSource.buffer = noiseBuffer;
      rainSource.loop = true;
      rainSource.connect(rainFilter);
      rainSource.start();

      ctxRef.current = ctx;
      masterGainRef.current = masterGain;
      organGainRef.current = organGain;
      rainGainRef.current = rainGain;
    }

    if (ctxRef.current.state === 'suspended') {
      void ctxRef.current.resume();
    }

    return ctxRef.current;
  }, [settings.muted, settings.organVolume, settings.rainVolume]);

  // Bộ tổng hợp tiếng chuông vang thanh thoát, ngân dài 4.5 giây
  const playBellChime = useCallback(
    (forceUnmute = false) => {
      const ctx = ensureAudioEngine();
      if (!ctx || !masterGainRef.current) return;

      if (forceUnmute && settings.muted) {
        onChange({ ...settings, muted: false });
        masterGainRef.current.gain.setTargetAtTime(1, ctx.currentTime, 0.03);
      } else if (settings.muted) {
        return;
      }

      const now = ctx.currentTime;
      const vol = Math.max(0.15, settings.bellVolume);

      // Các họa âm đặc trưng của chuông đồng thánh đường (fundamental + hum + tierce + quint + nominal)
      const partials = [
        { freq: 220.0, amp: 0.42, decay: 4.6 },
        { freq: 440.0, amp: 0.34, decay: 3.8 },
        { freq: 523.25, amp: 0.22, decay: 2.9 },
        { freq: 659.25, amp: 0.18, decay: 2.3 },
        { freq: 880.0, amp: 0.14, decay: 1.7 },
        { freq: 1318.5, amp: 0.07, decay: 0.9 },
      ];

      partials.forEach(({ freq, amp, decay }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        // Nhịp gõ búa chuông tức thì rồi ngân vang ngân nga
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(amp * vol * 0.45, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

        osc.connect(gain);
        gain.connect(masterGainRef.current!);

        osc.start(now);
        osc.stop(now + decay + 0.05);
      });
    },
    [ensureAudioEngine, onChange, settings]
  );

  // Đồng bộ thay đổi thanh trượt âm lượng
  useEffect(() => {
    const ctx = ctxRef.current;
    if (!ctx) return;

    if (masterGainRef.current) {
      masterGainRef.current.gain.setTargetAtTime(settings.muted ? 0 : 1, ctx.currentTime, 0.05);
    }
    if (organGainRef.current) {
      organGainRef.current.gain.setTargetAtTime(settings.organVolume * 0.06, ctx.currentTime, 0.05);
    }
    if (rainGainRef.current) {
      rainGainRef.current.gain.setTargetAtTime(settings.rainVolume * 0.08, ctx.currentTime, 0.05);
    }
  }, [settings]);

  // Kích hoạt tiếng chuông khi bắt đầu giờ kinh hoặc thắp nến
  useEffect(() => {
    if (bellTriggerCount > lastTriggerRef.current) {
      lastTriggerRef.current = bellTriggerCount;
      playBellChime(true);
    }
  }, [bellTriggerCount, playBellChime]);

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        void ctxRef.current.close();
        ctxRef.current = null;
      }
    };
  }, []);

  const handleToggleMute = () => {
    const nextMuted = !settings.muted;
    ensureAudioEngine();
    onChange({ ...settings, muted: nextMuted });
    if (!nextMuted) {
      // Ngân nhẹ 1 hồi chuông xác nhận âm thanh đã mở
      setTimeout(() => playBellChime(false), 60);
    }
  };

  return (
    <div className="rounded-xl bg-black/65 border border-white/10 p-3 text-white backdrop-blur-md text-xs w-64 max-w-full space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-amber-300">{lang === 'vi' ? '\u00c2m Thanh & Chu\u00f4ng' : 'Ambient & Bell'}</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => playBellChime(true)}
            className="px-2.5 py-1 rounded-lg bg-amber-500 text-black font-semibold hover:bg-amber-400 active:scale-95 transition"
          >
            Ring Bell
          </button>
          <button
            type="button"
            onClick={handleToggleMute}
            className="px-2 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white/90"
          >
            {settings.muted ? 'Unmute' : 'Mute'}
          </button>
        </div>
      </div>

      <label className="block space-y-1">
        <div className="flex justify-between text-[11px] text-white/80">
          <span>{lang === 'vi' ? 'Chu\u00f4ng Th\u00e1nh \u0110\u01b0\u1eddng' : 'Sanctuary Bell'}</span>
          <span>{Math.round(settings.bellVolume * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={settings.bellVolume}
          onChange={(e) => {
            ensureAudioEngine();
            onChange({ ...settings, bellVolume: parseFloat(e.target.value), muted: false });
          }}
          className="w-full accent-amber-400 cursor-pointer"
        />
      </label>

      <label className="block space-y-1">
        <div className="flex justify-between text-[11px] text-white/80">
          <span>{lang === 'vi' ? '\u0110\u00e0n Organ N\u1ec1n' : 'Organ Pad'}</span>
          <span>{Math.round(settings.organVolume * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={settings.organVolume}
          onChange={(e) => {
            ensureAudioEngine();
            onChange({ ...settings, organVolume: parseFloat(e.target.value), muted: false });
          }}
          className="w-full accent-amber-400 cursor-pointer"
        />
      </label>

      <label className="block space-y-1">
        <div className="flex justify-between text-[11px] text-white/80">
          <span>{lang === 'vi' ? 'M\u01b0a Nh\u1eb9' : 'Soft Rain'}</span>
          <span>{Math.round(settings.rainVolume * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={settings.rainVolume}
          onChange={(e) => {
            ensureAudioEngine();
            onChange({ ...settings, rainVolume: parseFloat(e.target.value), muted: false });
          }}
          className="w-full accent-amber-400 cursor-pointer"
        />
      </label>
    </div>
  );
}