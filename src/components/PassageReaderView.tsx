import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpenCheck,
  Edit3,
  Highlighter,
  PlusCircle,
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
    const placeBelow = rect.top < 140;
    const centerX = Math.min(
      window.innerWidth - 155,
      Math.max(155, rect.left + rect.width / 2)
    );
    const anchorY = placeBelow ? rect.bottom + 12 : rect.top - 12;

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
          title="Cụm này đã có trong kho CamVault"
          className="border-b-[3px] border-[#7BF1A8] bg-[#7BF1A8]/25 px-0.5 font-semibold"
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
    <div className="space-y-5">
      {/* Control Header Box */}
      <section className="nb-surface p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 border-2 border-[#111111] bg-[#DFB8FF] px-2.5 py-0.5 font-mono-code text-xs font-extrabold text-[#111111]">
              <Highlighter className="h-3.5 w-3.5" />
              PASSAGE READER // HIGHLIGHT TO CAPTURE
            </div>
            <h2 className="font-display mt-2 text-lg font-bold sm:text-xl">
              Dán bài đọc Cambridge &amp; Bôi đen cụm từ để tạo thẻ
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onPlaySfx('click');
                setPopover(null);
                setMode((prev) => (prev === 'read' ? 'edit' : 'read'));
              }}
              className={`nb-btn inline-flex items-center gap-1.5 px-3.5 py-2 font-mono-code text-xs font-extrabold uppercase ${
                mode === 'edit'
                  ? 'bg-[#7BF1A8] text-[#111111]'
                  : 'bg-[#FFE600] text-[#111111]'
              }`}
            >
              {mode === 'edit' ? (
                <>
                  <BookOpenCheck className="h-4 w-4" />
                  XONG • CHUYỂN SANG ĐỌC &amp; BÔI ĐEN
                </>
              ) : (
                <>
                  <Edit3 className="h-4 w-4" />
                  DÁN / SỬA ĐOẠN VĂN
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCleanPdf}
              title="Nối các dòng bị ngắt lưng chừng khi copy từ file PDF Cambridge"
              className="nb-btn inline-flex items-center gap-1.5 bg-[var(--bg-subtle)] px-3.5 py-2 font-mono-code text-xs font-extrabold uppercase"
            >
              <Wand2 className="h-4 w-4" />
              DỌN DÒNG GÃY PDF
            </button>
          </div>
        </div>

        {/* Sample Passages Strip */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t-2 border-[var(--border-ink)] pt-3.5">
          <span className="font-mono-code text-xs font-extrabold uppercase">
            BÀI ĐỌC MẪU CAM 21:
          </span>
          {SAMPLE_PASSAGES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => loadSample(sample.id)}
              className="nb-btn bg-[var(--bg-subtle)] px-3 py-1.5 font-mono-code text-xs font-bold hover:bg-[#7CC4FF] hover:text-[#111111]"
            >
              {sample.title}
            </button>
          ))}
        </div>

        {/* Default Card Source Punch-Strip */}
        <div className="mt-3 grid grid-cols-2 gap-2 border-t-2 border-[var(--border-ink)] pt-3.5 sm:grid-cols-5">
          <div>
            <label className="mb-1 block font-mono-code text-[10px] font-bold text-[var(--ink-muted)]">
              SÁCH MẶC ĐỊNH
            </label>
            <input
              type="text"
              value={book}
              onChange={(e) => setBook(e.target.value)}
              className="nb-input w-full px-2.5 py-1.5 font-mono-code text-xs font-bold"
            />
          </div>
          <div>
            <label className="mb-1 block font-mono-code text-[10px] font-bold text-[var(--ink-muted)]">
              BÀI TEST
            </label>
            <select
              value={test}
              onChange={(e) => setTest(e.target.value)}
              className="nb-input w-full px-2.5 py-1.5 font-mono-code text-xs font-bold"
            >
              <option value="Test 1">Test 1</option>
              <option value="Test 2">Test 2</option>
              <option value="Test 3">Test 3</option>
              <option value="Test 4">Test 4</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-mono-code text-[10px] font-bold text-[var(--ink-muted)]">
              KỸ NĂNG
            </label>
            <select
              value={skill}
              onChange={(e) => setSkill(e.target.value as SkillType)}
              className="nb-input w-full px-2.5 py-1.5 font-mono-code text-xs font-bold"
            >
              <option value="Reading">Reading</option>
              <option value="Listening">Listening</option>
              <option value="Writing">Writing</option>
              <option value="Speaking">Speaking</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-mono-code text-[10px] font-bold text-[var(--ink-muted)]">
              PHẦN (PART)
            </label>
            <input
              type="text"
              value={part}
              onChange={(e) => setPart(e.target.value)}
              className="nb-input w-full px-2.5 py-1.5 font-mono-code text-xs font-bold"
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="mb-1 block font-mono-code text-[10px] font-bold text-[var(--ink-muted)]">
              CHỦ ĐỀ GẮN SẴN
            </label>
            <input
              type="text"
              value={defaultTopic}
              onChange={(e) => setDefaultTopic(e.target.value)}
              className="nb-input w-full px-2.5 py-1.5 font-mono-code text-xs font-bold"
            />
          </div>
        </div>
      </section>

      {/* Main Exam Booklet Sheet */}
      {mode === 'edit' ? (
        <section className="nb-surface-lg p-4 sm:p-6">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="font-mono-code text-xs font-extrabold uppercase">
              DÁN NỘI DUNG BÀI READING / AUDIOSCRIPT TỪ PDF:
            </span>
            {passageText.trim() && (
              <button
                type="button"
                onClick={() => {
                  onPlaySfx('error');
                  setPassageText('');
                }}
                className="border-2 border-[#111111] bg-[#FF6B4A] px-2.5 py-1 font-mono-code text-xs font-extrabold text-[#111111]"
              >
                XÓA TRẮNG
              </button>
            )}
          </div>
          <textarea
            rows={13}
            value={passageText}
            onChange={(e) => setPassageText(e.target.value)}
            placeholder="Copy một bài Reading hoặc Listening transcript từ Cambridge 21.pdf và dán vào đây..."
            className="nb-input font-serif-passage w-full p-4 text-base leading-relaxed sm:text-lg"
          />
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => {
                handleCleanPdf();
                setMode('read');
              }}
              disabled={!passageText.trim()}
              className="nb-btn bg-[#7BF1A8] px-5 py-2.5 font-display text-sm font-bold text-[#111111] uppercase"
            >
              DỌN DÒNG PDF &amp; BẮT ĐẦU ĐỌC BÔI ĐEN →
            </button>
          </div>
        </section>
      ) : (
        <section className="nb-surface-lg overflow-hidden">
          {/* Exam Booklet Banner */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-[var(--border-ink)] bg-[var(--bg-subtle)] px-4 py-3 sm:px-8">
            <span className="border-2 border-[#111111] bg-[#FFE600] px-3 py-1 font-mono-code text-xs font-extrabold text-[#111111]">
              ✍ DÙNG CHUỘT / NGÓN TAY BÔI ĐEN CỤM TỪ BẤT KỲ ĐỂ TẠO THẺ
            </span>
            <span className="font-mono-code text-xs font-bold text-[var(--ink-muted)]">
              GẠCH CHÂN XANH = ĐÃ LƯU TRONG KHO
            </span>
          </div>

          <div className="px-4 py-7 sm:px-10 sm:py-10">
            {paragraphs.length === 0 ? (
              <div className="py-12 text-center">
                <p className="font-display text-base font-bold">Chưa có đoạn văn nào.</p>
                <button
                  type="button"
                  onClick={() => setMode('edit')}
                  className="nb-btn mt-4 bg-[#FFE600] px-4 py-2 font-mono-code text-xs font-extrabold text-[#111111]"
                >
                  DÁN ĐOẠN VĂN MỚI
                </button>
              </div>
            ) : (
              <div
                ref={readerContainerRef}
                onMouseUp={handleSelectionCheck}
                onKeyUp={handleSelectionCheck}
                onTouchEnd={() => setTimeout(handleSelectionCheck, 90)}
                className="font-serif-passage mx-auto max-w-[66ch] space-y-6 text-[17.5px] leading-[1.9] sm:text-[19px]"
              >
                {paragraphs.map((para, idx) => (
                  <p key={idx}>{renderHighlightedParagraph(para)}</p>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Desktop Floating Stamp + Mobile Thumb-Docked Capture Bar (avoids iOS/Android native Copy menu collision) */}
      {popover && mode === 'read' && (
        <>
          {/* Desktop cursor popover */}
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
            className="z-50 hidden items-center border-[3px] border-[#111111] bg-[#FFE600] text-[#111111] shadow-[5px_5px_0px_0px_#111111] sm:flex"
          >
            <button
              type="button"
              onClick={triggerCreateCard}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 font-mono-code text-xs font-extrabold uppercase hover:bg-[#7BF1A8]"
            >
              <PlusCircle className="h-4 w-4 stroke-[2.5]" />
              <span>TẠO THẺ TỪ CỤM NÀY</span>
            </button>
            <button
              type="button"
              onClick={() => onSpeak(popover.phrase, 'reader-selection')}
              title="Nghe phát âm cụm bôi đen"
              className="border-l-2 border-[#111111] bg-white px-2.5 py-2 text-[#111111] hover:bg-[#7CC4FF]"
            >
              <Volume2 className="h-4 w-4 stroke-[2.5]" />
            </button>
          </div>

          {/* Mobile PWA docked thumb capture bar right above bottom nav */}
          <div
            style={{
              bottom: 'calc(4.35rem + env(safe-area-inset-bottom))',
            }}
            className="fixed inset-x-3 z-40 flex items-center justify-between gap-2 border-[3px] border-[#111111] bg-[#FFE600] p-2.5 text-[#111111] shadow-[5px_5px_0px_0px_#111111] sm:hidden"
          >
            <div className="min-w-0 flex-1">
              <div className="font-mono-code text-[9px] font-extrabold uppercase">
                ĐÃ BÔI ĐEN CỤM TỪ:
              </div>
              <div className="font-display truncate text-sm font-bold">
                “{popover.phrase}”
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => onSpeak(popover.phrase, 'reader-selection-mobile')}
                className="flex h-10 w-10 items-center justify-center border-2 border-[#111111] bg-white text-[#111111]"
              >
                <Volume2 className="h-4 w-4 stroke-[2.5]" />
              </button>
              <button
                type="button"
                onClick={triggerCreateCard}
                className="inline-flex h-10 items-center gap-1 border-2 border-[#111111] bg-[#7BF1A8] px-3 font-mono-code text-xs font-extrabold text-[#111111] uppercase"
              >
                <PlusCircle className="h-4 w-4 stroke-[2.5]" />
                TẠO THẺ
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
