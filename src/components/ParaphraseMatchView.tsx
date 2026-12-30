import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  RotateCcw,
  Sparkles,
  Timer,
  Trophy,
  Volume2,
} from 'lucide-react';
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
            subLabel: `${c.source.book} • ${c.source.skill}`,
          }))
        )
      );
      setRightItems(
        shuffle(
          picked.map((c) => ({
            cardId: c.id,
            label: c.paraphrase.trim() ? c.paraphrase : c.meaning,
            subLabel: c.paraphrase.trim() ? 'PARAPHRASE' : 'NGHĨA VIỆT',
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
      }, 520);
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
      <div className="nb-surface p-10 text-center">
        <p className="font-display text-lg font-bold">
          Cần ít nhất 2 thẻ trong kho để mở màn chơi Paraphrase Match.
        </p>
      </div>
    );
  }

  const accuracy = attempts > 0 ? Math.round((matchedIds.size / attempts) * 100) : 100;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Arcade Match Scoreboard */}
      <section className="nb-surface p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="border-2 border-[#111111] bg-[#FFE600] px-2.5 py-0.5 font-mono-code text-xs font-extrabold text-[#111111]">
              SPEED DRILL // PARAPHRASE MATCH
            </span>
            <h2 className="font-display mt-1.5 text-lg font-bold sm:text-xl">
              Nối nhanh cặp Cụm từ gốc &amp; Paraphrase tương đương
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Digital Readout */}
            <div className="flex items-center gap-3 border-2 border-[var(--border-ink)] bg-[var(--bg-subtle)] px-3 py-1.5 font-mono-code text-xs font-extrabold">
              <span className="inline-flex items-center gap-1">
                <Timer className="h-3.5 w-3.5" />
                {elapsedSec}S
              </span>
              <span>|</span>
              <span>
                {matchedIds.size}/{roundCards.length} CẶP
              </span>
              <span>|</span>
              <span className="bg-[#7BF1A8] px-1.5 text-[#111111]">{accuracy}%</span>
            </div>

            <button
              type="button"
              onClick={() => {
                onPlaySfx(onlyWritingBank ? 'toggleOff' : 'toggleOn');
                setOnlyWritingBank((prev) => !prev);
              }}
              className={`nb-btn inline-flex items-center gap-1 px-3 py-1.5 font-mono-code text-xs font-extrabold ${
                onlyWritingBank
                  ? 'bg-[#FFE600] text-[#111111]'
                  : 'bg-[var(--bg-card)] text-[var(--ink)]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              WRITING 7.0+
            </button>

            <button
              type="button"
              onClick={() => {
                onPlaySfx('click');
                startNewRound(onlyWritingBank);
              }}
              className="nb-btn inline-flex items-center gap-1.5 bg-[#7CC4FF] px-3.5 py-1.5 font-mono-code text-xs font-extrabold text-[#111111]"
            >
              <RotateCcw className="h-3.5 w-3.5 stroke-[2.5]" />
              VÁN MỚI
            </button>
          </div>
        </div>
      </section>

      {isFinished ? (
        <section className="nb-surface-lg p-6 sm:p-8">
          <div className="text-center">
            <div className="mx-auto inline-flex h-14 w-14 items-center justify-center border-[3px] border-[#111111] bg-[#FFE600] text-[#111111] shadow-[4px_4px_0px_0px_var(--shadow-ink)]">
              <Trophy className="h-7 w-7 stroke-[2.4]" />
            </div>
            <h3 className="font-display mt-4 text-2xl font-bold uppercase">
              XUẤT SẮC! HOÀN TẤT TRONG {elapsedSec} GIÂY
            </h3>
            <p className="mt-1 font-mono-code text-xs font-bold text-[var(--ink-muted)]">
              ĐỘ CHÍNH XÁC: {accuracy}% ({roundCards.length} CẶP / {attempts} LƯỢT BẤM)
            </p>
          </div>

          <div className="mt-6 divide-y-2 divide-[var(--border-ink)] border-2 border-[var(--border-ink)] bg-[var(--bg-subtle)]">
            {roundCards.map((c) => (
              <div
                key={c.id}
                className="flex flex-col justify-between gap-2 px-4 py-3 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onSpeak(c.phrase, `match-win-${c.id}`)}
                    className="border-2 border-[#111111] bg-[#7CC4FF] p-1.5 text-[#111111]"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                  <span className="font-display text-base font-bold">{c.phrase}</span>
                </div>
                <div className="text-sm font-semibold sm:text-right">
                  <span className="border border-[#111111] bg-[#7BF1A8] px-2 py-0.5 font-bold text-[#111111]">
                    ≈ {c.paraphrase || c.meaning}
                  </span>
                  {c.paraphrase && (
                    <span className="ml-2 text-xs text-[var(--ink-muted)]">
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
              className="nb-btn inline-flex items-center gap-2 bg-[#FFE600] px-6 py-3 font-mono-code text-xs font-extrabold text-[#111111] uppercase"
            >
              <RotateCcw className="h-4 w-4 stroke-[2.5]" />
              CHƠI TIẾP 5 CẶP KHÁC
            </button>
          </div>
        </section>
      ) : (
        /* Side-by-side 2-column grid on BOTH mobile & desktop so user never has to scroll up/down to match */
        <div className="grid grid-cols-2 gap-2.5 sm:gap-5">
          {/* Left Column: Phrases */}
          <div className="space-y-2.5">
            <div className="border-2 border-[var(--border-ink)] bg-[#7CC4FF] px-2.5 py-1.5 font-mono-code text-[11px] font-extrabold text-[#111111] uppercase sm:text-xs">
              CỘT A // CỤM TỪ GỐC
            </div>
            {leftItems.map((item, idx) => {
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
                  className={`flex min-h-[76px] items-center justify-between gap-2 p-2.5 sm:min-h-[84px] sm:p-4 ${
                    isMatched
                      ? 'border-2 border-[var(--border-ink)] bg-[#7BF1A8] text-[#111111] opacity-65'
                      : isWrong
                        ? 'animate-nb-shake border-[3px] border-[#111111] bg-[#FF6B4A] text-[#111111]'
                        : isSelected
                          ? 'nb-btn-pressed bg-[#FFE600] text-[#111111]'
                          : 'nb-btn bg-[var(--bg-card)] text-[var(--ink)]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-mono-code text-[10px] font-bold opacity-70">
                      A{idx + 1} • {item.subLabel}
                    </div>
                    <div className="font-display mt-0.5 text-[13.5px] leading-snug font-bold wrap-break-word sm:text-base">
                      {item.label}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSpeak(item.label, `match-left-${item.cardId}`);
                      }}
                      title="Nghe phát âm"
                      className="hidden border border-[var(--border-ink)] bg-[var(--bg-subtle)] p-1.5 text-[var(--ink)] hover:bg-[#7CC4FF] hover:text-[#111111] sm:inline-flex"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                    {isMatched && <Check className="h-4 w-4 stroke-[3]" />}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Paraphrases / Meanings */}
          <div className="space-y-2.5">
            <div className="border-2 border-[var(--border-ink)] bg-[#DFB8FF] px-2.5 py-1.5 font-mono-code text-[11px] font-extrabold text-[#111111] uppercase sm:text-xs">
              CỘT B // PARAPHRASE
            </div>
            {rightItems.map((item, idx) => {
              const isMatched = matchedIds.has(item.cardId);
              const isSelected = selectedRight === item.cardId;
              const isWrong = wrongPair?.right === item.cardId;

              return (
                <button
                  key={item.cardId}
                  type="button"
                  disabled={isMatched}
                  onClick={() => handleSelectRight(item.cardId)}
                  className={`flex min-h-[76px] w-full items-center justify-between gap-2 p-2.5 text-left sm:min-h-[84px] sm:p-4 ${
                    isMatched
                      ? 'border-2 border-[var(--border-ink)] bg-[#7BF1A8] text-[#111111] opacity-65'
                      : isWrong
                        ? 'animate-nb-shake border-[3px] border-[#111111] bg-[#FF6B4A] text-[#111111]'
                        : isSelected
                          ? 'nb-btn-pressed bg-[#FFE600] text-[#111111]'
                          : 'nb-btn bg-[var(--bg-card)] text-[var(--ink)]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-mono-code text-[10px] font-bold opacity-70">
                      B{idx + 1} • {item.subLabel}
                    </div>
                    <div className="mt-0.5 text-[13px] leading-snug font-semibold wrap-break-word sm:text-[15px]">
                      {item.label}
                    </div>
                  </div>
                  {isMatched && <Check className="h-4 w-4 shrink-0 stroke-[3]" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
