export type SkillType = 'Reading' | 'Listening' | 'Writing' | 'Speaking';

export type AccentType = 'en-GB' | 'en-US';

export type NeuralVoiceId =
  | 'en-GB-SoniaNeural'
  | 'en-GB-RyanNeural'
  | 'en-US-AvaMultilingualNeural'
  | 'en-US-AndrewMultilingualNeural';

export type SpeechSpeed = 'normal' | 'slow';

export interface CardSource {
  book: string;
  test: string;
  skill: SkillType;
  part: string;
}

export interface VocabCard {
  id: string;
  phrase: string;
  meaning: string;
  contextSentence: string;
  paraphrase: string;
  source: CardSource;
  topics: string[];
  isWritingBank: boolean;
  srsLevel: number; // 1 to 5 (Leitner boxes)
  nextReviewAt: string; // ISO date string
  createdAt: string; // ISO date string
}

export interface VocabCardDraft {
  phrase: string;
  meaning: string;
  contextSentence: string;
  paraphrase: string;
  source: CardSource;
  topics: string[];
  isWritingBank: boolean;
}

export interface PracticeAttempt {
  id: string;
  cardId: string;
  phrase: string;
  sentence: string;
  createdAt: string;
}

export interface BackupPayload {
  app: 'IELTS CamVault';
  version: number;
  exportedAt: string;
  cards: VocabCard[];
  practiceLogs?: PracticeAttempt[];
}

export type ActiveView = 'library' | 'reader' | 'review' | 'match';
