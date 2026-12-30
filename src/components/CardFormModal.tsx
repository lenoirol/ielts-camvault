import { useEffect, useRef, useState } from 'react';
import { Sparkles, Volume2, X } from 'lucide-react';
import type { SfxType } from '../hooks/useSfx';
import type { SkillType, VocabCard, VocabCardDraft } from '../types/vocab';

const SUGGESTED_TOPICS = [
  'Health',
  'Technology',
  'Environment',
  'Urbanization',
  'Education',
  'Economy',
  'Society',
  'Culture',
  'Government',
  'Science',
  'AI',
];

const BOOKS = ['Cam 21', 'Cam 20', 'Cam 19', 'Cam 18', 'Cam 17', 'Cam 16'];
const TESTS = ['Test 1', 'Test 2', 'Test 3', 'Test 4'];
const SKILLS: SkillType[] = ['Reading', 'Listening', 'Writing', 'Speaking'];

interface CardFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (draft: VocabCardDraft, editId?: string) => Promise<void>;
  editingCard?: VocabCard | null;
  prefillDraft?: Partial<VocabCardDraft> | null;
  onSpeak: (text: string, key?: string) => void;
  onPlaySfx: (type: SfxType) => void;
}

export function CardFormModal({
  isOpen,
  onClose,
  onSave,
  editingCard,
  prefillDraft,
  onSpeak,
  onPlaySfx,
}: CardFormModalProps) {
  const [phrase, setPhrase] = useState('');
  const [meaning, setMeaning] = useState('');
  const [paraphrase, setParaphrase] = useState('');
  const [contextSentence, setContextSentence] = useState('');
  const [book, setBook] = useState('Cam 21');
  const [test, setTest] = useState('Test 1');
  const [skill, setSkill] = useState<SkillType>('Reading');
  const [part, setPart] = useState('P2');
  const [topics, setTopics] = useState<string[]>([]);
  const [topicInput, setTopicInput] = useState('');
  const [isWritingBank, setIsWritingBank] = useState(false);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const meaningInputRef = useRef<HTMLInputElement>(null);
  const phraseInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError('');

    if (editingCard) {
      setPhrase(editingCard.phrase);
      setMeaning(editingCard.meaning);
      setParaphrase(editingCard.paraphrase);
      setContextSentence(editingCard.contextSentence);
      setBook(editingCard.source.book);
      setTest(editingCard.source.test);
      setSkill(editingCard.source.skill);
      setPart(editingCard.source.part);
      setTopics(editingCard.topics);
      setIsWritingBank(editingCard.isWritingBank);
      setTopicInput('');
      setTimeout(() => phraseInputRef.current?.focus(), 60);
      return;
    }

    setPhrase(prefillDraft?.phrase ?? '');
    setMeaning(prefillDraft?.meaning ?? '');
    setParaphrase(prefillDraft?.paraphrase ?? '');
    setContextSentence(prefillDraft?.contextSentence ?? '');
    setBook(prefillDraft?.source?.book ?? 'Cam 21');
    setTest(prefillDraft?.source?.test ?? 'Test 1');
    setSkill(prefillDraft?.source?.skill ?? 'Reading');
    setPart(prefillDraft?.source?.part ?? 'P2');
    setTopics(prefillDraft?.topics ?? []);
    setIsWritingBank(prefillDraft?.isWritingBank ?? false);
    setTopicInput('');

    setTimeout(() => {
      if (prefillDraft?.phrase) {
        meaningInputRef.current?.focus();
      } else {
        phraseInputRef.current?.focus();
      }
    }, 60);
  }, [isOpen, editingCard, prefillDraft]);

  if (!isOpen) return null;

  const toggleTopic = (topic: string) => {
    onPlaySfx('click');
    setTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  const addCustomTopic = () => {
    const clean = topicInput.trim();
    if (!clean) return;
    onPlaySfx('click');
    if (!topics.includes(clean)) {
      setTopics((prev) => [...prev, clean]);
    }
    setTopicInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phrase.trim()) {
      onPlaySfx('error');
      setError('Vui lòng nhập cụm từ vựng / collocation.');
      return;
    }
    if (!meaning.trim()) {
      onPlaySfx('error');
      setError('Vui lòng nhập nghĩa tiếng Việt ngắn gọn.');
      return;
    }
    if (!contextSentence.trim()) {
      onPlaySfx('error');
      setError('Vui lòng nhập câu ngữ cảnh gốc.');
      return;
    }

    const finalTopics = topicInput.trim()
      ? Array.from(new Set([...topics, topicInput.trim()]))
      : topics;

    setIsSaving(true);
    try {
      await onSave(
        {
          phrase: phrase.trim(),
          meaning: meaning.trim(),
          paraphrase: paraphrase.trim(),
          contextSentence: contextSentence.trim(),
          source: {
            book: book.trim() || 'Cam 21',
            test: test.trim() || 'Test 1',
            skill,
            part: part.trim() || 'P1',
          },
          topics: finalTopics,
          isWritingBank,
        },
        editingCard?.id
      );
      onPlaySfx('stamp');
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="nb-surface-lg max-h-[92dvh] w-full max-w-2xl overflow-y-auto border-x-0 border-b-0 pb-[env(safe-area-inset-bottom)] sm:border-[3px] sm:pb-0"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Brutalist Modal Banner */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b-[3px] border-[var(--border-ink)] bg-[#FFE600] px-4 py-3.5 text-[#111111] sm:px-6">
          <div>
            <div className="font-mono-code text-[11px] font-extrabold uppercase">
              {editingCard ? 'EDIT // PHIẾU TỪ VỰNG' : 'NEW // LƯU PHIẾU CAMBRIDGE'}
            </div>
            <h2 className="font-display text-lg font-bold tracking-tight uppercase">
              {editingCard
                ? 'Chỉnh sửa thẻ từ vựng'
                : prefillDraft?.phrase
                  ? 'Tạo thẻ từ cụm vừa bôi đen'
                  : 'Thêm phiếu từ vựng mới'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              onPlaySfx('click');
              onClose();
            }}
            className="flex h-9 w-9 items-center justify-center border-2 border-[#111111] bg-white text-[#111111] shadow-[2px_2px_0px_0px_#111111] active:translate-x-0.5 active:translate-y-0.5"
          >
            <X className="h-5 w-5 stroke-[2.5]" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-4 sm:p-6">
          {error && (
            <div className="border-2 border-[#111111] bg-[#FF6B4A] px-3.5 py-2.5 text-sm font-bold text-[#111111]">
              ⚠ {error}
            </div>
          )}

          {/* Phrase */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="font-mono-code text-xs font-extrabold uppercase">
                01. TỪ VỰNG / COLLOCATION *
              </label>
              {phrase.trim() && (
                <button
                  type="button"
                  onClick={() => onSpeak(phrase, 'modal-phrase')}
                  className="inline-flex items-center gap-1 border-2 border-[var(--border-ink)] bg-[#7CC4FF] px-2 py-0.5 font-mono-code text-xs font-bold text-[#111111]"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  NGHE THỬ
                </button>
              )}
            </div>
            <input
              ref={phraseInputRef}
              type="text"
              value={phrase}
              onChange={(e) => setPhrase(e.target.value)}
              placeholder="VD: finely attuned to"
              className="nb-input w-full px-3.5 py-2.5 font-display text-base font-bold"
            />
          </div>

          {/* Meaning & Paraphrase */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-mono-code text-xs font-extrabold uppercase">
                02. NGHĨA TIẾNG VIỆT *
              </label>
              <input
                ref={meaningInputRef}
                type="text"
                value={meaning}
                onChange={(e) => setMeaning(e.target.value)}
                placeholder="VD: nhạy bén cao độ với..."
                className="nb-input w-full px-3.5 py-2.5 text-base sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono-code text-xs font-extrabold uppercase">
                03. PARAPHRASE / TỪ ĐỒNG NGHĨA
              </label>
              <input
                type="text"
                value={paraphrase}
                onChange={(e) => setParaphrase(e.target.value)}
                placeholder="VD: highly sensitive to"
                className="nb-input w-full px-3.5 py-2.5 text-base sm:text-sm"
              />
            </div>
          </div>

          {/* Context Sentence */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="font-mono-code text-xs font-extrabold uppercase">
                04. CÂU NGỮ CẢNH GỐC (CAMBRIDGE) *
              </label>
              {contextSentence.trim() && (
                <button
                  type="button"
                  onClick={() => onSpeak(contextSentence, 'modal-context')}
                  className="inline-flex items-center gap-1 border-2 border-[var(--border-ink)] bg-[#7CC4FF] px-2 py-0.5 font-mono-code text-xs font-bold text-[#111111]"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  ĐỌC CẢ CÂU
                </button>
              )}
            </div>
            <textarea
              rows={3}
              value={contextSentence}
              onChange={(e) => setContextSentence(e.target.value)}
              placeholder="Câu gốc trích từ bài Reading / Listening / Writing..."
              className="nb-input font-serif-passage w-full px-3.5 py-2.5 text-base leading-relaxed"
            />
          </div>

          {/* Source Metadata */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block font-mono-code text-[11px] font-bold text-[var(--ink-muted)] uppercase">
                SÁCH (BOOK)
              </label>
              <input
                list="cam-books-list"
                value={book}
                onChange={(e) => setBook(e.target.value)}
                placeholder="Cam 21"
                className="nb-input w-full px-2.5 py-2 font-mono-code text-sm font-bold"
              />
              <datalist id="cam-books-list">
                {BOOKS.map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="mb-1 block font-mono-code text-[11px] font-bold text-[var(--ink-muted)] uppercase">
                TEST
              </label>
              <select
                value={test}
                onChange={(e) => setTest(e.target.value)}
                className="nb-input w-full px-2.5 py-2 font-mono-code text-sm font-bold"
              >
                {TESTS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block font-mono-code text-[11px] font-bold text-[var(--ink-muted)] uppercase">
                KỸ NĂNG
              </label>
              <select
                value={skill}
                onChange={(e) => setSkill(e.target.value as SkillType)}
                className="nb-input w-full px-2.5 py-2 font-mono-code text-sm font-bold"
              >
                {SKILLS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block font-mono-code text-[11px] font-bold text-[var(--ink-muted)] uppercase">
                PHẦN (PART)
              </label>
              <input
                type="text"
                value={part}
                onChange={(e) => setPart(e.target.value)}
                placeholder="P2 / Task 2"
                className="nb-input w-full px-2.5 py-2 font-mono-code text-sm font-bold"
              />
            </div>
          </div>

          {/* Topics */}
          <div>
            <label className="mb-1.5 block font-mono-code text-xs font-extrabold uppercase">
              05. CHỦ ĐỀ (TOPICS)
            </label>
            <div className="mb-2.5 flex flex-wrap gap-1.5">
              {SUGGESTED_TOPICS.map((topic) => {
                const active = topics.includes(topic);
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => toggleTopic(topic)}
                    className={`border-2 border-[var(--border-ink)] px-2.5 py-1 font-mono-code text-xs font-bold transition-transform active:translate-y-0.5 ${
                      active
                        ? 'bg-[#FFE600] text-[#111111] shadow-[2px_2px_0px_0px_var(--shadow-ink)]'
                        : 'bg-[var(--bg-subtle)] text-[var(--ink)]'
                    }`}
                  >
                    #{topic}
                  </button>
                );
              })}
              {topics
                .filter((t) => !SUGGESTED_TOPICS.includes(t))
                .map((custom) => (
                  <button
                    key={custom}
                    type="button"
                    onClick={() => toggleTopic(custom)}
                    className="border-2 border-[var(--border-ink)] bg-[#FFE600] px-2.5 py-1 font-mono-code text-xs font-bold text-[#111111]"
                  >
                    #{custom} ×
                  </button>
                ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomTopic();
                  }
                }}
                placeholder="Gõ chủ đề khác rồi nhấn Enter..."
                className="nb-input flex-1 px-3 py-2 text-base sm:text-sm"
              />
              <button
                type="button"
                onClick={addCustomTopic}
                className="nb-btn bg-[var(--bg-subtle)] px-4 py-2 font-mono-code text-xs font-bold"
              >
                + THÊM
              </button>
            </div>
          </div>

          {/* Writing Bank Stamp Toggle */}
          <button
            type="button"
            onClick={() => {
              onPlaySfx(isWritingBank ? 'toggleOff' : 'toggleOn');
              setIsWritingBank((prev) => !prev);
            }}
            className={`flex w-full items-center justify-between border-2 border-[var(--border-ink)] p-3.5 text-left transition-colors ${
              isWritingBank
                ? 'bg-[#FFE600] text-[#111111] shadow-[3px_3px_0px_0px_var(--shadow-ink)]'
                : 'bg-[var(--bg-subtle)] text-[var(--ink)]'
            }`}
          >
            <div className="flex items-center gap-3">
              <Sparkles className="h-5 w-5 shrink-0 stroke-[2.2]" />
              <div>
                <div className="font-display text-sm font-bold uppercase">
                  Đưa vào Writing Bank (Band 7.0+ Task 2)
                </div>
                <div className="text-xs opacity-85">
                  Đánh dấu cụm từ học thuật ăn điểm để lọc riêng khi viết bài luận
                </div>
              </div>
            </div>
            <span className="border-2 border-[#111111] bg-white px-2.5 py-1 font-mono-code text-xs font-extrabold text-[#111111]">
              {isWritingBank ? 'BẬT' : 'TẮT'}
            </span>
          </button>

          {/* Submit Row */}
          <div className="flex items-center justify-end gap-3 border-t-2 border-[var(--border-ink)] pt-4">
            <button
              type="button"
              onClick={() => {
                onPlaySfx('click');
                onClose();
              }}
              className="nb-btn bg-[var(--bg-subtle)] px-4 py-2.5 font-mono-code text-xs font-bold uppercase"
            >
              HỦY BỎ
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="nb-btn bg-[#7BF1A8] px-6 py-2.5 font-display text-sm font-bold tracking-wide text-[#111111] uppercase"
            >
              {editingCard ? 'LƯU CẬP NHẬT' : 'ĐÓNG DẤU & LƯU THẺ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
