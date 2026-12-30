import { PlusSquare, Share, Smartphone, WifiOff, X } from 'lucide-react';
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="nb-surface-lg w-full max-w-md overflow-hidden border-x-0 border-b-0 pb-[env(safe-area-inset-bottom)] sm:border-[3px] sm:pb-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-[3px] border-[var(--border-ink)] bg-[#FFE600] px-5 py-3.5 text-[#111111]">
          <div className="flex items-center gap-2">
            <Smartphone className="h-5 w-5 stroke-[2.5]" />
            <div>
              <div className="font-mono-code text-[10px] font-extrabold">
                MOBILE PWA // OFFLINE APP
              </div>
              <h3 className="font-display text-base font-bold uppercase">
                Cài CamVault lên màn hình chính
              </h3>
            </div>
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
          <div className="flex items-center gap-2.5 border-2 border-[#111111] bg-[#7BF1A8] p-3 text-xs font-bold text-[#111111]">
            <WifiOff className="h-5 w-5 shrink-0 stroke-[2.4]" />
            <span>
              Mở full-screen không thanh địa chỉ, tốc độ tức thì và học từ vựng 100% ngay cả khi mất mạng.
            </span>
          </div>

          {canNativeInstall ? (
            <button
              type="button"
              onClick={handleInstallClick}
              className="nb-btn flex w-full items-center justify-center gap-2 bg-[#FFE600] py-3.5 font-display text-sm font-bold text-[#111111] uppercase"
            >
              <Smartphone className="h-4 w-4 stroke-[2.5]" />
              CÀI ĐẶT ỨNG DỤNG NGAY
            </button>
          ) : isIos ? (
            <div className="space-y-2.5">
              <div className="font-mono-code text-xs font-extrabold uppercase">
                HƯỚNG DẪN CÀI TRÊN IPHONE / IPAD (SAFARI):
              </div>
              <div className="flex items-center gap-3 border-2 border-[var(--border-ink)] bg-[var(--bg-subtle)] p-3">
                <span className="border border-[#111111] bg-[#7CC4FF] px-2 py-0.5 font-mono-code text-xs font-extrabold text-[#111111]">
                  01
                </span>
                <div className="flex items-center gap-1.5 text-sm font-semibold">
                  <span>Bấm nút</span>
                  <span className="inline-flex items-center gap-1 border border-[var(--border-ink)] bg-[var(--bg-card)] px-1.5 py-0.5 font-mono-code text-xs font-bold">
                    <Share className="h-3.5 w-3.5" /> Chia sẻ
                  </span>
                  <span>ở thanh Safari</span>
                </div>
              </div>

              <div className="flex items-center gap-3 border-2 border-[var(--border-ink)] bg-[var(--bg-subtle)] p-3">
                <span className="border border-[#111111] bg-[#FFE600] px-2 py-0.5 font-mono-code text-xs font-extrabold text-[#111111]">
                  02
                </span>
                <div className="flex items-center gap-1.5 text-sm font-semibold">
                  <span>Chọn</span>
                  <span className="inline-flex items-center gap-1 border border-[var(--border-ink)] bg-[var(--bg-card)] px-1.5 py-0.5 font-mono-code text-xs font-bold">
                    <PlusSquare className="h-3.5 w-3.5" /> Thêm vào MH chính
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 border-2 border-[var(--border-ink)] bg-[var(--bg-subtle)] p-3">
                <span className="border border-[#111111] bg-[#7BF1A8] px-2 py-0.5 font-mono-code text-xs font-extrabold text-[#111111]">
                  03
                </span>
                <span className="text-sm font-semibold">
                  Bấm <strong>Thêm (Add)</strong> ở góc phải trên cùng là xong!
                </span>
              </div>
            </div>
          ) : (
            <div className="border-2 border-[var(--border-ink)] bg-[var(--bg-subtle)] p-3.5 text-sm font-medium">
              Trên trình duyệt di động (Chrome / Safari), hãy mở menu trình duyệt và chọn{' '}
              <strong>“Cài đặt ứng dụng”</strong> hoặc <strong>“Thêm vào Màn hình chính”</strong>.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
