import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Download,
  FileText,
  GraduationCap,
  Layers,
  Moon,
  MoreHorizontal,
  Plus,
  Shuffle,
  Smartphone,
  Sun,
  Upload,
  Volume2,
  VolumeX,
  WifiOff,
} from 'lucide-react';
import type { SfxType } from '../hooks/useSfx';
import { NEURAL_VOICE_OPTIONS } from '../hooks/useSpeech';
import type { ThemeMode } from '../hooks/useTheme';
import type { AccentType, ActiveView, NeuralVoiceId, SpeechSpeed } from '../types/vocab';

interface HeaderProps {
  activeView: ActiveView;
  onChangeView: (view: ActiveView) => void;
  dueCount: number;
  accent: AccentType;
  onChangeAccent: (accent: AccentType) => void;
  activeVoice: NeuralVoiceId;
  onSelectVoice: (voiceId: NeuralVoiceId) => void;
  speechSpeed: SpeechSpeed;
  onToggleSpeed: () => void;
  onPreviewVoice: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  sfxEnabled: boolean;
  onToggleSfx: () => void;
  onPlaySfx: (type: SfxType) => void;
  onOpenNewCard: () => void;
  onExportJson: () => void;
  onOpenImportModal: () => void;
  isStandalone: boolean;
  isOnline: boolean;
  onOpenPwaModal: () => void;
}

