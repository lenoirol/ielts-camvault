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
      setSuccessMsg(`ĐÃ NHẬP THÀNH CÔNG ${count} THẺ TỪ "${file.name}".`);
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="nb-surface-lg w-full max-w-md overflow-hidden border-x-0 border-b-0 pb-[env(safe-area-inset-bottom)] sm:border-[3px] sm:pb-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-[3px] border-[var(--border-ink)] bg-[#7CC4FF] px-5 py-3.5 text-[#111111]">
          <div>
            <div className="font-mono-code text-[11px] font-extrabold">BACKUP // RESTORE</div>
            <h3 className="font-display text-base font-bold uppercase">
              Import JSON vào CamVault
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              onPlaySfx('click');
              onClose();
            }}
            className="flex h-8 w-8 items-center justify-center border-2 border-[#111111] bg-white text-[#111111]"
          >
            <X className="h-4 w-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                onPlaySfx('click');
                setMode('merge');
              }}
              className={`border-2 border-[var(--border-ink)] p-3 text-left ${
                mode === 'merge'
                  ? 'bg-[#FFE600] text-[#111111] shadow-[3px_3px_0px_0px_var(--shadow-ink)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--ink)]'
              }`}
            >
              <div className="font-display text-xs font-bold uppercase">GỘP THÊM (MERGE)</div>
              <div className="mt-1 text-xs opacity-85">Giữ thẻ cũ, cập nhật và thêm thẻ mới</div>
            </button>

            <button
              type="button"
              onClick={() => {
                onPlaySfx('click');
                setMode('replace');
              }}
              className={`border-2 border-[var(--border-ink)] p-3 text-left ${
                mode === 'replace'
                  ? 'bg-[#FF6B4A] text-[#111111] shadow-[3px_3px_0px_0px_var(--shadow-ink)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--ink)]'
              }`}
            >
              <div className="font-display text-xs font-bold uppercase">GHI ĐÈ (REPLACE)</div>
              <div className="mt-1 text-xs opacity-85">Thay toàn bộ kho bằng file backup</div>
            </button>
          </div>

          {error && (
            <div className="border-2 border-[#111111] bg-[#FF6B4A] px-3 py-2 text-xs font-bold text-[#111111]">
              ⚠ {error}
            </div>
          )}

          {successMsg && (
            <div className="border-2 border-[#111111] bg-[#7BF1A8] px-3 py-2 font-mono-code text-xs font-extrabold text-[#111111]">
              ✓ {successMsg}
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
            className="nb-btn flex w-full flex-col items-center justify-center gap-2 bg-[var(--bg-subtle)] py-8"
          >
            <FileUp className="h-7 w-7 stroke-[2.2]" />
            <span className="font-display text-sm font-bold uppercase">
              CHỌN FILE .JSON TỪ MÁY TÍNH
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
