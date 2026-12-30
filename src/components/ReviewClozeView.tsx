import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Eye,
  HelpCircle,
  PenLine,
  RotateCcw,
  Shuffle,
  ThumbsUp,
  Volume2,
  X,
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
      <div className="nb-surface p-10 text-center">
        <p className="font-display text-lg font-bold">
          Kho từ vựng hiện đang trống. Hãy thêm ít nhất 1 thẻ để bắt đầu ôn Cloze Test.
        </p>
      </div>
    );
  }

  if (!currentCard) {
    return (
      <div className="nb-surface-lg mx-auto max-w-xl p-8 text-center">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center border-[3px] border-[#111111] bg-[#7BF1A8] text-[#111111] shadow-[4px_4px_0px_0px_var(--shadow-ink)]">
          <Check className="h-8 w-8 stroke-[3]" />
        </div>
        <h2 className="font-display mt-5 text-2xl font-bold uppercase">
          {completedCount > 0
            ? `HOÀN THÀNH ${completedCount} PHIẾU ÔN TẬP!`
            : 'ĐÃ XỬ LÝ HẾT THẺ ĐẾN HẠN HÔM NAY!'}
        </h2>
        <p className="mt-2 text-sm font-medium text-[var(--ink-muted)]">
          {dueCards.length > 0
            ? `Còn ${dueCards.length} thẻ cần ôn lại ngay (do bấm "Chưa nhớ").`
            : 'Lịch Leitner SRS đã được cập nhật. Bạn có thể rút ngẫu nhiên 5 thẻ để luyện phản xạ bất cứ lúc nào.'}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {dueCards.length > 0 && (
            <button
              type="button"
              onClick={startDueSession}
              className="nb-btn inline-flex items-center gap-2 bg-[#FF6B4A] px-5 py-3 font-mono-code text-xs font-extrabold text-[#111111] uppercase"
            >
              <RotateCcw className="h-4 w-4 stroke-[2.5]" />
              ÔN LẠI {dueCards.length} THẺ CHƯA NHỚ
            </button>
          )}
          <button
            type="button"
            onClick={startRandomFive}
            className="nb-btn inline-flex items-center gap-2 bg-[#FFE600] px-5 py-3 font-mono-code text-xs font-extrabold text-[#111111] uppercase"
          >
            <Shuffle className="h-4 w-4 stroke-[2.5]" />
            ÔN NHANH 5 THẺ NGẪU NHIÊN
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
    .map((w) => `${w[0]}${'_'.repeat(Math.max(1, w.length - 1))}`)
    .join('   ');

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {/* Top Status & Random 5 Trigger */}
      <div className="nb-surface flex flex-wrap items-center justify-between gap-2 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="border-2 border-[#111111] bg-[#7CC4FF] px-2.5 py-0.5 font-mono-code text-xs font-extrabold text-[#111111]">
            {sessionMode === 'due' ? 'SRS DUE QUEUE' : 'RANDOM 5 DRILL'}
          </span>
          <span className="font-mono-code text-xs font-extrabold">
            PHIẾU {String(currentIndex + 1).padStart(2, '0')} /{' '}
            {String(queue.length).padStart(2, '0')}
          </span>
        </div>

        <button
          type="button"
          onClick={startRandomFive}
          className="nb-btn inline-flex items-center gap-1.5 bg-[#FFE600] px-3 py-1.5 font-mono-code text-xs font-extrabold text-[#111111]"
        >
          <Shuffle className="h-3.5 w-3.5 stroke-[2.5]" />
          ÔN NHANH 5 THẺ NGẪU NHIÊN
        </button>
      </div>

      {/* Brutalist Segmented Progress Blocks */}
      <div className="flex gap-1.5">
        {queue.map((item, idx) => (
          <div
            key={`${item.id}-${idx}`}
            className={`h-3 flex-1 border-2 border-[var(--border-ink)] ${
              idx < currentIndex
                ? 'bg-[#7BF1A8]'
                : idx === currentIndex
                  ? 'bg-[#FFE600]'
                  : 'bg-[var(--bg-card)]'
            }`}
          />
        ))}
      </div>

      {/* Main Cloze Test Stage */}
      <section className="nb-surface-lg overflow-hidden">
        {/* Ticket Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-[var(--border-ink)] bg-[var(--bg-subtle)] px-5 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="border border-[#111111] bg-[#7CC4FF] px-2 py-0.5 font-mono-code text-xs font-extrabold text-[#111111]">
              {currentCard.source.book} // {currentCard.source.test} //{' '}
              {currentCard.source.skill} // {currentCard.source.part}
            </span>
            {currentCard.isWritingBank && (
              <span className="border border-[#111111] bg-[#FFE600] px-2 py-0.5 font-mono-code text-xs font-extrabold text-[#111111]">
                ★ WRITING 7.0+
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 font-mono-code text-xs font-extrabold">
            <span>SRS LV.{currentCard.srsLevel}/5</span>
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((lv) => (
                <span
                  key={lv}
                  className={`h-2.5 w-2.5 border border-[var(--border-ink)] ${
                    lv <= currentCard.srsLevel ? 'bg-[#7BF1A8]' : 'bg-transparent'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-7">
          {/* Cloze Sentence Box */}
          <div className="border-2 border-[var(--border-ink)] bg-[var(--bg-subtle)] p-4 sm:p-6">
            <div className="mb-2.5 font-mono-code text-[11px] font-extrabold tracking-wider text-[var(--ink-muted)] uppercase">
              CLOZE TEST // ĐIỀN CỤM TỪ CÒN THIẾU VÀO CÂU GỐC
            </div>
            <p className="font-serif-passage text-lg leading-[1.85] sm:text-[21px]">
              “
              {segments.map((seg, idx) => {
                if (!seg.isBlank) return <span key={idx}>{seg.text}</span>;
                if (!isRevealed) {
                  return (
                    <span
                      key={idx}
                      className="mx-1 inline-block border-2 border-[#111111] bg-[#FFE600] px-3 py-0.5 font-mono-code text-sm font-extrabold tracking-widest text-[#111111]"
                    >
                      _______
                    </span>
                  );
                }
                return (
                  <span
                    key={idx}
                    className={`mx-1 inline-block border-2 border-[#111111] px-2.5 py-0.5 font-bold text-[#111111] ${
                      wasCorrectTyped === false ? 'bg-[#FF6B4A]' : 'bg-[#7BF1A8]'
                    }`}
                  >
                    {seg.originalMatch ?? currentCard.phrase}
                  </span>
                );
              })}
              ”
            </p>

            {/* Audio & Hint Bar */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t-2 border-[var(--border-ink)] pt-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onSpeak(currentCard.contextSentence, `review-sent-${currentCard.id}`)
                  }
                  className={`nb-btn inline-flex items-center gap-1.5 px-3 py-1.5 font-mono-code text-xs font-extrabold ${
                    speakingKey === `review-sent-${currentCard.id}`
                      ? 'bg-[#FFE600] text-[#111111]'
                      : 'bg-[var(--bg-card)] text-[var(--ink)]'
                  }`}
                >
                  <Volume2 className="h-4 w-4" />
                  <span>NGHE CẢ CÂU</span>
                </button>

                {isRevealed && (
                  <button
                    type="button"
                    onClick={() =>
                      onSpeak(currentCard.phrase, `review-phrase-${currentCard.id}`)
                    }
                    className="nb-btn inline-flex items-center gap-1.5 bg-[#7CC4FF] px-3 py-1.5 font-mono-code text-xs font-extrabold text-[#111111]"
                  >
                    <Volume2 className="h-4 w-4" />
                    <span>NGHE CỤM TỪ</span>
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
                  className="nb-btn inline-flex items-center gap-1.5 bg-[#DFB8FF] px-3 py-1.5 font-mono-code text-xs font-extrabold text-[#111111]"
                >
                  <HelpCircle className="h-4 w-4" />
                  <span>{showHint ? 'ẨN GỢI Ý' : 'GỢI Ý NGHĨA'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Meaning & Paraphrase Clue Sheet */}
          {(showHint || isRevealed) && (
            <div className="mt-4 border-2 border-[var(--border-ink)] bg-[var(--bg-card)] p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <span className="font-mono-code text-[11px] font-extrabold text-[var(--ink-muted)] uppercase">
                    NGHĨA TIẾNG VIỆT
                  </span>
                  <p className="mt-1 text-[15px] font-bold">{currentCard.meaning}</p>
                </div>
                <div>
                  <span className="font-mono-code text-[11px] font-extrabold text-[var(--ink-muted)] uppercase">
                    PARAPHRASE TRONG ĐỀ
                  </span>
                  <p className="mt-1 text-[15px] font-bold">
                    {currentCard.paraphrase ? (
                      <span className="inline-block border border-[#111111] bg-[#7BF1A8] px-2 py-0.5 text-[#111111]">
                        ≈ {currentCard.paraphrase}
                      </span>
                    ) : (
                      '—'
                    )}
                  </p>
                </div>
              </div>
              {!isRevealed && (
                <div className="mt-3 border-t-2 border-[var(--border-ink)] pt-2.5 font-mono-code text-xs font-bold">
                  KHUNG CHỮ ({currentCard.phrase.trim().split(/\s+/).length} TỪ):{' '}
                  <span className="bg-[#FFE600] px-2 py-0.5 text-[#111111]">
                    {wordStructureHint}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Answer Input OR SRS Grading Stage */}
          {!isRevealed ? (
            <form onSubmit={handleCheckAnswer} className="mt-5 space-y-3">
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <input
                  ref={answerInputRef}
                  type="text"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder="Gõ cụm từ còn thiếu rồi nhấn Enter..."
                  autoFocus
                  className="nb-input flex-1 px-4 py-3 font-display text-base font-bold"
                />
                <div className="grid grid-cols-2 gap-2.5 sm:flex">
                  <button
                    type="submit"
                    className="nb-btn bg-[#FFE600] px-5 py-3 font-mono-code text-xs font-extrabold text-[#111111] uppercase"
                  >
                    KIỂM TRA ↵
                  </button>
                  <button
                    type="button"
                    onClick={handleRevealDirectly}
                    className="nb-btn inline-flex items-center justify-center gap-1.5 bg-[var(--bg-subtle)] px-4 py-3 font-mono-code text-xs font-extrabold uppercase"
                  >
                    <Eye className="h-4 w-4" />
                    ĐÁP ÁN
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div className="mt-5 space-y-5">
              {/* Revealed Answer Stamp */}
              <div
                className={`flex items-center justify-between border-[3px] border-[#111111] p-4 text-[#111111] ${
                  wasCorrectTyped === true
                    ? 'bg-[#7BF1A8]'
                    : wasCorrectTyped === false
                      ? 'bg-[#FF6B4A]'
                      : 'bg-[#FFE600]'
                }`}
              >
                <div>
                  <div className="font-mono-code text-xs font-extrabold uppercase">
                    {wasCorrectTyped === true
                      ? '✓ CHÍNH XÁC TUYỆT ĐỐI!'
                      : wasCorrectTyped === false
                        ? `✗ BẠN GÕ: "${userInput}" — ĐÁP ÁN CHUẨN:`
                        : 'ĐÁP ÁN CHUẨN:'}
                  </div>
                  <div className="font-display mt-0.5 text-xl font-bold sm:text-2xl">
                    {currentCard.phrase}
                  </div>
                </div>
              </div>

              {/* Active Writing Practice Box */}
              <div className="border-2 border-[var(--border-ink)] bg-[var(--bg-subtle)] p-4">
                <div className="mb-2 flex items-center justify-between">
                  <label className="flex items-center gap-1.5 font-mono-code text-xs font-extrabold uppercase">
                    <PenLine className="h-4 w-4" />
                    ACTIVE PRACTICE (TỰ ĐẶT CÂU WRITING — TÙY CHỌN)
                  </label>
                  {practiceSavedToast && (
                    <span className="border border-[#111111] bg-[#7BF1A8] px-2 py-0.5 font-mono-code text-[11px] font-extrabold text-[#111111]">
                      ✓ ĐÃ LƯU
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={practiceInput}
                    onChange={(e) => setPracticeInput(e.target.value)}
                    placeholder={`Đặt 1 câu mới chứa "${currentCard.phrase}"...`}
                    className="nb-input flex-1 px-3.5 py-2.5 text-base sm:text-sm"
                  />
                  {practiceInput.trim() && (
                    <button
                      type="button"
                      onClick={handleSavePracticeOnly}
                      className="nb-btn bg-[#7CC4FF] px-4 py-2 font-mono-code text-xs font-extrabold text-[#111111]"
                    >
                      LƯU CÂU
                    </button>
                  )}
                </div>
                {cardPracticeHistory.length > 0 && (
                  <div className="mt-3 space-y-1 border-t border-[var(--border-ink)] pt-2">
                    <div className="font-mono-code text-[10px] font-bold text-[var(--ink-muted)] uppercase">
                      CÂU BẠN ĐÃ ĐẶT TRƯỚC ĐÂY:
                    </div>
                    {cardPracticeHistory.map((item) => (
                      <p key={item.id} className="text-xs font-medium italic">
                        • {item.sentence}
                      </p>
                    ))}
                  </div>
                )}
              </div>

              {/* SRS Leitner Grading Buttons */}
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between font-mono-code text-[11px] font-bold text-[var(--ink-muted)]">
                  <span>CHẤM ĐIỂM LEITNER SRS:</span>
                  <span>LV1=1D • LV2=3D • LV3=7D • LV4=14D • LV5=30D</span>
                </div>
                <div className="grid grid-cols-2 gap-3.5">
                  <button
                    type="button"
                    onClick={() => handleGrade(false)}
                    className="nb-btn flex flex-col items-center justify-center gap-1 bg-[#FF6B4A] px-4 py-3.5 text-[#111111]"
                  >
                    <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold uppercase sm:text-base">
                      <X className="h-5 w-5 stroke-[2.8]" />
                      CHƯA NHỚ
                    </span>
                    <span className="font-mono-code text-[11px] font-extrabold">
                      VỀ LV.1 • ÔN LẠI NGAY
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleGrade(true)}
                    className="nb-btn flex flex-col items-center justify-center gap-1 bg-[#7BF1A8] px-4 py-3.5 text-[#111111]"
                  >
                    <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold uppercase sm:text-base">
                      <ThumbsUp className="h-4 w-4 stroke-[2.6]" />
                      ĐÃ NHỚ
                    </span>
                    <span className="font-mono-code text-[11px] font-extrabold">
                      LÊN LV.{nextLevel} • +{nextIntervalDays} NGÀY
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
