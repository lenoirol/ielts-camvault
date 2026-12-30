import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  buildBackupPayload,
  parseBackupJson,
  vocabRepository,
} from '../services/storageService';
import type { PracticeAttempt, VocabCard, VocabCardDraft } from '../types/vocab';
import { gradeCardSRS, isCardDue } from '../utils/srs';

export function useVocabVault() {
  const [cards, setCards] = useState<VocabCard[]>([]);
  const [practiceLogs, setPracticeLogs] = useState<PracticeAttempt[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    Promise.all([vocabRepository.getAllCards(), vocabRepository.getPracticeLogs()]).then(
      ([loadedCards, loadedLogs]) => {
        if (!mounted) return;
        setCards(loadedCards);
        setPracticeLogs(loadedLogs);
        setIsLoading(false);
      }
    );
    return () => {
      mounted = false;
    };
  }, []);

  const addCard = useCallback(async (draft: VocabCardDraft) => {
    const created = await vocabRepository.createCard(draft);
    setCards((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateCard = useCallback(async (id: string, patch: Partial<VocabCard>) => {
    const updated = await vocabRepository.updateCard(id, patch);
    setCards((prev) => prev.map((c) => (c.id === id ? updated : c)));
    return updated;
  }, []);

  const deleteCard = useCallback(async (id: string) => {
    await vocabRepository.deleteCard(id);
    setCards((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const reviewCard = useCallback(
    async (card: VocabCard, remembered: boolean) => {
      const srsPatch = gradeCardSRS(card, remembered);
      return updateCard(card.id, srsPatch);
    },
    [updateCard]
  );

  const toggleWritingBank = useCallback(
    async (card: VocabCard) => {
      return updateCard(card.id, { isWritingBank: !card.isWritingBank });
    },
    [updateCard]
  );

  const savePracticeSentence = useCallback(
    async (cardId: string, phrase: string, sentence: string) => {
      if (!sentence.trim()) return null;
      const entry = await vocabRepository.addPracticeLog(cardId, phrase, sentence);
      setPracticeLogs((prev) => [entry, ...prev]);
      return entry;
    },
    []
  );

  const exportJson = useCallback(() => {
    const payload = buildBackupPayload(cards, practiceLogs);
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const dateStamp = new Date().toISOString().slice(0, 10);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ielts-camvault-backup-${dateStamp}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [cards, practiceLogs]);

  const importJsonText = useCallback(
    async (jsonText: string, mode: 'merge' | 'replace' = 'merge') => {
      const parsedCards = parseBackupJson(jsonText);
      const nextCards = await vocabRepository.importCards(parsedCards, mode);
      setCards(nextCards);
      return parsedCards.length;
    },
    []
  );

  const dueCards = useMemo(() => {
    const now = new Date();
    return cards.filter((c) => isCardDue(c, now));
  }, [cards]);

  const stats = useMemo(() => {
    const writingBankCount = cards.filter((c) => c.isWritingBank).length;
    const masteredCount = cards.filter((c) => c.srsLevel >= 4).length;
    return {
      total: cards.length,
      dueToday: dueCards.length,
      writingBank: writingBankCount,
      mastered: masteredCount,
    };
  }, [cards, dueCards.length]);

  return {
    cards,
    dueCards,
    practiceLogs,
    stats,
    isLoading,
    addCard,
    updateCard,
    deleteCard,
    reviewCard,
    toggleWritingBank,
    savePracticeSentence,
    exportJson,
    importJsonText,
  };
}
