import { useCallback, useEffect, useState } from 'react';
import { Bookmark, Check, RotateCcw, Volume2 } from 'lucide-react';
import type { SfxType } from '../hooks/useSfx';
import type { VocabCard } from '../types/vocab';

interface ParaphraseMatchViewProps {
  cards: VocabCard[];
  onSpeak: (text: string, key?: string) => void;
  onPlaySfx: (type: SfxType) => void;
}

interface MatchItem {
  cardId: string;
  label: string;
  subLabel?: string;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function ParaphraseMatchView({
  cards,
  onSpeak,
  onPlaySfx,
}: ParaphraseMatchViewProps) {
  const [onlyWritingBank, setOnlyWritingBank] = useState(false);
  const [roundCards, setRoundCards] = useState<VocabCard[]>([]);
  const [leftItems, setLeftItems] = useState<MatchItem[]>([]);
  const [rightItems, setRightItems] = useState<MatchItem[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<Set<string>>(new Set());
  const [wrongPair, setWrongPair] = useState<{ left: string; right: string } | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const startNewRound = useCallback(
    (writingFilter = onlyWritingBank) => {
      const pool = writingFilter ? cards.filter((c) => c.isWritingBank) : cards;
      const effectivePool = pool.length >= 2 ? pool : cards;
      const picked = shuffle(effectivePool).slice(0, Math.min(5, effectivePool.length));

      setRoundCards(picked);
      setLeftItems(
        shuffle(
          picked.map((c) => ({
            cardId: c.id,
            label: c.phrase,
            subLabel: `${c.source.book} · ${c.source.skill}`,
          }))
        )
      );
      setRightItems(
        shuffle(
          picked.map((c) => ({
            cardId: c.id,
            label: c.paraphrase.trim() ? c.paraphrase : c.meaning,
            subLabel: c.paraphrase.trim() ? 'Paraphrase' : 'Nghĩa Việt',
          }))
        )
      );
      setSelectedLeft(null);
      setSelectedRight(null);
      setMatchedIds(new Set());
      setWrongPair(null);
      setAttempts(0);
      setElapsedSec(0);
      setIsFinished(false);
    },
    [cards, onlyWritingBank]
  );

  useEffect(() => {
    startNewRound(onlyWritingBank);
  }, [startNewRound, onlyWritingBank]);

  useEffect(() => {
    if (isFinished || roundCards.length < 2) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isFinished, roundCards.length]);

  const evaluatePair = (leftId: string, rightId: string) => {
    setAttempts((prev) => prev + 1);
    if (leftId === rightId) {
      const nextMatched = new Set(matchedIds);
      nextMatched.add(leftId);
      setMatchedIds(nextMatched);
      setSelectedLeft(null);
      setSelectedRight(null);

      if (nextMatched.size === roundCards.length) {
        onPlaySfx('fanfare');
        setIsFinished(true);
      } else {
        onPlaySfx('success');
      }
    } else {
      onPlaySfx('error');
      setWrongPair({ left: leftId, right: rightId });
      setTimeout(() => {
        setWrongPair(null);
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 480);
    }
  };

  const handleSelectLeft = (cardId: string) => {
    if (matchedIds.has(cardId) || wrongPair) return;
    onPlaySfx('click');
    const nextLeft = selectedLeft === cardId ? null : cardId;
    setSelectedLeft(nextLeft);
    if (nextLeft && selectedRight) {
      evaluatePair(nextLeft, selectedRight);
    }
  };

  const handleSelectRight = (cardId: string) => {
    if (matchedIds.has(cardId) || wrongPair) return;
    onPlaySfx('click');
    const nextRight = selectedRight === cardId ? null : cardId;
    setSelectedRight(nextRight);
    if (selectedLeft && nextRight) {
      evaluatePair(selectedLeft, nextRight);
    }
  };

  if (cards.length < 2) {
    return (
      <div className="ed-card mx-auto max-w-xl p-10 text-center">
        <p className="text-[15px] text-[var(--fg)]">
          Cần tối thiểu 2 thẻ từ vựng trong sổ tay để luyện nối cặp từ đồng nghĩa.
        </p>
      </div>
    );
  }

  const accuracy = attempts > 0 ? Math.round((matchedIds.size / attempts) * 100) : 100;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Clean Header */}
      <section className="flex flex-col gap-3 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif-reading text-xl font-semibold text-[var(--fg)] sm:text-2xl">
            Nối cặp Paraphrase
          </h1>
          <p className="tabular-nums mt-0.5 text-[13px] text-[var(--fg-secondary)]">
            Đã nối {matchedIds.size}/{roundCards.length} · Thời gian {elapsedSec}s · Chính xác {accuracy}%
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onPlaySfx(onlyWritingBank ? 'toggleOff' : 'toggleOn');
              setOnlyWritingBank((prev) => !prev);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              onlyWritingBank
                ? 'border-[var(--amber-border)] bg-[var(--amber-bg)] text-[var(--amber-ink)]'
                : 'border-[var(--border-strong)] bg-[var(--surface)] text-[var(--fg-secondary)] hover:text-[var(--fg)]'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            Writing 7.0+
          </button>

          <button
            type="button"
            onClick={() => {
              onPlaySfx('click');
              startNewRound(onlyWritingBank);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--fg)] hover:bg-[var(--surface-subtle)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Đổi 5 thẻ
          </button>
        </div>
      </section>

      {isFinished ? (
        <section className="ed-card p-6 sm:p-8">
          <div className="text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[var(--sage-bg)] text-[var(--sage)]">
              <Check className="h-5 w-5" />
            </div>
            <h3 className="font-serif-reading mt-3 text-xl font-semibold text-[var(--fg)]">
              Hoàn thành trong {elapsedSec} giây
            </h3>
            <p className="mt-1 text-xs text-[var(--fg-muted)]">
              Độ chính xác {accuracy}% ({roundCards.length} cặp / {attempts} lượt chọn)
            </p>
          </div>

          <div className="mt-6 divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4">
            {roundCards.map((c) => (
              <div
                key={c.id}
                className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSpeak(c.phrase, `match-win-${c.id}`)}
                    className="rounded-full p-1 text-[var(--fg-muted)] hover:bg-[var(--surface)] hover:text-[var(--fg)]"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                  <span className="font-serif-reading text-[15.5px] font-semibold text-[var(--fg)]">
                    {c.phrase}
                  </span>
                </div>
                <div className="text-[13.5px] sm:text-right">
                  <span className="font-medium text-[var(--sage)]">
                    ≈ {c.paraphrase || c.meaning}
                  </span>
                  {c.paraphrase && (
                    <span className="ml-2 text-xs text-[var(--fg-muted)]">
                      ({c.meaning})
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={() => {
                onPlaySfx('click');
                startNewRound(onlyWritingBank);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-[13px] font-medium text-[var(--accent-fg)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Tiếp tục 5 cặp khác
            </button>
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
          {/* Left Column: Phrases */}
          <div className="space-y-2.5">
            <div className="px-1 text-xs font-medium text-[var(--fg-muted)]">
              Cụm từ trong bài
            </div>
            {leftItems.map((item) => {
              const isMatched = matchedIds.has(item.cardId);
              const isSelected = selectedLeft === item.cardId;
              const isWrong = wrongPair?.left === item.cardId;

              return (
                <div
                  key={item.cardId}
                  onClick={() => handleSelectLeft(item.cardId)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectLeft(item.cardId);
                    }
                  }}
                  className={`flex min-h-[72px] cursor-pointer items-center justify-between gap-2 rounded-xl border p-3 transition sm:min-h-[78px] sm:p-4 ${
                    isMatched
                      ? 'cursor-default border-[var(--sage-border)] bg-[var(--sage-bg)] text-[var(--sage)] opacity-60'
                      : isWrong
                        ? 'animate-ed-shake border-[var(--coral-border)] bg-[var(--coral-bg)] text-[var(--coral)]'
                        : isSelected
                          ? 'border-[var(--fg)] bg-[var(--surface-subtle)] ring-1 ring-[var(--fg)]'
                          : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-serif-reading text-[14px] leading-snug font-semibold wrap-break-word sm:text-[16px]">
                      {item.label}
                    </div>
                    {item.subLabel && (
                      <div className="mt-0.5 text-[11px] text-[var(--fg-muted)]">
                        {item.subLabel}
                      </div>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSpeak(item.label, `match-left-${item.cardId}`);
                      }}
                      title="Nghe phát âm"
                      className="hidden rounded-full p-1.5 text-[var(--fg-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--fg)] sm:inline-flex"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                    {isMatched && <Check className="h-4 w-4" />}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Paraphrases / Meanings */}
          <div className="space-y-2.5">
            <div className="px-1 text-xs font-medium text-[var(--fg-muted)]">
              Cách diễn đạt tương đương
            </div>
            {rightItems.map((item) => {
              const isMatched = matchedIds.has(item.cardId);
              const isSelected = selectedRight === item.cardId;
              const isWrong = wrongPair?.right === item.cardId;

              return (
                <button
                  key={item.cardId}
                  type="button"
                  disabled={isMatched}
                  onClick={() => handleSelectRight(item.cardId)}
                  className={`flex min-h-[72px] w-full items-center justify-between gap-2 rounded-xl border p-3 text-left transition sm:min-h-[78px] sm:p-4 ${
                    isMatched
                      ? 'cursor-default border-[var(--sage-border)] bg-[var(--sage-bg)] text-[var(--sage)] opacity-60'
                      : isWrong
                        ? 'animate-ed-shake border-[var(--coral-border)] bg-[var(--coral-bg)] text-[var(--coral)]'
                        : isSelected
                          ? 'border-[var(--fg)] bg-[var(--surface-subtle)] ring-1 ring-[var(--fg)]'
                          : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[13px] leading-snug font-medium wrap-break-word sm:text-[14.5px]">
                      {item.label}
                    </div>
                    {item.subLabel && (
                      <div className="mt-0.5 text-[11px] text-[var(--fg-muted)]">
                        {item.subLabel}
                      </div>
                    )}
                  </div>
                  {isMatched && <Check className="h-4 w-4 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
