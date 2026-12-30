import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Edit3,
  RotateCcw,
  Search,
  SlidersHorizontal,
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
  const [showFilters, setShowFilters] = useState(false);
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

  const activeDropdownCount = [
    selectedBook !== 'ALL',
    selectedTest !== 'ALL',
    selectedSkill !== 'ALL',
    selectedTopic !== 'ALL',
    selectedSrs !== 'ALL',
  ].filter(Boolean).length;

  const hasActiveFilter = searchQuery.trim() !== '' || activeDropdownCount > 0;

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
      {/* Calm Overview Header (Things 3 / Readwise style) */}
      <section className="flex flex-col gap-3 border-b border-[var(--border)] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif-reading text-2xl font-semibold tracking-tight text-[var(--fg)] sm:text-[26px]">
            Sổ tay từ vựng Cambridge
          </h1>
          <p className="mt-1 text-sm text-[var(--fg-secondary)]">
            <span className="tabular-nums font-medium text-[var(--fg)]">{stats.total}</span> cụm từ đã lưu
            <span className="mx-2 text-[var(--border-strong)]">·</span>
            <span className="tabular-nums font-medium text-[var(--fg)]">{stats.writingBank}</span> cụm Writing 7.0+
          </p>
        </div>

        {stats.dueToday > 0 && (
          <button
            type="button"
            onClick={() => {
              onPlaySfx('click');
              onStartReview();
            }}
            className="inline-flex items-center justify-between gap-3 self-start rounded-xl border border-[var(--amber-border)] bg-[var(--amber-bg)] px-4 py-2.5 text-left text-[13px] font-medium text-[var(--amber-ink)] transition hover:opacity-90 sm:self-auto"
          >
            <span>
              Có <strong className="tabular-nums font-semibold">{stats.dueToday} thẻ</strong> đến hạn ôn hôm nay
            </span>
            <span className="inline-flex items-center gap-1 font-semibold">
              Ôn ngay <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>
        )}
      </section>

      {/* Clean Search, Tabs & Optional Filters */}
      <section className="space-y-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          {/* Sub-tabs: All vs Writing Bank */}
          <div className="inline-flex self-start rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-0.5">
            <button
              type="button"
              onClick={() => {
                onPlaySfx('click');
                setSubTab('all');
              }}
              className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition ${
                subTab === 'all'
                  ? 'bg-[var(--surface)] text-[var(--fg)] shadow-2xs'
                  : 'text-[var(--fg-secondary)] hover:text-[var(--fg)]'
              }`}
            >
              Tất cả ({cards.length})
            </button>
            <button
              type="button"
              onClick={() => {
                onPlaySfx('click');
                setSubTab('writing');
              }}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium transition ${
                subTab === 'writing'
                  ? 'bg-[var(--surface)] text-[var(--fg)] shadow-2xs'
                  : 'text-[var(--fg-secondary)] hover:text-[var(--fg)]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5 text-[var(--amber-ink)]" />
              Writing Bank ({stats.writingBank})
            </button>
          </div>

          {/* Search + Filter Toggle */}
          <div className="flex flex-1 items-center gap-2 sm:max-w-md">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm từ vựng, đồng nghĩa, câu gốc..."
                className="ed-input w-full py-2 pr-3 pl-9 text-base sm:text-[13.5px]"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                onPlaySfx('click');
                setShowFilters((prev) => !prev);
              }}
              className={`inline-flex h-[38px] shrink-0 items-center gap-1.5 rounded-lg border px-3 text-[13px] font-medium transition ${
                showFilters || activeDropdownCount > 0
                  ? 'border-[var(--fg-secondary)] bg-[var(--surface)] text-[var(--fg)]'
                  : 'border-[var(--border-strong)] bg-[var(--surface)] text-[var(--fg-secondary)] hover:text-[var(--fg)]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Lọc</span>
              {activeDropdownCount > 0 && (
                <span className="tabular-nums rounded-full bg-[var(--fg)] px-1.5 text-[10px] font-semibold text-[var(--bg)]">
                  {activeDropdownCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Collapsible Filter Strip (keeps UI super clean until needed) */}
        {(showFilters || activeDropdownCount > 0) && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <select
              value={selectedBook}
              onChange={(e) => {
                onPlaySfx('click');
                setSelectedBook(e.target.value);
              }}
              className="ed-input px-2.5 py-1.5 text-xs font-medium"
            >
              <option value="ALL">Mọi cuốn sách</option>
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
              className="ed-input px-2.5 py-1.5 text-xs font-medium"
            >
              <option value="ALL">Mọi bài Test</option>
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
              className="ed-input px-2.5 py-1.5 text-xs font-medium"
            >
              <option value="ALL">Mọi kỹ năng</option>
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
              className="ed-input px-2.5 py-1.5 text-xs font-medium"
            >
              <option value="ALL">Mọi chủ đề</option>
              {filterOptions.topics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>

            <select
              value={selectedSrs}
              onChange={(e) => {
                onPlaySfx('click');
                setSelectedSrs(e.target.value);
              }}
              className="ed-input px-2.5 py-1.5 text-xs font-medium"
            >
              <option value="ALL">Mọi cấp độ nhớ</option>
              <option value="DUE">Đến hạn ôn hôm nay</option>
              <option value="1">Level 1 (1 ngày)</option>
              <option value="2">Level 2 (3 ngày)</option>
              <option value="3">Level 3 (7 ngày)</option>
              <option value="4">Level 4 (14 ngày)</option>
              <option value="5">Level 5 (30 ngày)</option>
            </select>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--coral)] hover:bg-[var(--coral-bg)]"
              >
                <RotateCcw className="h-3 w-3" />
                Đặt lại
              </button>
            )}
          </div>
        )}
      </section>

      {/* Cards List / 2-Column Editorial Grid */}
      {filteredCards.length === 0 ? (
        <div className="ed-card px-6 py-14 text-center">
          <p className="text-[15px] font-medium text-[var(--fg)]">
            Không tìm thấy thẻ từ vựng nào phù hợp.
          </p>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">
            Thử bỏ điều kiện lọc, thêm thẻ mới hoặc mở trình đọc bài để bôi đen cụm từ.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2 text-xs font-medium text-[var(--fg)] hover:bg-[var(--surface-subtle)]"
              >
                Xóa bộ lọc
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onPlaySfx('click');
                onOpenReader();
              }}
              className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2 text-xs font-medium text-[var(--fg)] hover:bg-[var(--surface-subtle)]"
            >
              Đọc bài &amp; Tạo thẻ
            </button>
            <button
              type="button"
              onClick={() => {
                onPlaySfx('click');
                onOpenNewCard();
              }}
              className="rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-medium text-[var(--accent-fg)]"
            >
              + Thêm thẻ mới
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredCards.map((card) => {
            const segments = splitSentenceByPhrase(card.contextSentence, card.phrase);
            const phraseSpeakId = `card-phrase-${card.id}`;
            const sentenceSpeakId = `card-sent-${card.id}`;

            return (
              <article
                key={card.id}
                className="ed-card group flex flex-col justify-between p-5 transition-colors hover:border-[var(--border-strong)] sm:p-6"
              >
                <div>
                  {/* Phrase Row */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif-reading text-[20px] leading-snug font-semibold text-[var(--fg)]">
                        {card.phrase}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onSpeak(card.phrase, phraseSpeakId)}
                        title="Nghe phát âm cụm từ"
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-full transition ${
                          speakingKey === phraseSpeakId
                            ? 'bg-[var(--fg)] text-[var(--bg)]'
                            : 'bg-[var(--surface-subtle)] text-[var(--fg-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                        }`}
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Quiet Writing Bank tag */}
                    {card.isWritingBank && (
                      <span className="shrink-0 rounded-md border border-[var(--amber-border)] bg-[var(--amber-bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--amber-ink)]">
                        Writing 7.0+
                      </span>
                    )}
                  </div>

                  {/* Vietnamese Meaning */}
                  <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--fg-secondary)]">
                    {card.meaning}
                  </p>

                  {/* Paraphrase Synonym */}
                  {card.paraphrase && (
                    <div className="mt-2.5 inline-flex items-baseline gap-1.5 rounded-md border border-[var(--sage-border)] bg-[var(--sage-bg)] px-2.5 py-1 text-[13px] font-medium text-[var(--sage)]">
                      <span className="opacity-75">≈</span>
                      <span>{card.paraphrase}</span>
                    </div>
                  )}

                  {/* Context Sentence Inset */}
                  <div className="ed-inset mt-4 px-4 py-3.5">
                    <p className="font-serif-reading text-[15.5px] leading-[1.78] text-[var(--fg)]">
                      “
                      {segments.map((seg, i) =>
                        seg.isBlank ? (
                          <mark
                            key={i}
                            className="rounded-xs bg-[var(--marker-bg)] px-1 py-0.5 font-medium text-[var(--fg)]"
                          >
                            {seg.originalMatch ?? card.phrase}
                          </mark>
                        ) : (
                          <span key={i}>{seg.text}</span>
                        )
                      )}
                      ”
                    </p>
                    <div className="mt-2 flex items-center justify-between text-xs text-[var(--fg-muted)]">
                      <span>
                        {card.source.book} · {card.source.test} · {card.source.skill}{' '}
                        {card.source.part}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSpeak(card.contextSentence, sentenceSpeakId)}
                        className={`inline-flex items-center gap-1 font-medium transition ${
                          speakingKey === sentenceSpeakId
                            ? 'text-[var(--fg)]'
                            : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
                        }`}
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>{speakingKey === sentenceSpeakId ? 'Đang đọc...' : 'Nghe câu'}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Subtle Footer: Topics, SRS dots & quiet actions */}
                <div className="mt-4 flex items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {card.topics.map((topic) => (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => {
                          onPlaySfx('click');
                          setSelectedTopic(topic);
                        }}
                        className="rounded-md bg-[var(--surface-subtle)] px-2 py-0.5 text-[11.5px] text-[var(--fg-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
                      >
                        {topic}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Quiet 5-dot Leitner SRS Indicator */}
                    <div
                      title={`Cấp độ nhớ ${card.srsLevel}/5 · ${formatRelativeDue(card.nextReviewAt)}`}
                      className="flex items-center gap-1 pr-1"
                    >
                      {[1, 2, 3, 4, 5].map((lv) => (
                        <span
                          key={lv}
                          className={`h-1.5 w-1.5 rounded-full ${
                            lv <= card.srsLevel
                              ? 'bg-[var(--sage)]'
                              : 'bg-[var(--border-strong)]'
                          }`}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onPlaySfx(card.isWritingBank ? 'toggleOff' : 'toggleOn');
                        onToggleWritingBank(card);
                      }}
                      title={
                        card.isWritingBank
                          ? 'Gỡ khỏi Writing Bank'
                          : 'Lưu vào Writing Bank 7.0+'
                      }
                      className={`rounded-md p-1.5 transition ${
                        card.isWritingBank
                          ? 'text-[var(--amber-ink)] hover:bg-[var(--amber-bg)]'
                          : 'text-[var(--fg-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--fg)]'
                      }`}
                    >
                      <Bookmark
                        className="h-3.5 w-3.5"
                        fill={card.isWritingBank ? 'currentColor' : 'none'}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onPlaySfx('click');
                        onEditCard(card);
                      }}
                      title="Chỉnh sửa"
                      className="rounded-md p-1.5 text-[var(--fg-muted)] transition hover:bg-[var(--surface-subtle)] hover:text-[var(--fg)]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onPlaySfx('click');
                        if (window.confirm(`Xóa thẻ "${card.phrase}" khỏi sổ tay?`)) {
                          onPlaySfx('error');
                          onDeleteCard(card.id);
                        }
                      }}
                      title="Xóa thẻ"
                      className="rounded-md p-1.5 text-[var(--fg-muted)] transition hover:bg-[var(--coral-bg)] hover:text-[var(--coral)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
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