export function Header({
  activeView,
  onChangeView,
  dueCount,
  accent,
  onChangeAccent,
  activeVoice,
  onSelectVoice,
  speechSpeed,
  onToggleSpeed,
  onPreviewVoice,
  theme,
  onToggleTheme,
  sfxEnabled,
  onToggleSfx,
  onPlaySfx,
  onOpenNewCard,
  onExportJson,
  onOpenImportModal,
  isStandalone,
  isOnline,
  onOpenPwaModal,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const navItems: Array<{
    id: ActiveView;
    label: string;
    shortLabel: string;
    icon: typeof Layers;
    badge?: number;
  }> = [
    { id: 'library', label: 'Thư viện', shortLabel: 'Thư viện', icon: Layers },
    { id: 'reader', label: 'Đọc & Tạo thẻ', shortLabel: 'Đọc bài', icon: FileText },
    {
      id: 'review',
      label: 'Ôn tập',
      shortLabel: 'Ôn tập',
      icon: GraduationCap,
      badge: dueCount > 0 ? dueCount : undefined,
    },
    { id: 'match', label: 'Nối từ', shortLabel: 'Nối từ', icon: Shuffle },
  ];

  return (
    <>
      <header className="pt-safe-header sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 pb-2.5 sm:px-6 sm:pb-3">
          {/* Calm Brand */}
          <button
            type="button"
            onClick={() => {
              onPlaySfx('click');
              onChangeView('library');
            }}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-fg)]">
              <BookOpen className="h-4 w-4" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[15px] font-semibold tracking-tight text-[var(--fg)]">
                CamVault
              </span>
              {!isOnline && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--sage-bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--sage)]">
                  <WifiOff className="h-3 w-3" />
                  Offline
                </span>
              )}
            </div>
          </button>

          {/* Desktop Center Navigation */}
          <nav className="hidden items-center gap-1 rounded-xl bg-[var(--surface-subtle)] p-1 md:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onPlaySfx('click');
                    onChangeView(item.id);
                  }}
                  className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[var(--surface)] text-[var(--fg)] shadow-2xs'
                      : 'text-[var(--fg-secondary)] hover:text-[var(--fg)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={`tabular-nums ml-0.5 rounded-full px-1.5 py-0.2 text-[11px] font-semibold ${
                        isActive
                          ? 'bg-[var(--amber-bg)] text-[var(--amber-ink)]'
                          : 'bg-[var(--surface)] text-[var(--fg-secondary)]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Clean Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* UK / US Neural Accent Pill */}
            <div
              title="Chọn giọng Neural HD Anh-Anh hoặc Anh-Mỹ"
              className="flex items-center rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5 text-xs"
            >
              <button
                type="button"
                onClick={() => {
                  onPlaySfx('toggleOn');
                  onChangeAccent('en-GB');
                }}
                className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                  accent === 'en-GB'
                    ? 'bg-[var(--surface-subtle)] font-semibold text-[var(--fg)]'
                    : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
                }`}
              >
                UK
              </button>
              <button
                type="button"
                onClick={() => {
                  onPlaySfx('toggleOff');
                  onChangeAccent('en-US');
                }}
                className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                  accent === 'en-US'
                    ? 'bg-[var(--surface-subtle)] font-semibold text-[var(--fg)]'
                    : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
                }`}
              >
                US
              </button>
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() => {
                onPlaySfx(theme === 'dark' ? 'toggleOn' : 'toggleOff');
                onToggleTheme();
              }}
              aria-label="Đổi chế độ Sáng / Tối"
              title={theme === 'dark' ? 'Chuyển sang nền giấy sáng' : 'Chuyển sang nền tối dịu mắt'}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-secondary)] transition hover:bg-[var(--surface-subtle)] hover:text-[var(--fg)]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Quiet More Menu (Neural Voice Picker, Speed, Backup, SFX, PWA) */}
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  onPlaySfx('click');
                  setMenuOpen((prev) => !prev);
                }}
                aria-label="Giọng đọc HD & Tùy chọn"
                title="Chọn giọng đọc Neural HD, Tốc độ & Sao lưu"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-secondary)] transition hover:bg-[var(--surface-subtle)] hover:text-[var(--fg)]"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>

              {menuOpen && (
                <div className="ed-card absolute right-0 mt-2 w-68 py-2 shadow-lg">
                  <div className="px-3.5 pb-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-[var(--fg-muted)]">
                        Giọng đọc Neural HD
                      </span>
                      <button
                        type="button"
                        onClick={onPreviewVoice}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--sage)] hover:underline"
                      >
                        <Volume2 className="h-3 w-3" />
                        Nghe thử
                      </button>
                    </div>
                  </div>

                  {NEURAL_VOICE_OPTIONS.map((v) => {
                    const isSelected = activeVoice === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          onPlaySfx('click');
                          onSelectVoice(v.id);
                        }}
                        className="flex w-full items-center justify-between px-3.5 py-1.5 text-left hover:bg-[var(--surface-subtle)]"
                      >
                        <div>
                          <div className="text-[13px] font-medium text-[var(--fg)]">
                            {v.label}
                          </div>
                          <div className="text-[11px] text-[var(--fg-muted)]">{v.desc}</div>
                        </div>
                        {isSelected && <Check className="h-4 w-4 text-[var(--sage)]" />}
                      </button>
                    );
                  })}

                  <div className="my-1.5 border-t border-[var(--border)]" />

                  <button
                    type="button"
                    onClick={() => {
                      onPlaySfx('click');
                      onToggleSpeed();
                    }}
                    className="flex w-full items-center justify-between px-3.5 py-2 text-left text-[13px] text-[var(--fg)] hover:bg-[var(--surface-subtle)]"
                  >
                    <span>Tốc độ phát âm</span>
                    <span className="rounded bg-[var(--surface-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--fg-secondary)]">
                      {speechSpeed === 'normal' ? 'Chuẩn (1.0x)' : 'Chậm rõ (0.85x)'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onToggleSfx();
                    }}
                    className="flex w-full items-center justify-between px-3.5 py-2 text-left text-[13px] text-[var(--fg)] hover:bg-[var(--surface-subtle)]"
                  >
                    <span className="flex items-center gap-2">
                      {sfxEnabled ? (
                        <Volume2 className="h-4 w-4 text-[var(--fg-secondary)]" />
                      ) : (
                        <VolumeX className="h-4 w-4 text-[var(--fg-muted)]" />
                      )}
                      Âm thanh chạm
                    </span>
                    <span className="text-xs text-[var(--fg-muted)]">
                      {sfxEnabled ? 'Bật' : 'Tắt'}
                    </span>
                  </button>

                  {!isStandalone && (
                    <button
                      type="button"
                      onClick={() => {
                        onPlaySfx('click');
                        setMenuOpen(false);
                        onOpenPwaModal();
                      }}
                      className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-[13px] text-[var(--fg)] hover:bg-[var(--surface-subtle)]"
                    >
                      <Smartphone className="h-4 w-4 text-[var(--fg-secondary)]" />
                      Cài ứng dụng ra màn hình
                    </button>
                  )}

                  <div className="my-1.5 border-t border-[var(--border)]" />

                  <button
                    type="button"
                    onClick={() => {
                      onPlaySfx('click');
                      setMenuOpen(false);
                      onExportJson();
                    }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-[13px] text-[var(--fg)] hover:bg-[var(--surface-subtle)]"
                  >
                    <Download className="h-4 w-4 text-[var(--fg-secondary)]" />
                    Sao lưu (Export JSON)
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onPlaySfx('click');
                      setMenuOpen(false);
                      onOpenImportModal();
                    }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-[13px] text-[var(--fg)] hover:bg-[var(--surface-subtle)]"
                  >
                    <Upload className="h-4 w-4 text-[var(--fg-secondary)]" />
                    Khôi phục (Import JSON)
                  </button>
                </div>
              )}
            </div>

            {/* Add Card Button */}
            <button
              type="button"
              onClick={() => {
                onPlaySfx('click');
                onOpenNewCard();
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 text-[13px] font-medium text-[var(--accent-fg)] opacity-95 transition hover:opacity-100"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Thêm thẻ</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav className="pb-safe-dock fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md md:hidden">
        <div className="grid grid-cols-4 px-1 py-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onPlaySfx('click');
                  onChangeView(item.id);
                }}
                className={`flex flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] transition-colors ${
                  isActive
                    ? 'font-semibold text-[var(--fg)]'
                    : 'font-medium text-[var(--fg-muted)]'
                }`}
              >
                <div className="relative">
                  <Icon className="h-4.5 w-4.5" />
                  {item.badge !== undefined && (
                    <span className="tabular-nums absolute -top-1.5 -right-2.5 inline-flex min-w-4 items-center justify-center rounded-full bg-[var(--fg)] px-1 text-[9px] font-semibold text-[var(--bg)]">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
