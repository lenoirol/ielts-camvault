import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Edit3,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import type { SfxType } from '../hooks/useSfx';
import type { VocabCard } from '../types/vocab';
import { formatRelativeDue, isCardDue } from '../utils/srs';
import { splitSentenceByPhrase } from '../utils/textHelpers';

interface LibraryViewProps {
  cards: VocabCard[];
  stats: {
    total: number;
    dueToday: number;
    writingBank: number;
    mastered: number;
  };
  speakingKey: string | null;
  onSpeak: (text: string, key?: string) => void;
  onPlaySfx: (type: SfxType) => void;
  onEditCard: (card: VocabCard) => void;
  onDeleteCard: (id: string) => void;
  onToggleWritingBank: (card: VocabCard) => void;
  onOpenNewCard: () => void;
  onStartReview: () => void;
  onOpenReader: () => void;
}

export function LibraryView({
  cards,
  stats,
  speakingKey,
  onSpeak,
  onPlaySfx,
  onEditCard,
  onDeleteCard,
  onToggleWritingBank,
  onOpenNewCard,
  onStartReview,
  onOpenReader,
}: LibraryViewProps) {
  const [subTab, setSubTab] = useState<'all' | 'writing'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBook, setSelectedBook] = useState('ALL');
  const [selectedTest, setSelectedTest] = useState('ALL');
  const [selectedSkill, setSelectedSkill] = useState('ALL');
  const [selectedTopic, setSelectedTopic] = useState('ALL');
  const [selectedSrs, setSelectedSrs] = useState('ALL');

  const filterOptions = useMemo(() => {
    const books = Array.from(new Set(cards.map((c) => c.source.book))).sort();
    const tests = Array.from(new Set(cards.map((c) => c.source.test))).sort();
    const topics = Array.from(new Set(cards.flatMap((c) => c.topics))).sort();
    return { books, tests, topics };
  }, [cards]);

  const filteredCards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cards.filter((card) => {
      if (subTab === 'writing' && !card.isWritingBank) return false;
      if (selectedBook !== 'ALL' && card.source.book !== selectedBook) return false;
      if (selectedTest !== 'ALL' && card.source.test !== selectedTest) return false;
      if (selectedSkill !== 'ALL' && card.source.skill !== selectedSkill) return false;
      if (selectedTopic !== 'ALL' && !card.topics.includes(selectedTopic)) return false;

      if (selectedSrs === 'DUE') {
        if (!isCardDue(card)) return false;
      } else if (selectedSrs !== 'ALL') {
        if (card.srsLevel !== Number(selectedSrs)) return false;
      }

      if (q) {
        const haystack = [
          card.phrase,
          card.meaning,
          card.paraphrase,
          card.contextSentence,
          card.source.book,
          ...card.topics,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [
    cards,
    subTab,
    selectedBook,
    selectedTest,
    selectedSkill,
    selectedTopic,
    selectedSrs,
    searchQuery,
  ]);

  const hasActiveFilter =
    searchQuery.trim() !== '' ||
    selectedBook !== 'ALL' ||
    selectedTest !== 'ALL' ||
    selectedSkill !== 'ALL' ||
    selectedTopic !== 'ALL' ||
    selectedSrs !== 'ALL';

  const resetFilters = () => {
    onPlaySfx('click');
    setSearchQuery('');
    setSelectedBook('ALL');
    setSelectedTest('ALL');
    setSelectedSkill('ALL');
    setSelectedTopic('ALL');
    setSelectedSrs('ALL');
  };

  return (
    <div className="space-y-6">
      {/* Brutalist Stat Blocks */}
      <section className="grid gap-3.5 sm:grid-cols-3">
        {/* Total Cards */}
        <div className="nb-surface flex flex-col justify-between p-4">
          <div className="flex items-center justify-between border-b-2 border-[var(--border-ink)] pb-2">
            <span className="font-mono-code text-xs font-extrabold uppercase">
              01 // TỔNG PHIẾU TỪ
            </span>
            <span className="border border-[var(--border-ink)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono-code text-[10px] font-bold">
              VAULT
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="font-display text-4xl font-bold tracking-tight">
              {String(stats.total).padStart(2, '0')}
            </span>
            <span className="text-xs font-semibold text-[var(--ink-muted)]">
              cụm từ &amp; collocation
            </span>
          </div>
        </div>

        {/* Due Today CTA Block */}
        <button
          type="button"
          onClick={() => {
            onPlaySfx('click');
            onStartReview();
          }}
          className="nb-btn flex flex-col justify-between bg-[#FF6B4A] p-4 text-left text-[#111111]"
        >
          <div className="flex w-full items-center justify-between border-b-2 border-[#111111] pb-2">
            <span className="font-mono-code text-xs font-extrabold uppercase">
              02 // CẦN ÔN HÔM NAY
            </span>
            <ArrowUpRight className="h-4 w-4 stroke-[2.6]" />
          </div>
          <div className="mt-3 flex w-full items-baseline justify-between">
            <span className="font-display text-4xl font-bold tracking-tight">
              {String(stats.dueToday).padStart(2, '0')}
            </span>
            <span className="border-2 border-[#111111] bg-white px-2 py-0.5 font-mono-code text-xs font-extrabold">
              ÔN CLOZE NGAY →
            </span>
          </div>
        </button>

        {/* Writing Bank Block */}
        <button
          type="button"
          onClick={() => {
            onPlaySfx('toggleOn');
            setSubTab((prev) => (prev === 'writing' ? 'all' : 'writing'));
          }}
          className="nb-btn flex flex-col justify-between bg-[#FFE600] p-4 text-left text-[#111111]"
        >
          <div className="flex w-full items-center justify-between border-b-2 border-[#111111] pb-2">
            <span className="font-mono-code text-xs font-extrabold uppercase">
              03 // WRITING BANK 7.0+
            </span>
            <Sparkles className="h-4 w-4 stroke-[2.5]" />
          </div>
          <div className="mt-3 flex w-full items-baseline justify-between">
            <span className="font-display text-4xl font-bold tracking-tight">
              {String(stats.writingBank).padStart(2, '0')}
            </span>
            <span className="border-2 border-[#111111] bg-white px-2 py-0.5 font-mono-code text-xs font-extrabold">
              {subTab === 'writing' ? 'XEM TẤT CẢ' : 'LỌC TASK 2 →'}
            </span>
          </div>
        </button>
      </section>

      {/* Filter & Search Command Console */}
      <section className="nb-surface p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Dedicated All vs Writing Bank Folder Switch */}
          <div className="grid grid-cols-2 gap-2 sm:inline-flex">
            <button
              type="button"
              onClick={() => {
                onPlaySfx('click');
                setSubTab('all');
              }}
              className={`px-3.5 py-2 font-mono-code text-xs font-extrabold uppercase ${
                subTab === 'all'
                  ? 'nb-btn-pressed bg-[#7CC4FF] text-[#111111]'
                  : 'nb-btn bg-[var(--bg-subtle)] text-[var(--ink)]'
              }`}
            >
              TẤT CẢ THẺ [{cards.length}]
            </button>
            <button
              type="button"
              onClick={() => {
                onPlaySfx('click');
                setSubTab('writing');
              }}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 font-mono-code text-xs font-extrabold uppercase ${
                subTab === 'writing'
                  ? 'nb-btn-pressed bg-[#FFE600] text-[#111111]'
                  : 'nb-btn bg-[var(--bg-subtle)] text-[var(--ink)]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              WRITING BANK [{stats.writingBank}]
            </button>
          </div>

          {/* High-Contrast Search Input */}
          <div className="relative flex-1 lg:max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 stroke-[2.5] text-[var(--ink-muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm cụm từ, paraphrase, câu gốc hoặc nghĩa..."
              className="nb-input w-full py-2 pr-3 pl-10 text-base font-medium sm:text-sm"
            />
          </div>
        </div>

        {/* Multi-condition Dropdown Strip */}
        <div className="mt-3.5 grid grid-cols-2 gap-2 border-t-2 border-[var(--border-ink)] pt-3.5 sm:flex sm:flex-wrap sm:items-center">
          <select
            value={selectedBook}
            onChange={(e) => {
              onPlaySfx('click');
              setSelectedBook(e.target.value);
            }}
            className="nb-input px-2.5 py-1.5 font-mono-code text-xs font-bold"
          >
            <option value="ALL">SÁCH: TẤT CẢ</option>
            {filterOptions.books.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            value={selectedTest}
            onChange={(e) => {
              onPlaySfx('click');
              setSelectedTest(e.target.value);
            }}
            className="nb-input px-2.5 py-1.5 font-mono-code text-xs font-bold"
          >
            <option value="ALL">TEST: TẤT CẢ</option>
            {filterOptions.tests.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            value={selectedSkill}
            onChange={(e) => {
              onPlaySfx('click');
              setSelectedSkill(e.target.value);
            }}
            className="nb-input px-2.5 py-1.5 font-mono-code text-xs font-bold"
          >
            <option value="ALL">KỸ NĂNG: TẤT CẢ</option>
            <option value="Reading">Reading</option>
            <option value="Listening">Listening</option>
            <option value="Writing">Writing</option>
            <option value="Speaking">Speaking</option>
          </select>

          <select
            value={selectedTopic}
            onChange={(e) => {
              onPlaySfx('click');
              setSelectedTopic(e.target.value);
            }}
            className="nb-input px-2.5 py-1.5 font-mono-code text-xs font-bold"
          >
            <option value="ALL">CHỦ ĐỀ: TẤT CẢ</option>
            {filterOptions.topics.map((topic) => (
              <option key={topic} value={topic}>
                #{topic}
              </option>
            ))}
          </select>

          <select
            value={selectedSrs}
            onChange={(e) => {
              onPlaySfx('click');
              setSelectedSrs(e.target.value);
            }}
            className="nb-input col-span-2 px-2.5 py-1.5 font-mono-code text-xs font-bold sm:col-span-1"
          >
            <option value="ALL">MỨC SRS: TẤT CẢ</option>
            <option value="DUE">⚡ CẦN ÔN HÔM NAY</option>
            <option value="1">LEVEL 1 (1 NGÀY)</option>
            <option value="2">LEVEL 2 (3 NGÀY)</option>
            <option value="3">LEVEL 3 (7 NGÀY)</option>
            <option value="4">LEVEL 4 (14 NGÀY)</option>
            <option value="5">LEVEL 5 (30 NGÀY)</option>
          </select>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="nb-btn col-span-2 inline-flex items-center justify-center gap-1 bg-[#FF6B4A] px-3 py-1.5 font-mono-code text-xs font-extrabold text-[#111111] sm:col-span-1"
            >
              <RotateCcw className="h-3.5 w-3.5 stroke-[2.5]" />
              XÓA LỌC
            </button>
          )}
        </div>
      </section>

      {/* Archival Index Cards Grid */}
      {filteredCards.length === 0 ? (
        <div className="nb-surface p-10 text-center">
          <div className="mx-auto inline-block border-2 border-[var(--border-ink)] bg-[#FFE600] px-3 py-1 font-mono-code text-xs font-extrabold text-[#111111]">
            0 KẾT QUẢ
          </div>
          <p className="mt-3 font-display text-lg font-bold">
            Không có phiếu từ vựng nào khớp với điều kiện lọc.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="nb-btn bg-[var(--bg-subtle)] px-4 py-2 font-mono-code text-xs font-bold"
              >
                ĐẶT LẠI BỘ LỌC
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onPlaySfx('click');
                onOpenReader();
              }}
              className="nb-btn bg-[#7CC4FF] px-4 py-2 font-mono-code text-xs font-extrabold text-[#111111]"
            >
              MỞ PASSAGE READER
            </button>
            <button
              type="button"
              onClick={() => {
                onPlaySfx('click');
                onOpenNewCard();
              }}
              className="nb-btn bg-[#FFE600] px-4 py-2 font-mono-code text-xs font-extrabold text-[#111111]"
            >
              + THÊM PHIẾU MỚI
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredCards.map((card, index) => {
            const segments = splitSentenceByPhrase(card.contextSentence, card.phrase);
            const due = isCardDue(card);
            const phraseSpeakId = `card-phrase-${card.id}`;
            const sentenceSpeakId = `card-sent-${card.id}`;

            return (
              <article
                key={card.id}
                className="nb-surface flex flex-col justify-between overflow-hidden"
              >
                <div>
                  {/* Index Ticket Top Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--border-ink)] bg-[var(--bg-subtle)] px-4 py-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="border border-[#111111] bg-[#7CC4FF] px-2 py-0.5 font-mono-code text-[11px] font-extrabold text-[#111111]">
                        {card.source.book} // {card.source.test} // {card.source.skill} //{' '}
                        {card.source.part}
                      </span>
                      {card.isWritingBank && (
                        <span className="inline-flex items-center gap-1 border border-[#111111] bg-[#FFE600] px-2 py-0.5 font-mono-code text-[11px] font-extrabold text-[#111111]">
                          ★ WRITING 7.0+
                        </span>
                      )}
                    </div>

                    {/* Physical 5-Block Leitner SRS Meter */}
                    <div
                      title={`Leitner Level ${card.srsLevel}/5 • ${formatRelativeDue(card.nextReviewAt)}`}
                      className="flex items-center gap-1.5 font-mono-code text-[11px] font-bold"
                    >
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((lv) => (
                          <span
                            key={lv}
                            className={`h-2.5 w-2.5 border border-[var(--border-ink)] ${
                              lv <= card.srsLevel ? 'bg-[#7BF1A8]' : 'bg-transparent'
                            }`}
                          />
                        ))}
                      </div>
                      <span>LV.{card.srsLevel}</span>
                    </div>
                  </div>

                  {/* Card Core Content */}
                  <div className="p-4 sm:p-5">
                    {/* Phrase & Audio Button */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="font-mono-code text-[10px] font-bold text-[var(--ink-muted)]">
                          #{String(index + 1).padStart(2, '0')} •{' '}
                          {due ? '⚡ CẦN ÔN NGAY' : formatRelativeDue(card.nextReviewAt).toUpperCase()}
                        </span>
                        <h3 className="font-display mt-0.5 text-xl leading-snug font-bold tracking-tight sm:text-[22px]">
                          {card.phrase}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSpeak(card.phrase, phraseSpeakId)}
                        title="Nghe phát âm cụm từ"
                        className={`nb-btn inline-flex shrink-0 items-center gap-1.5 px-3 py-1.5 font-mono-code text-xs font-extrabold ${
                          speakingKey === phraseSpeakId
                            ? 'bg-[#FFE600] text-[#111111]'
                            : 'bg-[var(--bg-card)] text-[var(--ink)]'
                        }`}
                      >
                        <Volume2 className="h-4 w-4 stroke-[2.3]" />
                        <span>TỪ</span>
                      </button>
                    </div>

                    {/* Meaning (Clear high-legibility Vietnamese) */}
                    <p className="mt-2.5 text-[15px] leading-relaxed font-semibold">
                      → {card.meaning}
                    </p>

                    {/* Paraphrase Block */}
                    {card.paraphrase && (
                      <div className="mt-3 inline-flex flex-wrap items-center gap-1.5 border-2 border-[#111111] bg-[#7BF1A8] px-3 py-1 text-sm font-bold text-[#111111]">
                        <span className="font-mono-code font-extrabold">≈ PARAPHRASE:</span>
                        <span>{card.paraphrase}</span>
                      </div>
                    )}

                    {/* Context Quote Box */}
                    <div className="mt-4 border-2 border-[var(--border-ink)] border-l-[6px] bg-[var(--bg-subtle)] p-3.5">
                      <p className="font-serif-passage text-[15.5px] leading-[1.75]">
                        “
                        {segments.map((seg, i) =>
                          seg.isBlank ? (
                            <mark
                              key={i}
                              className="border border-[#111111] bg-[#FFE600] px-1.5 py-0.5 font-semibold text-[#111111]"
                            >
                              {seg.originalMatch ?? card.phrase}
                            </mark>
                          ) : (
                            <span key={i}>{seg.text}</span>
                          )
                        )}
                        ”
                      </p>

                      <div className="mt-2.5 flex justify-end">
                        <button
                          type="button"
                          onClick={() => onSpeak(card.contextSentence, sentenceSpeakId)}
                          className={`inline-flex items-center gap-1.5 border-2 border-[var(--border-ink)] px-2.5 py-1 font-mono-code text-[11px] font-extrabold transition-colors ${
                            speakingKey === sentenceSpeakId
                              ? 'bg-[#FFE600] text-[#111111]'
                              : 'bg-[var(--bg-card)] text-[var(--ink)] hover:bg-[#7CC4FF] hover:text-[#111111]'
                          }`}
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          <span>{speakingKey === sentenceSpeakId ? 'ĐANG ĐỌC...' : 'NGHE CẢ CÂU'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Tags & Mechanical Action Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-[var(--border-ink)] px-4 py-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    {card.topics.map((topic) => (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => {
                          onPlaySfx('click');
                          setSelectedTopic(topic);
                        }}
                        className="border border-[var(--border-ink)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono-code text-[11px] font-bold hover:bg-[#FFE600] hover:text-[#111111]"
                      >
                        #{topic}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onPlaySfx(card.isWritingBank ? 'toggleOff' : 'toggleOn');
                        onToggleWritingBank(card);
                      }}
                      title={
                        card.isWritingBank
                          ? 'Gỡ khỏi Writing Bank'
                          : 'Đánh dấu vào Writing Bank 7.0+'
                      }
                      className={`flex h-8 w-8 items-center justify-center border-2 border-[var(--border-ink)] transition-colors ${
                        card.isWritingBank
                          ? 'bg-[#FFE600] text-[#111111]'
                          : 'bg-[var(--bg-card)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      <Sparkles className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onPlaySfx('click');
                        onEditCard(card);
                      }}
                      title="Chỉnh sửa thẻ"
                      className="flex h-8 w-8 items-center justify-center border-2 border-[var(--border-ink)] bg-[var(--bg-card)] hover:bg-[#7CC4FF] hover:text-[#111111]"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onPlaySfx('click');
                        if (window.confirm(`Xóa thẻ "${card.phrase}" khỏi kho lưu trữ?`)) {
                          onPlaySfx('error');
                          onDeleteCard(card.id);
                        }
                      }}
                      title="Xóa thẻ"
                      className="flex h-8 w-8 items-center justify-center border-2 border-[var(--border-ink)] bg-[var(--bg-card)] hover:bg-[#FF6B4A] hover:text-[#111111]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
