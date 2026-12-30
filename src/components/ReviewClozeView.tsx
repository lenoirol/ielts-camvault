import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Eye,
  HelpCircle,
  PenLine,
  RotateCcw,
  Shuffle,
  Volume2,
} from 'lucide-react';
import type { SfxType } from '../hooks/useSfx';
import type { PracticeAttempt, VocabCard } from '../types/vocab';
import { SRS_INTERVAL_DAYS } from '../utils/srs';
import { isClozeAnswerCorrect, splitSentenceByPhrase } from '../utils/textHelpers';

interface ReviewClozeViewProps {
  allCards: VocabCard[];
  dueCards: VocabCard[];
  practiceLogs: PracticeAttempt[];
  speakingKey: string | null;
  onSpeak: (text: string, key?: string) => void;
  onPlaySfx: (type: SfxType) => void;
  onGradeCard: (card: VocabCard, remembered: boolean) => Promise<VocabCard>;
  onSavePractice: (cardId: string, phrase: string, sentence: string) => Promise<PracticeAttempt | null>;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function ReviewClozeView({
  allCards,
  dueCards,
  practiceLogs,
  speakingKey,
  onSpeak,
  onPlaySfx,
  onGradeCard,
  onSavePractice,
}: ReviewClozeViewProps) {
  const [queue, setQueue] = useState<VocabCard[]>(() => dueCards);
  const [sessionMode, setSessionMode] = useState<'due' | 'random'>('due');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [isRevealed, setIsRevealed] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [wasCorrectTyped, setWasCorrectTyped] = useState<boolean | null>(null);
  const [practiceInput, setPracticeInput] = useState('');
  const [practiceSavedToast, setPracticeSavedToast] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);

