import {
  Download,
  FileText,
  GraduationCap,
  Layers,
  Moon,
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
import type { ThemeMode } from '../hooks/useTheme';
import type { AccentType, ActiveView } from '../types/vocab';

interface HeaderProps {
  activeView: ActiveView;
  onChangeView: (view: ActiveView) => void;
  dueCount: number;
  accent: AccentType;
  onChangeAccent: (accent: AccentType) => void;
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
  const navItems: Array<{
    id: ActiveView;
    code: string;
    label: string;
    shortLabel: string;
    icon: typeof Layers;
    badge?: number;
  }> = [
    { id: 'library', code: '01', label: 'THƯ VIỆN', shortLabel: 'THƯ VIỆN', icon: Layers },
    { id: 'reader', code: '02', label: 'ĐỌC & BÔI ĐEN', shortLabel: 'READER', icon: FileText },
    {
      id: 'review',
      code: '03',
      label: 'ÔN CLOZE',
      shortLabel: 'ÔN CLOZE',
      icon: GraduationCap,
      badge: dueCount > 0 ? dueCount : undefined,
    },
    { id: 'match', code: '04', label: 'NỐI TỪ', shortLabel: 'NỐI TỪ', icon: Shuffle },
  ];

  return (
    <>
      <header className="pt-safe-header sticky top-0 z-30 border-b-[3px] border-[var(--border-ink)] bg-[var(--bg-card)] pb-2.5 sm:pb-3">
        <div className="mx-auto max-w-6xl px-3 sm:px-6">
          {/* Top Masthead Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Brand Stamp */}
            <button
              type="button"
              onClick={() => {
                onPlaySfx('click');
                onChangeView('library');
              }}
              className="group flex items-center gap-2 text-left"
            >
              <div className="flex h-9 items-center border-2 border-[var(--border-ink)] bg-[#FFE600] px-2 font-mono-code text-xs font-extrabold tracking-tight text-[#111111] shadow-[3px_3px_0px_0px_var(--shadow-ink)] sm:h-10 sm:px-2.5 sm:text-sm">
                CAM//21
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-display text-sm font-bold tracking-tight uppercase sm:text-xl">
                    CAMVAULT
                  </span>
                  {!isOnline && (
                    <span
                      title="Đang hoạt động ở chế độ Offline PWA"
                      className="inline-flex items-center gap-1 border border-[#111111] bg-[#7BF1A8] px-1.5 py-0.5 font-mono-code text-[9px] font-extrabold text-[#111111]"
                    >
                      <WifiOff className="h-2.5 w-2.5" />
                      OFFLINE
                    </span>
                  )}
                </div>
                <div className="hidden font-mono-code text-[11px] font-medium text-[var(--ink-muted)] sm:block">
                  KHO LƯU TRỮ TỪ VỰNG &amp; PARAPHRASE CAMBRIDGE
                </div>
              </div>
            </button>

            {/* Hardware Controls Cluster */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {/* Install PWA Button (hidden once already running as standalone installed app) */}
              {!isStandalone && (
                <button
                  type="button"
                  onClick={() => {
                    onPlaySfx('click');
                    onOpenPwaModal();
                  }}
                  title="Cài đặt ứng dụng PWA lên điện thoại / màn hình chính"
                  className="nb-btn flex h-9 items-center gap-1 bg-[#DFB8FF] px-2 font-mono-code text-[11px] font-extrabold text-[#111111] sm:px-2.5 sm:text-xs"
                >
                  <Smartphone className="h-3.5 w-3.5 stroke-[2.4]" />
                  <span className="hidden xs:inline sm:inline">APP</span>
                </button>
              )}

              {/* Accent Switch UK / US */}
              <div
                title="Chọn giọng đọc Anh-Anh (en-GB) hoặc Anh-Mỹ (en-US)"
                className="flex h-9 items-center border-2 border-[var(--border-ink)] bg-[var(--bg-subtle)] p-0.5 shadow-[2px_2px_0px_0px_var(--shadow-ink)]"
              >
                <button
                  type="button"
                  onClick={() => {
                    onPlaySfx('toggleOn');
                    onChangeAccent('en-GB');
                  }}
                  className={`h-full px-1.5 font-mono-code text-[11px] font-bold transition-colors sm:px-2 sm:text-xs ${
                    accent === 'en-GB'
                      ? 'bg-[#7CC4FF] text-[#111111]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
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
                  className={`h-full px-1.5 font-mono-code text-[11px] font-bold transition-colors sm:px-2 sm:text-xs ${
                    accent === 'en-US'
                      ? 'bg-[#7CC4FF] text-[#111111]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  US
                </button>
              </div>

              {/* SFX Toggle */}
              <button
                type="button"
                onClick={onToggleSfx}
                title={sfxEnabled ? 'Âm thanh hiệu ứng SFX: Đang BẬT' : 'Âm thanh hiệu ứng SFX: Đang TẮT'}
                className={`nb-btn flex h-9 items-center gap-1 px-2 font-mono-code text-xs font-bold sm:px-2.5 ${
                  sfxEnabled
                    ? 'bg-[#7BF1A8] text-[#111111]'
                    : 'bg-[var(--bg-subtle)] text-[var(--ink-muted)]'
                }`}
              >
                {sfxEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">SFX</span>
              </button>

              {/* Export JSON */}
              <button
                type="button"
                onClick={() => {
                  onPlaySfx('click');
                  onExportJson();
                }}
                title="Sao lưu dữ liệu ra file JSON"
                className="nb-btn flex h-9 items-center gap-1 bg-[var(--bg-card)] px-2 font-mono-code text-xs font-bold sm:px-2.5"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">EXPORT</span>
              </button>

              {/* Import JSON */}
              <button
                type="button"
                onClick={() => {
                  onPlaySfx('click');
                  onOpenImportModal();
                }}
                title="Khôi phục dữ liệu từ file JSON"
                className="nb-btn flex h-9 items-center gap-1 bg-[var(--bg-card)] px-2 font-mono-code text-xs font-bold sm:px-2.5"
              >
                <Upload className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">IMPORT</span>
              </button>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={() => {
                  onPlaySfx(theme === 'dark' ? 'toggleOn' : 'toggleOff');
                  onToggleTheme();
                }}
                aria-label="Đổi chế độ Sáng / Tối"
                title={theme === 'dark' ? 'Chuyển sang giao diện Giấy sáng' : 'Chuyển sang giao diện Đêm tối'}
                className="nb-btn flex h-9 w-9 items-center justify-center bg-[var(--bg-card)]"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4 text-[#FFE600]" /> : <Moon className="h-4 w-4" />}
              </button>

              {/* Primary Add Card CTA */}
              <button
                type="button"
                onClick={() => {
                  onPlaySfx('click');
                  onOpenNewCard();
                }}
                className="nb-btn flex h-9 items-center gap-1 bg-[#FFE600] px-2.5 font-display text-xs font-bold tracking-wide text-[#111111] uppercase sm:gap-1.5 sm:px-3.5"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                <span className="hidden sm:inline">THẺ MỚI</span>
              </button>
            </div>
          </div>

          {/* Desktop Exposed Brutalist Navigation Bar */}
          <nav className="mt-3 hidden grid-cols-4 gap-2.5 md:grid">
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
                  className={`flex items-center justify-between px-3.5 py-2.5 text-left transition-all ${
                    isActive
                      ? 'nb-btn-pressed bg-[#FFE600] text-[#111111]'
                      : 'nb-btn bg-[var(--bg-card)] text-[var(--ink)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-mono-code text-xs font-extrabold ${
                        isActive ? 'text-[#111111]' : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      {item.code}/
                    </span>
                    <Icon className="h-4 w-4 stroke-[2.2]" />
                    <span className="font-display text-xs font-bold tracking-wide">
                      {item.label}
                    </span>
                  </div>

                  {item.badge !== undefined && (
                    <span className="border-2 border-[#111111] bg-[#FF6B4A] px-1.5 py-0.5 font-mono-code text-[11px] font-extrabold text-[#111111]">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Mobile Fixed Brutalist Bottom Dock with iOS Home-Indicator Safe Area */}
      <nav className="pb-safe-dock fixed inset-x-0 bottom-0 z-30 border-t-[3px] border-[var(--border-ink)] bg-[var(--bg-card)] md:hidden">
        <div className="grid grid-cols-4">
          {navItems.map((item, idx) => {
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
                className={`relative flex h-15 flex-col items-center justify-center gap-1 px-1 transition-colors ${
                  idx < 3 ? 'border-r-2 border-[var(--border-ink)]' : ''
                } ${
                  isActive
                    ? 'bg-[#FFE600] text-[#111111]'
                    : 'bg-[var(--bg-card)] text-[var(--ink)] active:bg-[var(--bg-subtle)]'
                }`}
              >
                <div className="relative">
                  <Icon className="h-5 w-5 stroke-[2.3]" />
                  {item.badge !== undefined && (
                    <span className="absolute -top-2 -right-3.5 border border-[#111111] bg-[#FF6B4A] px-1 font-mono-code text-[10px] font-extrabold text-[#111111]">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="font-mono-code text-[10px] font-extrabold tracking-tight">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
