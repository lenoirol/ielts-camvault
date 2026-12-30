import { useCallback, useEffect, useState } from 'react';
import type { AccentType } from '../types/vocab';

const ACCENT_STORAGE_KEY = 'ielts_camvault_accent_v1';

export function useSpeech() {
  const [accent, setAccentState] = useState<AccentType>(() => {
    const saved = localStorage.getItem(ACCENT_STORAGE_KEY);
    return saved === 'en-US' ? 'en-US' : 'en-GB';
  });
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);

  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    if (!isSupported) return;

    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      if (available.length > 0) {
        setVoices(available);
      }
    };

    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    };
  }, [isSupported]);

  const setAccent = useCallback((next: AccentType) => {
    setAccentState(next);
    localStorage.setItem(ACCENT_STORAGE_KEY, next);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setSpeakingKey(null);
    }
  }, []);

  const pickBestVoice = useCallback(
    (targetAccent: AccentType): SpeechSynthesisVoice | undefined => {
      if (voices.length === 0) return undefined;
      const normalizedTarget = targetAccent.toLowerCase();

      const exactMatches = voices.filter(
        (v) => v.lang.toLowerCase().replace('_', '-') === normalizedTarget
      );

      const preferredNames =
        targetAccent === 'en-GB'
          ? ['Google UK English Female', 'Google UK English Male', 'Daniel', 'Serena', 'Kate', 'Martha', 'Arthur']
          : ['Google US English', 'Samantha', 'Ava', 'Allison', 'Alex', 'Aaron'];

      for (const name of preferredNames) {
        const match = exactMatches.find((v) => v.name.includes(name));
        if (match) return match;
      }

      if (exactMatches.length > 0) return exactMatches[0];

      // Prefix fallback (e.g. en_GB or any English voice)
      return (
        voices.find((v) => v.lang.toLowerCase().startsWith(normalizedTarget.slice(0, 2))) ??
        undefined
      );
    },
    [voices]
  );

  const stop = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setSpeakingKey(null);
  }, [isSupported]);

  const speak = useCallback(
    (text: string, key?: string, rate = 0.96) => {
      if (!isSupported || !text.trim()) return;

      if (key && speakingKey === key) {
        window.speechSynthesis.cancel();
        setSpeakingKey(null);
        return;
      }

      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text.trim());
      utterance.lang = accent;
      utterance.rate = rate;

      const chosenVoice = pickBestVoice(accent);
      if (chosenVoice) {
        utterance.voice = chosenVoice;
      }

      const activeKey = key ?? text;
      setSpeakingKey(activeKey);

      utterance.onend = () => {
        setSpeakingKey((prev) => (prev === activeKey ? null : prev));
      };
      utterance.onerror = () => {
        setSpeakingKey((prev) => (prev === activeKey ? null : prev));
      };

      window.speechSynthesis.speak(utterance);
    },
    [accent, isSupported, pickBestVoice, speakingKey]
  );

  return {
    accent,
    setAccent,
    speak,
    stop,
    speakingKey,
    isSupported,
  };
}
