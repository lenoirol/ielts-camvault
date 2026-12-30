import { useCallback, useEffect, useRef, useState } from 'react';
import type { AccentType, NeuralVoiceId, SpeechSpeed } from '../types/vocab';

const ACCENT_STORAGE_KEY = 'ielts_camvault_accent_v1';
const UK_VOICE_KEY = 'ielts_camvault_uk_voice_v1';
const US_VOICE_KEY = 'ielts_camvault_us_voice_v1';
const SPEED_STORAGE_KEY = 'ielts_camvault_speech_speed_v1';
const AUDIO_CACHE_NAME = 'camvault-neural-tts-v1';

export interface NeuralVoiceOption {
  id: NeuralVoiceId;
  accent: AccentType;
  label: string;
  desc: string;
}

export const NEURAL_VOICE_OPTIONS: NeuralVoiceOption[] = [
  {
    id: 'en-GB-SoniaNeural',
    accent: 'en-GB',
    label: 'Sonia · UK Nữ',
    desc: 'Chuẩn BBC & IELTS Listening',
  },
  {
    id: 'en-GB-RyanNeural',
    accent: 'en-GB',
    label: 'Ryan · UK Nam',
    desc: 'Giọng học thuật trầm ấm',
  },
  {
    id: 'en-US-AvaMultilingualNeural',
    accent: 'en-US',
    label: 'Ava HD · US Nữ',
    desc: 'Tự nhiên, truyền cảm',
  },
  {
    id: 'en-US-AndrewMultilingualNeural',
    accent: 'en-US',
    label: 'Andrew HD · US Nam',
    desc: 'Giọng đọc Podcast rõ nét',
  },
];

const ROBOTIC_VOICE_BLACKLIST = [
  'albert',
  'bad news',
  'bahh',
  'bells',
  'boing',
  'bubbles',
  'cellos',
  'fred',
  'good news',
  'jester',
  'organ',
  'superstar',
  'trinoids',
  'whisper',
  'wobble',
  'zarvox',
  'espeak',
];

