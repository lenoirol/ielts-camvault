import { useCallback, useRef, useState } from 'react';

const SFX_STORAGE_KEY = 'ielts_camvault_sfx_v1';

export type SfxType =
  | 'click'
  | 'toggleOn'
  | 'toggleOff'
  | 'marker'
  | 'stamp'
  | 'success'
  | 'error'
  | 'fanfare';

export function useSfx() {
  const [sfxEnabled, setSfxEnabledState] = useState<boolean>(() => {
    const saved = localStorage.getItem(SFX_STORAGE_KEY);
    return saved === null ? true : saved === 'true';
  });

  const audioCtxRef = useRef<AudioContext | null>(null);

  const getContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    if (!audioCtxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const createNoiseBuffer = useCallback((ctx: AudioContext, durationSec = 0.04) => {
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }, []);

  const playSoundInternal = useCallback(
    (type: SfxType, force = false) => {
      if (!sfxEnabled && !force) return;
      const ctx = getContext();
      if (!ctx) return;

      const t = ctx.currentTime;

      switch (type) {
        case 'click': {
          // Tactile mechanical key switch "thock"
          const noise = ctx.createBufferSource();
          noise.buffer = createNoiseBuffer(ctx, 0.025);
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(1400, t);
          filter.Q.setValueAtTime(1.8, t);

          const nGain = ctx.createGain();
          nGain.gain.setValueAtTime(0.16, t);
          nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.02);

          const osc = ctx.createOscillator();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(150, t);
          osc.frequency.exponentialRampToValueAtTime(42, t + 0.028);

          const oGain = ctx.createGain();
          oGain.gain.setValueAtTime(0.22, t);
          oGain.gain.exponentialRampToValueAtTime(0.001, t + 0.028);

          noise.connect(filter);
          filter.connect(nGain);
          nGain.connect(ctx.destination);

          osc.connect(oGain);
          oGain.connect(ctx.destination);

          noise.start(t);
          osc.start(t);
          noise.stop(t + 0.025);
          osc.stop(t + 0.03);
          break;
        }

        case 'toggleOn':
        case 'toggleOff': {
          const osc = ctx.createOscillator();
          osc.type = 'square';
          const startFreq = type === 'toggleOn' ? 320 : 480;
          const endFreq = type === 'toggleOn' ? 540 : 260;
          osc.frequency.setValueAtTime(startFreq, t);
          osc.frequency.exponentialRampToValueAtTime(endFreq, t + 0.045);

          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(1800, t);

          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.09, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);

          osc.connect(lp);
          lp.connect(gain);
          gain.connect(ctx.destination);

          osc.start(t);
          osc.stop(t + 0.055);
          break;
        }

        case 'marker': {
          // Highlighter swipe + crisp pop
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(240, t);
          osc.frequency.exponentialRampToValueAtTime(620, t + 0.055);

          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.16, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.07);
          break;
        }

        case 'stamp': {
          // Physical index-card stamp snap
          const noise = ctx.createBufferSource();
          noise.buffer = createNoiseBuffer(ctx, 0.045);
          const bp = ctx.createBiquadFilter();
          bp.type = 'lowpass';
          bp.frequency.setValueAtTime(900, t);

          const nGain = ctx.createGain();
          nGain.gain.setValueAtTime(0.24, t);
          nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);

          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(110, t);
          osc.frequency.exponentialRampToValueAtTime(38, t + 0.055);

          const oGain = ctx.createGain();
          oGain.gain.setValueAtTime(0.3, t);
          oGain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);

          noise.connect(bp);
          bp.connect(nGain);
          nGain.connect(ctx.destination);

          osc.connect(oGain);
          oGain.connect(ctx.destination);

          noise.start(t);
          osc.start(t);
          noise.stop(t + 0.045);
          osc.stop(t + 0.065);
          break;
        }

        case 'success': {
          // Crisp 2-note analog chime (C5 -> G5)
          const notes = [523.25, 783.99];
          notes.forEach((freq, idx) => {
            const start = t + idx * 0.065;
            const osc = ctx.createOscillator();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, start);

            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.16, start);
            gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.22);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.23);
          });
          break;
        }

        case 'error': {
          // Warm woody buzz/thud (non-harsh)
          const notes = [175, 130];
          notes.forEach((freq, idx) => {
            const start = t + idx * 0.075;
            const osc = ctx.createOscillator();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, start);

            const lp = ctx.createBiquadFilter();
            lp.type = 'lowpass';
            lp.frequency.setValueAtTime(520, start);

            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.14, start);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.11);

            osc.connect(lp);
            lp.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.12);
          });
          break;
        }

        case 'fanfare': {
          // 4-note celebratory major 7th synth chord arpeggio
          const notes = [523.25, 659.25, 783.99, 1046.5];
          notes.forEach((freq, idx) => {
            const start = t + idx * 0.07;
            const osc = ctx.createOscillator();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, start);

            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.15, start);
            gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.36);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.38);
          });
          break;
        }
      }
    },
    [createNoiseBuffer, getContext, sfxEnabled]
  );

  const playSfx = useCallback(
    (type: SfxType) => {
      playSoundInternal(type, false);
    },
    [playSoundInternal]
  );

  const toggleSfx = useCallback(() => {
    setSfxEnabledState((prev) => {
      const next = !prev;
      localStorage.setItem(SFX_STORAGE_KEY, String(next));
      if (next) {
        playSoundInternal('toggleOn', true);
      }
      return next;
    });
  }, [playSoundInternal]);

  return {
    sfxEnabled,
    toggleSfx,
    playSfx,
  };
}
