import { useEffect, useRef, useState } from 'react';
import { Bookmark, Volume2, X } from 'lucide-react';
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="ed-card max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-b-none pb-[env(safe-area-inset-bottom)] shadow-xl sm:rounded-xl sm:pb-0"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)]/95 px-5 py-4 backdrop-blur-sm">
          <div>
            <h2 className="font-serif-reading text-lg font-semibold text-[var(--fg)]">
              {editingCard
                ? 'Chỉnh sửa thẻ từ vựng'
                : prefillDraft?.phrase
                  ? 'Lưu cụm từ vừa bôi đen'
                  : 'Thêm thẻ từ vựng mới'}
            </h2>
            {prefillDraft?.phrase && !editingCard && (
              <p className="text-xs text-[var(--fg-muted)]">
                Đã điền sẵn cụm từ và câu gốc — bạn chỉ cần bổ sung nghĩa &amp; paraphrase
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              onPlaySfx('click');
              onClose();
            }}
            className="rounded-lg p-1.5 text-[var(--fg-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--fg)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {error && (
            <div className="rounded-lg border border-[var(--coral-border)] bg-[var(--coral-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--coral)]">
              {error}
            </div>
          )}

          {/* Phrase */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-medium text-[var(--fg-secondary)]">
                Từ vựng / Collocation <span className="text-[var(--coral)]">*</span>
              </label>
              {phrase.trim() && (
                <button
                  type="button"
                  onClick={() => onSpeak(phrase, 'modal-phrase')}
                  className="inline-flex items-center gap-1 text-xs text-[var(--fg-secondary)] hover:text-[var(--fg)]"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Nghe thử
                </button>
              )}
            </div>
            <input
              ref={phraseInputRef}
              type="text"
              value={phrase}
              onChange={(e) => setPhrase(e.target.value)}
              placeholder="VD: finely attuned to"
              className="ed-input font-serif-reading w-full px-3.5 py-2 text-base font-medium"
            />
          </div>

          {/* Meaning & Paraphrase */}
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--fg-secondary)]">
                Nghĩa tiếng Việt <span className="text-[var(--coral)]">*</span>
              </label>
              <input
                ref={meaningInputRef}
                type="text"
                value={meaning}
                onChange={(e) => setMeaning(e.target.value)}
                placeholder="VD: nhạy bén cao độ với..."
                className="ed-input w-full px-3.5 py-2 text-base sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--fg-secondary)]">
                Paraphrase / Từ đồng nghĩa
              </label>
              <input
                type="text"
                value={paraphrase}
                onChange={(e) => setParaphrase(e.target.value)}
                placeholder="VD: highly sensitive to"
                className="ed-input w-full px-3.5 py-2 text-base sm:text-sm"
              />
            </div>
          </div>

          {/* Context Sentence */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-medium text-[var(--fg-secondary)]">
                Câu ngữ cảnh gốc (Cambridge) <span className="text-[var(--coral)]">*</span>
              </label>
              {contextSentence.trim() && (
                <button
                  type="button"
                  onClick={() => onSpeak(contextSentence, 'modal-context')}
                  className="inline-flex items-center gap-1 text-xs text-[var(--fg-secondary)] hover:text-[var(--fg)]"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Đọc cả câu
                </button>
              )}
            </div>
            <textarea
              rows={3}
              value={contextSentence}
              onChange={(e) => setContextSentence(e.target.value)}
              placeholder="Câu gốc chứa cụm từ..."
              className="ed-input font-serif-reading w-full px-3.5 py-2 text-[15.5px] leading-relaxed"
            />
          </div>

          {/* Source Metadata */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-[11px] text-[var(--fg-muted)]">Sách</label>
              <input
                list="cam-books-list"
                value={book}
                onChange={(e) => setBook(e.target.value)}
                className="ed-input w-full px-2.5 py-1.5 text-xs"
              />
              <datalist id="cam-books-list">
                {BOOKS.map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="mb-1 block text-[11px] text-[var(--fg-muted)]">Test</label>
              <select
                value={test}
                onChange={(e) => setTest(e.target.value)}
                className="ed-input w-full px-2.5 py-1.5 text-xs"
              >
                {TESTS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] text-[var(--fg-muted)]">Kỹ năng</label>
              <select
                value={skill}
                onChange={(e) => setSkill(e.target.value as SkillType)}
                className="ed-input w-full px-2.5 py-1.5 text-xs"
              >
                {SKILLS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] text-[var(--fg-muted)]">Phần</label>
              <input
                type="text"
                value={part}
                onChange={(e) => setPart(e.target.value)}
                placeholder="P2 / Task 2"
                className="ed-input w-full px-2.5 py-1.5 text-xs"
              />
            </div>
          </div>

          {/* Topics */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--fg-secondary)]">
              Chủ đề
            </label>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {SUGGESTED_TOPICS.map((topic) => {
                const active = topics.includes(topic);
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => toggleTopic(topic)}
                    className={`rounded-md px-2.5 py-1 text-xs transition ${
                      active
                        ? 'bg-[var(--accent)] font-medium text-[var(--accent-fg)]'
                        : 'bg-[var(--surface-subtle)] text-[var(--fg-secondary)] hover:text-[var(--fg)]'
                    }`}
                  >
                    {topic}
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
                    className="rounded-md bg-[var(--accent)] px-2.5 py-1 text-xs font-medium text-[var(--accent-fg)]"
                  >
                    {custom} ×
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
                placeholder="Thêm chủ đề khác..."
                className="ed-input flex-1 px-3 py-1.5 text-base sm:text-xs"
              />
              <button
                type="button"
                onClick={addCustomTopic}
                className="rounded-lg border border-[var(--border-strong)] px-3 py-1.5 text-xs font-medium text-[var(--fg-secondary)] hover:text-[var(--fg)]"
              >
                Thêm
              </button>
            </div>
          </div>

          {/* Writing Bank Toggle */}
          <button
            type="button"
            onClick={() => {
              onPlaySfx(isWritingBank ? 'toggleOff' : 'toggleOn');
              setIsWritingBank((prev) => !prev);
            }}
            className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
              isWritingBank
                ? 'border-[var(--amber-border)] bg-[var(--amber-bg)] text-[var(--amber-ink)]'
                : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg-secondary)]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Bookmark
                className="h-4 w-4 shrink-0"
                fill={isWritingBank ? 'currentColor' : 'none'}
              />
              <div>
                <div className="text-[13px] font-medium text-[var(--fg)]">
                  Lưu vào Writing Bank (Band 7.0+)
                </div>
                <div className="text-xs text-[var(--fg-muted)]">
                  Cụm học thuật dùng tốt cho Writing Task 2
                </div>
              </div>
            </div>
            <span className="text-xs font-semibold">{isWritingBank ? 'Đã chọn' : 'Tắt'}</span>
          </button>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 border-t border-[var(--border)] pt-4">
            <button
              type="button"
              onClick={() => {
                onPlaySfx('click');
                onClose();
              }}
              className="rounded-lg px-4 py-2 text-[13px] font-medium text-[var(--fg-secondary)] hover:bg-[var(--surface-subtle)]"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-[var(--accent)] px-5 py-2 text-[13px] font-medium text-[var(--accent-fg)] disabled:opacity-50"
            >
              {editingCard ? 'Lưu thay đổi' : 'Lưu thẻ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
