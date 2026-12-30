import { useRef, useState } from 'react';
import { FileUp, X } from 'lucide-react';
import type { SfxType } from '../hooks/useSfx';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (jsonText: string, mode: 'merge' | 'replace') => Promise<number>;
  onPlaySfx: (type: SfxType) => void;
}

export function ImportModal({ isOpen, onClose, onImport, onPlaySfx }: ImportModalProps) {
  const [mode, setMode] = useState<'merge' | 'replace'>('merge');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setSuccessMsg('');

    try {
      const text = await file.text();
      const count = await onImport(text, mode);
      onPlaySfx('fanfare');
      setSuccessMsg(`Đã khôi phục ${count} thẻ từ "${file.name}".`);
      setTimeout(() => {
        setSuccessMsg('');
        onClose();
      }, 1100);
    } catch (err) {
      onPlaySfx('error');
      setError(err instanceof Error ? err.message : 'Không thể đọc file JSON.');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="ed-card w-full max-w-md rounded-b-none p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-xl sm:rounded-xl sm:pb-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-serif-reading text-lg font-semibold text-[var(--fg)]">
              Khôi phục dữ liệu (Import JSON)
            </h3>
            <p className="text-xs text-[var(--fg-muted)]">
              Nhập file sao lưu `.json` của IELTS CamVault
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onPlaySfx('click');
              onClose();
            }}
            className="rounded-lg p-1.5 text-[var(--fg-muted)] hover:bg-[var(--surface-subtle)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              onPlaySfx('click');
              setMode('merge');
            }}
            className={`rounded-xl border p-3 text-left transition ${
              mode === 'merge'
                ? 'border-[var(--fg)] bg-[var(--surface-subtle)]'
                : 'border-[var(--border)] hover:border-[var(--border-strong)]'
            }`}
          >
            <div className="text-xs font-semibold text-[var(--fg)]">Gộp thêm</div>
            <div className="mt-0.5 text-[11px] text-[var(--fg-muted)]">
              Giữ thẻ cũ và thêm thẻ mới
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              onPlaySfx('click');
              setMode('replace');
            }}
            className={`rounded-xl border p-3 text-left transition ${
              mode === 'replace'
                ? 'border-[var(--coral)] bg-[var(--coral-bg)]'
                : 'border-[var(--border)] hover:border-[var(--border-strong)]'
            }`}
          >
            <div className="text-xs font-semibold text-[var(--fg)]">Ghi đè</div>
            <div className="mt-0.5 text-[11px] text-[var(--fg-muted)]">
              Thay toàn bộ bằng file backup
            </div>
          </button>
        </div>

        {error && (
          <div className="mb-3 rounded-lg border border-[var(--coral-border)] bg-[var(--coral-bg)] px-3 py-2 text-xs text-[var(--coral)]">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mb-3 rounded-lg border border-[var(--sage-border)] bg-[var(--sage-bg)] px-3 py-2 text-xs font-medium text-[var(--sage)]">
            {successMsg}
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleFileChange}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => {
            onPlaySfx('click');
            fileInputRef.current?.click();
          }}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-subtle)] py-7 text-xs font-medium text-[var(--fg-secondary)] transition hover:border-[var(--fg-secondary)] hover:text-[var(--fg)]"
        >
          <FileUp className="h-5 w-5" />
          <span>Chọn file .json từ thiết bị</span>
        </button>
      </div>
    </div>
  );
}
