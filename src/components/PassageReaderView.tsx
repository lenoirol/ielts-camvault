import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpenCheck,
  ChevronDown,
  Edit3,
  Plus,
  Volume2,
  Wand2,
} from 'lucide-react';
import { SAMPLE_PASSAGES } from '../data/samplePassages';
import type { SfxType } from '../hooks/useSfx';
import type { SkillType, VocabCard, VocabCardDraft } from '../types/vocab';
import { cleanPdfText, extractSentenceAtOffsets } from '../utils/textHelpers';

interface SelectionPopover {
  phrase: string;
  contextSentence: string;
  x: number;
  y: number;
  placeBelow: boolean;
}

interface PassageReaderViewProps {
  existingCards: VocabCard[];
  onCreateFromHighlight: (draft: Partial<VocabCardDraft>) => void;
  onSpeak: (text: string, key?: string) => void;
  onPlaySfx: (type: SfxType) => void;
}

const PASSAGE_STORAGE_KEY = 'ielts_camvault_reader_passage_v1';

export function PassageReaderView({
  existingCards,
  onCreateFromHighlight,
  onSpeak,
  onPlaySfx,
}: PassageReaderViewProps) {
  const [passageText, setPassageText] = useState<string>(() => {
    const saved = localStorage.getItem(PASSAGE_STORAGE_KEY);
    return saved ?? SAMPLE_PASSAGES[0].content;
  });
  const [mode, setMode] = useState<'read' | 'edit'>(() =>
    passageText.trim() ? 'read' : 'edit'
  );
  const [showSourceConfig, setShowSourceConfig] = useState(false);
  const [book, setBook] = useState('Cam 21');
  const [test, setTest] = useState('Test 1');
  const [skill, setSkill] = useState<SkillType>('Reading');
  const [part, setPart] = useState('P2');
  const [defaultTopic, setDefaultTopic] = useState('Health');
  const [popover, setPopover] = useState<SelectionPopover | null>(null);

  const readerContainerRef = useRef<HTMLDivElement>(null);
  const lastHighlightedRef = useRef<string>('');

  useEffect(() => {
    localStorage.setItem(PASSAGE_STORAGE_KEY, passageText);
  }, [passageText]);

  const computeOffsetsInContainer = (
    container: HTMLElement,
    range: Range
  ): { start: number; end: number; fullText: string } | null => {
    if (!container.contains(range.startContainer) || !container.contains(range.endContainer)) {
      return null;
    }
    const preStartRange = document.createRange();
    preStartRange.selectNodeContents(container);
    preStartRange.setEnd(range.startContainer, range.startOffset);
    const start = preStartRange.toString().length;

    const selectedLen = range.toString().length;
    const fullText = container.textContent ?? '';
    return {
      start,
      end: start + selectedLen,
      fullText,
    };
  };

  const handleSelectionCheck = useCallback(() => {
    if (mode !== 'read') {
      setPopover(null);
      return;
    }

    const selection = window.getSelection();
    const container = readerContainerRef.current;
    if (!selection || selection.isCollapsed || selection.rangeCount === 0 || !container) {
      lastHighlightedRef.current = '';
      setPopover(null);
      return;
    }

    const rawText = selection.toString().replace(/\s+/g, ' ').trim();
    if (rawText.length < 2 || rawText.length > 160) {
      setPopover(null);
      return;
    }

    const range = selection.getRangeAt(0);
    const offsets = computeOffsetsInContainer(container, range);
    if (!offsets) {
      setPopover(null);
      return;
    }

    const rect = range.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) {
      setPopover(null);
      return;
    }

    if (lastHighlightedRef.current !== rawText) {
      lastHighlightedRef.current = rawText;
      onPlaySfx('marker');
    }

    const sentence = extractSentenceAtOffsets(offsets.fullText, offsets.start, offsets.end);
    const placeBelow = rect.top < 130;
    const centerX = Math.min(
      window.innerWidth - 140,
      Math.max(140, rect.left + rect.width / 2)
    );
    const anchorY = placeBelow ? rect.bottom + 10 : rect.top - 10;

    setPopover({
      phrase: rawText,
      contextSentence: sentence || rawText,
      x: centerX,
      y: anchorY,
      placeBelow,
    });
  }, [mode, onPlaySfx]);

  useEffect(() => {
    const handleScrollOrResize = () => {
      setPopover((prev) => (prev ? null : prev));
    };
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    return () => {
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, []);

  const loadSample = (sampleId: string) => {
    const found = SAMPLE_PASSAGES.find((s) => s.id === sampleId);
    if (!found) return;
    onPlaySfx('click');
    setPassageText(found.content);
    setBook(found.source.book);
    setTest(found.source.test);
    setSkill(found.source.skill);
    setPart(found.source.part);
    setDefaultTopic(found.topics[0] ?? 'General');
    setPopover(null);
    setMode('read');
  };

  const handleCleanPdf = () => {
    onPlaySfx('stamp');
    setPassageText((prev) => cleanPdfText(prev));
  };

  const triggerCreateCard = () => {
    if (!popover) return;
    onPlaySfx('click');
    onCreateFromHighlight({
      phrase: popover.phrase,
      contextSentence: popover.contextSentence,
      source: {
        book,
        test,
        skill,
        part,
      },
      topics: defaultTopic.trim() ? [defaultTopic.trim()] : [],
    });
    window.getSelection()?.removeAllRanges();
    lastHighlightedRef.current = '';
    setPopover(null);
  };

  const renderHighlightedParagraph = (paragraph: string) => {
    const savedPhrases = existingCards
      .map((c) => c.phrase.trim())
      .filter((p) => p.length >= 3)
      .sort((a, b) => b.length - a.length);

    if (savedPhrases.length === 0) return paragraph;

    const escaped = savedPhrases.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
    const parts = paragraph.split(regex);

    const lowerSet = new Set(savedPhrases.map((p) => p.toLowerCase()));
    return parts.map((part, idx) =>
      lowerSet.has(part.toLowerCase()) ? (
        <span
          key={idx}
          title="Đã lưu trong sổ tay"
          className="rounded-xs bg-[var(--marker-bg)] px-0.5"
        >
          {part}
        </span>
      ) : (
        <span key={idx}>{part}</span>
      )
    );
  };

  const paragraphs = passageText
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Quiet Editorial Reader Toolbar */}
      <section className="space-y-3 border-b border-[var(--border)] pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <h1 className="font-serif-reading text-xl font-semibold text-[var(--fg)] sm:text-2xl">
              Đọc văn bản &amp; Bôi đen tạo thẻ
            </h1>
            <p className="mt-0.5 text-[13px] text-[var(--fg-secondary)]">
              Bôi đen bất kỳ từ hoặc cụm từ nào để trích tự động cả câu gốc vào thẻ học.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onPlaySfx('click');
                setPopover(null);
                setMode((prev) => (prev === 'read' ? 'edit' : 'read'));
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium transition ${
                mode === 'edit'
                  ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                  : 'border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--fg)] hover:bg-[var(--surface-subtle)]'
              }`}
            >
              {mode === 'edit' ? (
                <>
                  <BookOpenCheck className="h-3.5 w-3.5" />
                  Chuyển sang Đọc
                </>
              ) : (
                <>
                  <Edit3 className="h-3.5 w-3.5" />
                  Dán bài mới
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCleanPdf}
              title="Tự động nối các dòng bị ngắt khi copy từ file PDF"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1.5 text-[13px] font-medium text-[var(--fg-secondary)] transition hover:bg-[var(--surface-subtle)] hover:text-[var(--fg)]"
            >
              <Wand2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Dọn dòng PDF</span>
            </button>
          </div>
        </div>

        {/* Compact Sample Chips + Collapsible Source Pill */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-[var(--fg-muted)]">Bài mẫu Cam 21:</span>
            {SAMPLE_PASSAGES.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => loadSample(sample.id)}
                className="rounded-md bg-[var(--surface-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--fg-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
              >
                {sample.title}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              onPlaySfx('click');
              setShowSourceConfig((prev) => !prev);
            }}
            className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs text-[var(--fg-secondary)] hover:text-[var(--fg)]"
          >
            <span>
              Nguồn: {book} · {test} · {skill} {part}
            </span>
            <ChevronDown className="h-3 w-3" />
          </button>
        </div>

        {showSourceConfig && (
          <div className="ed-card grid grid-cols-2 gap-2.5 p-3.5 sm:grid-cols-5">
            <div>
              <label className="mb-1 block text-[11px] text-[var(--fg-muted)]">Sách</label>
              <input
                type="text"
                value={book}
                onChange={(e) => setBook(e.target.value)}
                className="ed-input w-full px-2.5 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[var(--fg-muted)]">Test</label>
              <select
                value={test}
                onChange={(e) => setTest(e.target.value)}
                className="ed-input w-full px-2.5 py-1.5 text-xs"
              >
                <option value="Test 1">Test 1</option>
                <option value="Test 2">Test 2</option>
                <option value="Test 3">Test 3</option>
                <option value="Test 4">Test 4</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[var(--fg-muted)]">Kỹ năng</label>
              <select
                value={skill}
                onChange={(e) => setSkill(e.target.value as SkillType)}
                className="ed-input w-full px-2.5 py-1.5 text-xs"
              >
                <option value="Reading">Reading</option>
                <option value="Listening">Listening</option>
                <option value="Writing">Writing</option>
                <option value="Speaking">Speaking</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[var(--fg-muted)]">Phần</label>
              <input
                type="text"
                value={part}
                onChange={(e) => setPart(e.target.value)}
                className="ed-input w-full px-2.5 py-1.5 text-xs"
              />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="mb-1 block text-[11px] text-[var(--fg-muted)]">Chủ đề</label>
              <input
                type="text"
                value={defaultTopic}
                onChange={(e) => setDefaultTopic(e.target.value)}
                className="ed-input w-full px-2.5 py-1.5 text-xs"
              />
            </div>
          </div>
        )}
      </section>

      {/* Distraction-Free Reading Page / Paste Area */}
      {mode === 'edit' ? (
        <section className="ed-card p-5 sm:p-6">
          <div className="mb-2 flex items-center justify-between">
            <label className="text-[13px] font-medium text-[var(--fg-secondary)]">
              Dán đoạn văn Reading hoặc Audioscript từ file PDF Cambridge:
            </label>
            {passageText.trim() && (
              <button
                type="button"
                onClick={() => setPassageText('')}
                className="text-xs text-[var(--coral)] hover:underline"
              >
                Xóa trắng
              </button>
            )}
          </div>
          <textarea
            rows={13}
            value={passageText}
            onChange={(e) => setPassageText(e.target.value)}
            placeholder="Dán nội dung bài đọc hoặc lời thoại nghe vào đây..."
            className="ed-input font-serif-reading w-full p-4 text-base leading-relaxed sm:text-[17px]"
          />
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => {
                handleCleanPdf();
                setMode('read');
              }}
              disabled={!passageText.trim()}
              className="rounded-lg bg-[var(--accent)] px-4 py-2 text-[13px] font-medium text-[var(--accent-fg)] disabled:opacity-40"
            >
              Dọn dòng PDF &amp; Bắt đầu đọc
            </button>
          </div>
        </section>
      ) : (
        <section className="ed-card px-5 py-7 sm:px-12 sm:py-11">
          {paragraphs.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-[var(--fg-muted)]">Chưa có nội dung bài đọc.</p>
              <button
                type="button"
                onClick={() => setMode('edit')}
                className="mt-3 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-medium text-[var(--accent-fg)]"
              >
                Dán văn bản mới
              </button>
            </div>
          ) : (
            <div
              ref={readerContainerRef}
              onMouseUp={handleSelectionCheck}
              onKeyUp={handleSelectionCheck}
              onTouchEnd={() => setTimeout(handleSelectionCheck, 90)}
              className="font-serif-reading mx-auto max-w-[64ch] space-y-6 text-[18px] leading-[1.92] text-[var(--fg)] sm:text-[19px]"
            >
              {paragraphs.map((para, idx) => (
                <p key={idx}>{renderHighlightedParagraph(para)}</p>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Desktop Subtle Floating Pill + Mobile Docked Thumb Pill */}
      {popover && mode === 'read' && (
        <>
          <div
            style={{
              position: 'fixed',
              left: `${popover.x}px`,
              top: `${popover.y}px`,
              transform: popover.placeBelow
                ? 'translate(-50%, 0)'
                : 'translate(-50%, -100%)',
            }}
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            className="z-50 hidden items-center gap-1 rounded-full bg-[#1C1A17] p-1 text-[#FAF8F4] shadow-lg sm:flex dark:border dark:border-[var(--border-strong)]"
          >
            <button
              type="button"
              onClick={triggerCreateCard}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition hover:bg-white/10"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tạo thẻ từ cụm này</span>
            </button>
            <div className="h-3.5 w-px bg-white/20" />
            <button
              type="button"
              onClick={() => onSpeak(popover.phrase, 'reader-selection')}
              title="Nghe phát âm"
              className="rounded-full p-1.5 transition hover:bg-white/10"
            >
              <Volume2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <div
            style={{
              bottom: 'calc(4.4rem + env(safe-area-inset-bottom))',
            }}
            className="ed-card fixed inset-x-3 z-40 flex items-center justify-between gap-2.5 p-2.5 shadow-lg sm:hidden"
          >
            <div className="min-w-0 flex-1 pl-1">
              <div className="text-[11px] text-[var(--fg-muted)]">Cụm vừa chọn</div>
              <div className="font-serif-reading truncate text-sm font-semibold text-[var(--fg)]">
                “{popover.phrase}”
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => onSpeak(popover.phrase, 'reader-selection-mobile')}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--surface-subtle)] text-[var(--fg)]"
              >
                <Volume2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={triggerCreateCard}
                className="inline-flex h-9 items-center gap-1 rounded-lg bg-[var(--accent)] px-3 text-xs font-medium text-[var(--accent-fg)]"
              >
                <Plus className="h-3.5 w-3.5" />
                Tạo thẻ
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