export function useSpeech() {
  const [accent, setAccentState] = useState<AccentType>(() => {
    const saved = localStorage.getItem(ACCENT_STORAGE_KEY);
    return saved === 'en-US' ? 'en-US' : 'en-GB';
  });

  const [ukVoice, setUkVoiceState] = useState<NeuralVoiceId>(() => {
    const saved = localStorage.getItem(UK_VOICE_KEY);
    return saved === 'en-GB-RyanNeural' ? 'en-GB-RyanNeural' : 'en-GB-SoniaNeural';
  });

  const [usVoice, setUsVoiceState] = useState<NeuralVoiceId>(() => {
    const saved = localStorage.getItem(US_VOICE_KEY);
    return saved === 'en-US-AndrewMultilingualNeural'
      ? 'en-US-AndrewMultilingualNeural'
      : 'en-US-AvaMultilingualNeural';
  });

  const [speed, setSpeedState] = useState<SpeechSpeed>(() => {
    const saved = localStorage.getItem(SPEED_STORAGE_KEY);
    return saved === 'slow' ? 'slow' : 'normal';
  });

  const [speakingKey, setSpeakingKey] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeObjectUrlRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const activeVoice: NeuralVoiceId = accent === 'en-GB' ? ukVoice : usVoice;

  const cleanupPlayback = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute('src');
    }
    if (activeObjectUrlRef.current) {
      URL.revokeObjectURL(activeObjectUrlRef.current);
      activeObjectUrlRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  useEffect(() => {
    return () => {
      cleanupPlayback();
    };
  }, [cleanupPlayback]);

  const stop = useCallback(() => {
    cleanupPlayback();
    setSpeakingKey(null);
  }, [cleanupPlayback]);

  const setAccent = useCallback(
    (next: AccentType) => {
      setAccentState(next);
      localStorage.setItem(ACCENT_STORAGE_KEY, next);
      stop();
    },
    [stop]
  );

  const selectVoice = useCallback(
    (voiceId: NeuralVoiceId) => {
      if (voiceId.startsWith('en-GB')) {
        setUkVoiceState(voiceId);
        localStorage.setItem(UK_VOICE_KEY, voiceId);
        setAccentState('en-GB');
        localStorage.setItem(ACCENT_STORAGE_KEY, 'en-GB');
      } else {
        setUsVoiceState(voiceId);
        localStorage.setItem(US_VOICE_KEY, voiceId);
        setAccentState('en-US');
        localStorage.setItem(ACCENT_STORAGE_KEY, 'en-US');
      }
      stop();
    },
    [stop]
  );

  const toggleSpeed = useCallback(() => {
    setSpeedState((prev) => {
      const next: SpeechSpeed = prev === 'normal' ? 'slow' : 'normal';
      localStorage.setItem(SPEED_STORAGE_KEY, next);
      return next;
    });
    stop();
  }, [stop]);

  const speakBrowserOfflineFallback = useCallback(
    (cleanText: string, activeKey: string) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setSpeakingKey(null);
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = accent;
      utterance.rate = speed === 'slow' ? 0.84 : 0.96;

      const allVoices = window.speechSynthesis.getVoices().filter((v) => {
        const lower = v.name.toLowerCase();
        return !ROBOTIC_VOICE_BLACKLIST.some((bad) => lower.includes(bad));
      });

      const langMatches = allVoices.filter(
        (v) => v.lang.toLowerCase().replace('_', '-') === accent.toLowerCase()
      );

      // Strongly prefer Enhanced / Premium / Natural / Siri voices when offline
      const qualityBoost = (v: SpeechSynthesisVoice): number => {
        const n = v.name.toLowerCase();
        let score = 0;
        if (n.includes('natural')) score += 50;
        if (n.includes('premium')) score += 45;
        if (n.includes('enhanced')) score += 40;
        if (n.includes('siri')) score += 35;
        if (n.includes('google')) score += 25;
        if (!v.localService) score += 15;
        return score;
      };

      const best = [...langMatches].sort((a, b) => qualityBoost(b) - qualityBoost(a))[0];
      if (best) {
        utterance.voice = best;
      }

      utterance.onend = () => {
        setSpeakingKey((prev) => (prev === activeKey ? null : prev));
      };
      utterance.onerror = () => {
        setSpeakingKey((prev) => (prev === activeKey ? null : prev));
      };

      window.speechSynthesis.speak(utterance);
    },
    [accent, speed]
  );

  const speak = useCallback(
    async (text: string, key?: string) => {
      const cleanText = text.replace(/\s+/g, ' ').trim();
      if (!cleanText) return;

      const activeKey = key ?? cleanText;
      if (speakingKey === activeKey) {
        stop();
        return;
      }

      cleanupPlayback();
      setSpeakingKey(activeKey);

      // Ensure shared HTMLAudioElement exists synchronously during user gesture (crucial for iOS Safari)
      if (!audioRef.current && typeof Audio !== 'undefined') {
        audioRef.current = new Audio();
        audioRef.current.preload = 'auto';
      }

      const ttsPath = `/api/tts?voice=${encodeURIComponent(activeVoice)}&speed=${speed}&text=${encodeURIComponent(
        cleanText
      )}`;

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        let audioBlob: Blob | null = null;

        // 1. Check persistent browser CacheStorage first (instant 0ms & works 100% offline!)
        if (typeof caches !== 'undefined') {
          try {
            const cache = await caches.open(AUDIO_CACHE_NAME);
            const cachedRes = await cache.match(ttsPath);
            if (cachedRes && cachedRes.ok) {
              audioBlob = await cachedRes.blob();
            }
          } catch {
            // Ignore CacheStorage errors in private browsing
          }
        }

        // 2. Fetch studio Neural TTS MP3 from /api/tts if not cached locally
        if (!audioBlob) {
          if (typeof navigator !== 'undefined' && !navigator.onLine) {
            throw new Error('Offline uncached');
          }

          const res = await fetch(ttsPath, { signal: controller.signal });
          if (!res.ok) {
            throw new Error(`TTS API returned ${res.status}`);
          }

          const provider = res.headers.get('x-tts-provider');
          const cloned = res.clone();
          audioBlob = await res.blob();

          // Permanently cache studio Edge Neural MP3s on device for offline PWA playback
          if (typeof caches !== 'undefined' && provider === 'edge-neural') {
            caches
              .open(AUDIO_CACHE_NAME)
              .then((cache) => cache.put(ttsPath, cloned))
              .catch(() => {});
          }
        }

        if (controller.signal.aborted) return;

        const objectUrl = URL.createObjectURL(audioBlob);
        activeObjectUrlRef.current = objectUrl;

        const player = audioRef.current!;
        player.src = objectUrl;
        player.onended = () => {
          setSpeakingKey((prev) => (prev === activeKey ? null : prev));
        };
        player.onerror = () => {
          speakBrowserOfflineFallback(cleanText, activeKey);
        };

        await player.play();
      } catch (err) {
        if (controller.signal.aborted) return;
        console.warn('Neural TTS unavailable, using filtered system voice fallback:', err);
        speakBrowserOfflineFallback(cleanText, activeKey);
      }
    },
    [activeVoice, cleanupPlayback, speakBrowserOfflineFallback, speakingKey, speed, stop]
  );

  return {
    accent,
    setAccent,
    activeVoice,
    selectVoice,
    speed,
    toggleSpeed,
    speak,
    stop,
    speakingKey,
    isSupported: true,
  };
}
