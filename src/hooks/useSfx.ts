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

/**
 * Calm, whisper-soft acoustic UI feedback (inspired by Things 3 & iOS subtle haptics).
 */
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

  const playSoundInternal = useCallback(
    (type: SfxType, force = false) => {
      if (!sfxEnabled && !force) return;
      const ctx = getContext();
      if (!ctx) return;

      const t = ctx.currentTime;

      switch (type) {
        case 'click': {
          // Soft wooden droplet tap (18ms)
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(320, t);
          osc.frequency.exponentialRampToValueAtTime(140, t + 0.02);

          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.055, t);
          gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.022);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.024);
          break;
        }

        case 'toggleOn':
        case 'toggleOff': {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(type === 'toggleOn' ? 380 : 480, t);
          osc.frequency.exponentialRampToValueAtTime(type === 'toggleOn' ? 520 : 340, t + 0.04);

          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.05, t);
          gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.045);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.05);
          break;
        }

        case 'marker': {
          // Gentle warm air pop on text highlight
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(280, t);
          osc.frequency.exponentialRampToValueAtTime(460, t + 0.045);

          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.06, t);
          gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.055);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.06);
          break;
        }

        case 'stamp': {
          // Soft card settle tone
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(440, t);
          osc.frequency.exponentialRampToValueAtTime(587.33, t + 0.07);

          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.065, t);
          gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.11);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.12);
          break;
        }

        case 'success': {
          // Soft Things-3-like fifth interval (D5 -> A5)
          const notes = [587.33, 880];
          notes.forEach((freq, idx) => {
            const start = t + idx * 0.07;
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, start);

            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.075, start);
            gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.24);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.25);
          });
          break;
        }

        case 'error': {
          // Gentle muted low double-tap (non-startling)
          const notes = [220, 185];
          notes.forEach((freq, idx) => {
            const start = t + idx * 0.07;
            const osc = ctx.createOscillator();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, start);

            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.065, start);
            gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.1);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.11);
          });
          break;
        }

        case 'fanfare': {
          // Warm harp-like 3-note chord (D5 - F#5 - A5)
          const notes = [587.33, 739.99, 880];
          notes.forEach((freq, idx) => {
            const start = t + idx * 0.08;
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, start);

            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.075, start);
            gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.42);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.44);
          });
          break;
        }
      }
    },
    [getContext, sfxEnabled]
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
