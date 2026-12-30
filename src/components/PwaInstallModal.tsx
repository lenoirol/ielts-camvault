import { PlusSquare, Share, Smartphone, X } from 'lucide-react';
import type { SfxType } from '../hooks/useSfx';

interface PwaInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  isIos: boolean;
  canNativeInstall: boolean;
  onTriggerNativeInstall: () => Promise<boolean>;
  onPlaySfx: (type: SfxType) => void;
}

export function PwaInstallModal({
  isOpen,
  onClose,
  isIos,
  canNativeInstall,
  onTriggerNativeInstall,
  onPlaySfx,
}: PwaInstallModalProps) {
  if (!isOpen) return null;

  const handleInstallClick = async () => {
    onPlaySfx('click');
    const accepted = await onTriggerNativeInstall();
    if (accepted) {
      onPlaySfx('fanfare');
      onClose();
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
              Cài CamVault ra màn hình chính
            </h3>
            <p className="text-xs text-[var(--fg-muted)]">
              Mở toàn màn hình như ứng dụng gốc và học Offline mọi lúc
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

        {canNativeInstall ? (
          <button
            type="button"
            onClick={handleInstallClick}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] py-3 text-[13px] font-medium text-[var(--accent-fg)]"
          >
            <Smartphone className="h-4 w-4" />
            Cài đặt ứng dụng ngay
          </button>
        ) : isIos ? (
          <div className="space-y-2.5 text-[13.5px]">
            <div className="ed-inset flex items-center gap-3 p-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-xs font-semibold">
                1
              </span>
              <span className="flex flex-wrap items-center gap-1.5 text-[var(--fg)]">
                Bấm nút <Share className="inline h-4 w-4" /> <strong>Chia sẻ</strong> trên thanh Safari
              </span>
            </div>

            <div className="ed-inset flex items-center gap-3 p-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-xs font-semibold">
                2
              </span>
              <span className="flex flex-wrap items-center gap-1.5 text-[var(--fg)]">
                Chọn <PlusSquare className="inline h-4 w-4" /> <strong>Thêm vào MH chính</strong>
              </span>
            </div>

            <div className="ed-inset flex items-center gap-3 p-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-xs font-semibold">
                3
              </span>
              <span className="text-[var(--fg)]">
                Bấm <strong>Thêm (Add)</strong> ở góc phải trên cùng
              </span>
            </div>
          </div>
        ) : (
          <div className="ed-inset p-3.5 text-[13.5px] text-[var(--fg-secondary)]">
            Mở menu trình duyệt trên điện thoại và chọn <strong>“Cài đặt ứng dụng”</strong> hoặc{' '}
            <strong>“Thêm vào Màn hình chính”</strong>.
          </div>
        )}
      </div>
    </div>
  );
}
