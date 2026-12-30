import { createSeedCards } from '../data/seedCards';
import type { BackupPayload, PracticeAttempt, SkillType, VocabCard, VocabCardDraft } from '../types/vocab';

const CARDS_STORAGE_KEY = 'ielts_camvault_cards_v1';
const PRACTICE_STORAGE_KEY = 'ielts_camvault_practice_v1';

const VALID_SKILLS: SkillType[] = ['Reading', 'Listening', 'Writing', 'Speaking'];

/**
 * Storage contract designed to decouple UI/hooks from persistence implementation.
 * To migrate to Supabase later, implement `IVocabRepository` with `supabase.from('vocab_cards')`.
 */
export interface IVocabRepository {
  getAllCards(): Promise<VocabCard[]>;
  createCard(draft: VocabCardDraft): Promise<VocabCard>;
  updateCard(id: string, patch: Partial<VocabCard>): Promise<VocabCard>;
  deleteCard(id: string): Promise<void>;
  importCards(incoming: VocabCard[], mode: 'merge' | 'replace'): Promise<VocabCard[]>;
  resetToSeed(): Promise<VocabCard[]>;
  getPracticeLogs(): Promise<PracticeAttempt[]>;
  addPracticeLog(cardId: string, phrase: string, sentence: string): Promise<PracticeAttempt>;
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `card-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function sanitizeCard(raw: unknown): VocabCard | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const phrase = typeof obj.phrase === 'string' ? obj.phrase.trim() : '';
  const meaning = typeof obj.meaning === 'string' ? obj.meaning.trim() : '';
  const contextSentence = typeof obj.contextSentence === 'string' ? obj.contextSentence.trim() : '';
  if (!phrase || !contextSentence) return null;

  const rawSource = (obj.source && typeof obj.source === 'object' ? obj.source : {}) as Record<
    string,
    unknown
  >;
  const rawSkill = typeof rawSource.skill === 'string' ? rawSource.skill : 'Reading';
  const skill: SkillType = VALID_SKILLS.includes(rawSkill as SkillType)
    ? (rawSkill as SkillType)
    : 'Reading';

  const nowIso = new Date().toISOString();
  const srsRaw = typeof obj.srsLevel === 'number' ? obj.srsLevel : Number(obj.srsLevel ?? 1);
  const srsLevel = Number.isFinite(srsRaw) ? Math.min(5, Math.max(1, Math.round(srsRaw))) : 1;

  const topics = Array.isArray(obj.topics)
    ? obj.topics
        .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
        .map((t) => t.trim())
    : [];

  return {
    id: typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : generateId(),
    phrase,
    meaning: meaning || 'Chưa cập nhật nghĩa',
    contextSentence,
    paraphrase: typeof obj.paraphrase === 'string' ? obj.paraphrase.trim() : '',
    source: {
      book: typeof rawSource.book === 'string' && rawSource.book.trim() ? rawSource.book.trim() : 'Cam 21',
      test: typeof rawSource.test === 'string' && rawSource.test.trim() ? rawSource.test.trim() : 'Test 1',
      skill,
      part: typeof rawSource.part === 'string' && rawSource.part.trim() ? rawSource.part.trim() : 'P1',
    },
    topics,
    isWritingBank: Boolean(obj.isWritingBank),
    srsLevel,
    nextReviewAt:
      typeof obj.nextReviewAt === 'string' && !Number.isNaN(Date.parse(obj.nextReviewAt))
        ? obj.nextReviewAt
        : nowIso,
    createdAt:
      typeof obj.createdAt === 'string' && !Number.isNaN(Date.parse(obj.createdAt))
        ? obj.createdAt
        : nowIso,
  };
}

class LocalStorageVocabRepository implements IVocabRepository {
  private readRawCards(): VocabCard[] {
    try {
      const stored = localStorage.getItem(CARDS_STORAGE_KEY);
      if (stored === null) {
        const seeded = createSeedCards();
        this.writeRawCards(seeded);
        return seeded;
      }
      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed)) {
        const seeded = createSeedCards();
        this.writeRawCards(seeded);
        return seeded;
      }
      // If localStorage exists as empty array on very first empty state vs intentional delete:
      // Note: prompt specifies "Khi mở app lần đầu (nếu localStorage trống), hãy nạp sẵn 6 thẻ mẫu".
      if (parsed.length === 0 && !localStorage.getItem(`${CARDS_STORAGE_KEY}_initialized`)) {
        const seeded = createSeedCards();
        this.writeRawCards(seeded);
        return seeded;
      }
      const valid = parsed.map(sanitizeCard).filter((c): c is VocabCard => c !== null);
      return valid;
    } catch {
      const seeded = createSeedCards();
      this.writeRawCards(seeded);
      return seeded;
    }
  }

  private writeRawCards(cards: VocabCard[]): void {
    localStorage.setItem(CARDS_STORAGE_KEY, JSON.stringify(cards));
    localStorage.setItem(`${CARDS_STORAGE_KEY}_initialized`, 'true');
  }

  async getAllCards(): Promise<VocabCard[]> {
    return this.readRawCards();
  }

  async createCard(draft: VocabCardDraft): Promise<VocabCard> {
    const cards = this.readRawCards();
    const now = new Date().toISOString();
    const newCard: VocabCard = {
      id: generateId(),
      phrase: draft.phrase.trim(),
      meaning: draft.meaning.trim(),
      contextSentence: draft.contextSentence.trim(),
      paraphrase: draft.paraphrase.trim(),
      source: {
        book: draft.source.book.trim() || 'Cam 21',
        test: draft.source.test.trim() || 'Test 1',
        skill: draft.source.skill,
        part: draft.source.part.trim() || 'P1',
      },
      topics: draft.topics.map((t) => t.trim()).filter(Boolean),
      isWritingBank: draft.isWritingBank,
      srsLevel: 1,
      nextReviewAt: now,
      createdAt: now,
    };
    const updated = [newCard, ...cards];
    this.writeRawCards(updated);
    return newCard;
  }

  async updateCard(id: string, patch: Partial<VocabCard>): Promise<VocabCard> {
    const cards = this.readRawCards();
    const idx = cards.findIndex((c) => c.id === id);
    if (idx === -1) {
      throw new Error('Không tìm thấy thẻ để cập nhật.');
    }
    const merged: VocabCard = {
      ...cards[idx],
      ...patch,
      id: cards[idx].id,
      source: patch.source ? { ...cards[idx].source, ...patch.source } : cards[idx].source,
    };
    const nextCards = [...cards];
    nextCards[idx] = merged;
    this.writeRawCards(nextCards);
    return merged;
  }

  async deleteCard(id: string): Promise<void> {
    const cards = this.readRawCards().filter((c) => c.id !== id);
    this.writeRawCards(cards);
  }

  async importCards(incoming: VocabCard[], mode: 'merge' | 'replace'): Promise<VocabCard[]> {
    const sanitized = incoming.map(sanitizeCard).filter((c): c is VocabCard => c !== null);
    if (sanitized.length === 0) {
      throw new Error('File JSON không chứa thẻ VocabCard hợp lệ.');
    }

    if (mode === 'replace') {
      this.writeRawCards(sanitized);
      return sanitized;
    }

    const existing = this.readRawCards();
    const mapById = new Map<string, VocabCard>();
    for (const card of existing) {
      mapById.set(card.id, card);
    }
    for (const card of sanitized) {
      // Deduplicate either by id or exact phrase + contextSentence
      const duplicate = existing.find(
        (e) =>
          e.id === card.id ||
          (e.phrase.toLowerCase() === card.phrase.toLowerCase() &&
            e.contextSentence.toLowerCase() === card.contextSentence.toLowerCase())
      );
      if (duplicate) {
        mapById.set(duplicate.id, { ...card, id: duplicate.id });
      } else {
        mapById.set(card.id, card);
      }
    }

    const merged = Array.from(mapById.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    this.writeRawCards(merged);
    return merged;
  }

  async resetToSeed(): Promise<VocabCard[]> {
    const seeded = createSeedCards();
    this.writeRawCards(seeded);
    return seeded;
  }

  async getPracticeLogs(): Promise<PracticeAttempt[]> {
    try {
      const raw = localStorage.getItem(PRACTICE_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  async addPracticeLog(cardId: string, phrase: string, sentence: string): Promise<PracticeAttempt> {
    const logs = await this.getPracticeLogs();
    const entry: PracticeAttempt = {
      id: generateId(),
      cardId,
      phrase,
      sentence: sentence.trim(),
      createdAt: new Date().toISOString(),
    };
    const next = [entry, ...logs].slice(0, 100);
    localStorage.setItem(PRACTICE_STORAGE_KEY, JSON.stringify(next));
    return entry;
  }
}

export const vocabRepository: IVocabRepository = new LocalStorageVocabRepository();

export function parseBackupJson(jsonText: string): VocabCard[] {
  const parsed: unknown = JSON.parse(jsonText);
  const rawCards = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as BackupPayload).cards)
      ? (parsed as BackupPayload).cards
      : null;

  if (!rawCards) {
    throw new Error('Định dạng JSON không hợp lệ. Cần mảng thẻ hoặc file backup từ IELTS CamVault.');
  }

  const valid = rawCards.map(sanitizeCard).filter((c): c is VocabCard => c !== null);
  if (valid.length === 0) {
    throw new Error('Không tìm thấy thẻ hợp lệ nào (cần tối thiểu trường phrase và contextSentence).');
  }
  return valid;
}

export function buildBackupPayload(
  cards: VocabCard[],
  practiceLogs: PracticeAttempt[] = []
): BackupPayload {
  return {
    app: 'IELTS CamVault',
    version: 1,
    exportedAt: new Date().toISOString(),
    cards,
    practiceLogs,
  };
}