  const answerInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (sessionMode === 'due' && completedCount === 0 && currentIndex === 0) {
      setQueue(dueCards);
    }
  }, [dueCards, sessionMode, completedCount, currentIndex]);

  const currentCard = queue[currentIndex] ?? null;

  const resetCardState = () => {
    setUserInput('');
    setIsRevealed(false);
    setShowHint(false);
    setWasCorrectTyped(null);
    setPracticeInput('');
    setPracticeSavedToast(false);
    setTimeout(() => answerInputRef.current?.focus(), 60);
  };

  const startRandomFive = () => {
    onPlaySfx('click');
    const picked = shuffleArray(allCards).slice(0, Math.min(5, allCards.length));
    setSessionMode('random');
    setQueue(picked);
    setCurrentIndex(0);
    setCompletedCount(0);
    resetCardState();
  };

  const startDueSession = () => {
    onPlaySfx('click');
    setSessionMode('due');
    setQueue(dueCards);
    setCurrentIndex(0);
    setCompletedCount(0);
    resetCardState();
  };

  const handleCheckAnswer = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!currentCard) return;
    if (userInput.trim()) {
      const ok = isClozeAnswerCorrect(userInput, currentCard.phrase);
      setWasCorrectTyped(ok);
      onPlaySfx(ok ? 'success' : 'error');
    } else {
      setWasCorrectTyped(null);
      onPlaySfx('stamp');
    }
    setIsRevealed(true);
  };

  const handleRevealDirectly = () => {
    if (!currentCard) return;
    if (userInput.trim()) {
      const ok = isClozeAnswerCorrect(userInput, currentCard.phrase);
      setWasCorrectTyped(ok);
      onPlaySfx(ok ? 'success' : 'error');
    } else {
      setWasCorrectTyped(null);
      onPlaySfx('stamp');
    }
    setIsRevealed(true);
  };

  const handleSavePracticeOnly = async () => {
    if (!currentCard || !practiceInput.trim()) return;
    onPlaySfx('stamp');
    await onSavePractice(currentCard.id, currentCard.phrase, practiceInput);
    setPracticeInput('');
    setPracticeSavedToast(true);
    setTimeout(() => setPracticeSavedToast(false), 2000);
  };

  const handleGrade = async (remembered: boolean) => {
    if (!currentCard) return;
    if (practiceInput.trim()) {
      await onSavePractice(currentCard.id, currentCard.phrase, practiceInput);
    }
    const isLastCard = currentIndex + 1 >= queue.length;
    if (isLastCard) {
      onPlaySfx('fanfare');
    } else {
      onPlaySfx(remembered ? 'success' : 'error');
    }

    await onGradeCard(currentCard, remembered);
    setCompletedCount((prev) => prev + 1);
    setCurrentIndex((prev) => prev + 1);
    resetCardState();
  };

  const cardPracticeHistory = useMemo(() => {
    if (!currentCard) return [];
    return practiceLogs.filter((log) => log.cardId === currentCard.id).slice(0, 3);
  }, [currentCard, practiceLogs]);

  if (allCards.length === 0) {
    return (
      <div className="ed-card mx-auto max-w-xl p-10 text-center">
        <p className="text-[15px] font-medium text-[var(--fg)]">
          Sổ tay hiện chưa có thẻ nào. Hãy thêm ít nhất 1 thẻ để bắt đầu ôn tập.
        </p>
      </div>
    );
  }

  if (!currentCard) {
    return (
      <div className="ed-card mx-auto max-w-lg px-6 py-11 text-center sm:px-10">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[var(--sage-bg)] text-[var(--sage)]">
          <Check className="h-5 w-5" />
        </div>
        <h2 className="font-serif-reading mt-4 text-xl font-semibold text-[var(--fg)]">
          {completedCount > 0
            ? `Đã hoàn thành ${completedCount} thẻ ôn tập`
            : 'Bạn đã ôn xong toàn bộ thẻ hôm nay'}
        </h2>
        <p className="mt-1.5 text-sm text-[var(--fg-secondary)]">
          {dueCards.length > 0
            ? `Còn ${dueCards.length} thẻ cần xem lại ngay.`
            : 'Lịch lặp lại ngắt quãng đã được cập nhật. Bạn vẫn có thể rút ngẫu nhiên 5 thẻ để ôn nhanh.'}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {dueCards.length > 0 && (
            <button
              type="button"
              onClick={startDueSession}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-[13px] font-medium text-[var(--accent-fg)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Ôn lại {dueCards.length} thẻ chưa nhớ
            </button>
          )}
          <button
            type="button"
            onClick={startRandomFive}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2.5 text-[13px] font-medium text-[var(--fg)] hover:bg-[var(--surface-subtle)]"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Ôn nhanh 5 thẻ ngẫu nhiên
          </button>
        </div>
      </div>
    );
  }

  const segments = splitSentenceByPhrase(currentCard.contextSentence, currentCard.phrase);
  const currentLvl = Math.min(5, Math.max(1, currentCard.srsLevel || 1));
  const nextIntervalDays = SRS_INTERVAL_DAYS[currentLvl] ?? 1;
  const nextLevel = Math.min(5, currentLvl + 1);
  const wordStructureHint = currentCard.phrase
    .trim()
    .split(/\s+/)
    .map((w) => `${w[0]}${'·'.repeat(Math.max(1, w.length - 1))}`)
    .join('  ');

  return (
    <div className="mx-auto max-w-xl space-y-4">
      {/* Quiet Session Top Bar */}
      <div className="flex items-center justify-between text-xs text-[var(--fg-secondary)]">
        <div className="flex items-center gap-2">
          <span className="tabular-nums font-medium text-[var(--fg)]">
            Thẻ {currentIndex + 1} / {queue.length}
          </span>
          <span>·</span>
          <span>{sessionMode === 'due' ? 'Đến hạn hôm nay' : '5 thẻ ngẫu nhiên'}</span>
        </div>

        <button
          type="button"
          onClick={startRandomFive}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-[var(--fg-secondary)] transition hover:bg-[var(--surface-subtle)] hover:text-[var(--fg)]"
        >
          <Shuffle className="h-3.5 w-3.5" />
          Ôn 5 thẻ ngẫu nhiên
        </button>
      </div>

      {/* Thin Calm Progress Line */}
      <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--border)]">
        <div
          className="h-full bg-[var(--fg)] transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / queue.length) * 100}%` }}
        />
      </div>

      {/* Main Flashcard */}
      <section className="ed-card p-6 sm:p-9">
        {/* Source & SRS Level */}
        <div className="mb-5 flex items-center justify-between text-xs text-[var(--fg-muted)]">
          <span>
            {currentCard.source.book} · {currentCard.source.test} · {currentCard.source.skill}{' '}
            {currentCard.source.part}
          </span>
          <div className="flex items-center gap-1.5">
            <span>Level {currentCard.srsLevel}/5</span>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((lv) => (
                <span
                  key={lv}
                  className={`h-1.5 w-1.5 rounded-full ${
                    lv <= currentCard.srsLevel
                      ? 'bg-[var(--sage)]'
                      : 'bg-[var(--border-strong)]'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Cloze Context Sentence */}
        <p className="font-serif-reading text-[19px] leading-[1.85] text-[var(--fg)] sm:text-[21px]">
          “
          {segments.map((seg, idx) => {
            if (!seg.isBlank) return <span key={idx}>{seg.text}</span>;
            if (!isRevealed) {
              return (
                <span
                  key={idx}
                  className="mx-1 inline-block border-b-2 border-[var(--fg-secondary)] bg-[var(--surface-subtle)] px-3 py-0.5 font-sans text-sm tracking-widest text-[var(--fg-muted)]"
                >
                  _______
                </span>
              );
            }
            return (
              <span
                key={idx}
                className={`mx-1 inline-block rounded-md px-2 py-0.5 font-semibold ${
                  wasCorrectTyped === false
                    ? 'bg-[var(--coral-bg)] text-[var(--coral)]'
                    : 'bg-[var(--sage-bg)] text-[var(--sage)]'
                }`}
              >
                {seg.originalMatch ?? currentCard.phrase}
              </span>
            );
          })}
          ”
        </p>

        {/* Audio & Hint Trigger */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onSpeak(currentCard.contextSentence, `review-sent-${currentCard.id}`)
              }
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                speakingKey === `review-sent-${currentCard.id}`
                  ? 'bg-[var(--fg)] text-[var(--bg)]'
                  : 'bg-[var(--surface-subtle)] text-[var(--fg-secondary)] hover:text-[var(--fg)]'
              }`}
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>Nghe cả câu</span>
            </button>

            {isRevealed && (
              <button
                type="button"
                onClick={() =>
                  onSpeak(currentCard.phrase, `review-phrase-${currentCard.id}`)
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--surface-subtle)] px-2.5 py-1.5 text-xs font-medium text-[var(--fg-secondary)] hover:text-[var(--fg)]"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Nghe cụm từ</span>
              </button>
            )}
          </div>

          {!isRevealed && (
            <button
              type="button"
              onClick={() => {
                onPlaySfx('click');
                setShowHint((prev) => !prev);
              }}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--fg-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--fg)]"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>{showHint ? 'Ẩn gợi ý' : 'Xem gợi ý'}</span>
            </button>
          )}
        </div>

        {/* Hint / Meaning Box */}
        {(showHint || isRevealed) && (
          <div className="ed-inset mt-4 space-y-2 p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <div className="text-[11px] text-[var(--fg-muted)]">Nghĩa tiếng Việt</div>
                <div className="mt-0.5 text-sm font-medium text-[var(--fg)]">
                  {currentCard.meaning}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[var(--fg-muted)]">Đồng nghĩa / Paraphrase</div>
                <div className="mt-0.5 text-sm font-medium text-[var(--sage)]">
                  {currentCard.paraphrase ? `≈ ${currentCard.paraphrase}` : '—'}
                </div>
              </div>
            </div>
            {!isRevealed && (
              <div className="border-t border-[var(--border)] pt-2 text-xs text-[var(--fg-muted)]">
                Gợi ý ({currentCard.phrase.trim().split(/\s+/).length} từ):{' '}
                <span className="font-medium text-[var(--fg)]">{wordStructureHint}</span>
              </div>
            )}
          </div>
        )}

        {/* Answer Input OR Grading */}
        {!isRevealed ? (
          <form onSubmit={handleCheckAnswer} className="mt-5">
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                ref={answerInputRef}
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="Gõ cụm từ còn thiếu..."
                autoFocus
                className="ed-input flex-1 px-3.5 py-2.5 text-base sm:text-sm"
              />
              <div className="grid grid-cols-2 gap-2 sm:flex">
                <button
                  type="submit"
                  className="rounded-lg bg-[var(--accent)] px-4 py-2.5 text-[13px] font-medium text-[var(--accent-fg)]"
                >
                  Kiểm tra
                </button>
                <button
                  type="button"
                  onClick={handleRevealDirectly}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-[13px] font-medium text-[var(--fg-secondary)] hover:text-[var(--fg)]"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Đáp án
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div className="mt-5 space-y-5">
            {/* Answer Summary */}
            <div
              className={`rounded-xl border px-4 py-3 ${
                wasCorrectTyped === true
                  ? 'border-[var(--sage-border)] bg-[var(--sage-bg)] text-[var(--sage)]'
                  : wasCorrectTyped === false
                    ? 'border-[var(--coral-border)] bg-[var(--coral-bg)] text-[var(--coral)]'
                    : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)]'
              }`}
            >
              <div className="text-xs opacity-85">
                {wasCorrectTyped === true
                  ? 'Chính xác'
                  : wasCorrectTyped === false
                    ? `Bạn đã gõ "${userInput}" · Đáp án đúng:`
                    : 'Đáp án:'}
              </div>
              <div className="font-serif-reading mt-0.5 text-lg font-semibold">
                {currentCard.phrase}
              </div>
            </div>

            {/* Optional Active Practice */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-medium text-[var(--fg-secondary)]">
                  <PenLine className="h-3.5 w-3.5" />
                  Đặt câu luyện phản xạ Writing (tùy chọn)
                </label>
                {practiceSavedToast && (
                  <span className="text-xs font-medium text-[var(--sage)]">✓ Đã lưu</span>
                )}
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={practiceInput}
                  onChange={(e) => setPracticeInput(e.target.value)}
                  placeholder={`Viết thử 1 câu dùng "${currentCard.phrase}"...`}
                  className="ed-input flex-1 px-3 py-2 text-base sm:text-[13px]"
                />
                {practiceInput.trim() && (
                  <button
                    type="button"
                    onClick={handleSavePracticeOnly}
                    className="rounded-lg border border-[var(--border-strong)] px-3 py-2 text-xs font-medium text-[var(--fg)] hover:bg-[var(--surface-subtle)]"
                  >
                    Lưu câu
                  </button>
                )}
              </div>
              {cardPracticeHistory.length > 0 && (
                <div className="space-y-1 pt-1">
                  {cardPracticeHistory.map((item) => (
                    <p key={item.id} className="text-xs italic text-[var(--fg-muted)]">
                      • {item.sentence}
                    </p>
                  ))}
                </div>
              )}
            </div>

            {/* Calm SRS Grading */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => handleGrade(false)}
                className="flex flex-col items-center justify-center rounded-xl border border-[var(--coral-border)] bg-[var(--coral-bg)] px-4 py-3 text-[var(--coral)] transition hover:opacity-90"
              >
                <span className="text-sm font-semibold">Chưa nhớ</span>
                <span className="text-[11px] opacity-85">Về Level 1 · Ôn lại ngay</span>
              </button>

              <button
                type="button"
                onClick={() => handleGrade(true)}
                className="flex flex-col items-center justify-center rounded-xl border border-[var(--sage-border)] bg-[var(--sage-bg)] px-4 py-3 text-[var(--sage)] transition hover:opacity-90"
              >
                <span className="text-sm font-semibold">Đã nhớ</span>
                <span className="text-[11px] opacity-85">
                  Lên Level {nextLevel} · +{nextIntervalDays} ngày
                </span>
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
