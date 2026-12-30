import { useState } from 'react';
import { CardFormModal } from './components/CardFormModal';
import { Header } from './components/Header';
import { ImportModal } from './components/ImportModal';
import { LibraryView } from './components/LibraryView';
import { ParaphraseMatchView } from './components/ParaphraseMatchView';
import { PassageReaderView } from './components/PassageReaderView';
import { PwaInstallModal } from './components/PwaInstallModal';
import { ReviewClozeView } from './components/ReviewClozeView';
import { usePwaInstall } from './hooks/usePwaInstall';
import { useSfx } from './hooks/useSfx';
import { useSpeech } from './hooks/useSpeech';
import { useTheme } from './hooks/useTheme';
import { useVocabVault } from './hooks/useVocabVault';
import type { ActiveView, VocabCard, VocabCardDraft } from './types/vocab';

function getInitialViewFromUrl(): ActiveView {
  if (typeof window === 'undefined') return 'library';
  const param = new URLSearchParams(window.location.search).get('view');
  if (param === 'reader' || param === 'review' || param === 'match' || param === 'library') {
    return param;
  }
  return 'library';
}

export function App() {
  const [activeView, setActiveView] = useState<ActiveView>(getInitialViewFromUrl);
  const [isCardModalOpen, setIsCardModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isPwaModalOpen, setIsPwaModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<VocabCard | null>(null);
  const [prefillDraft, setPrefillDraft] = useState<Partial<VocabCardDraft> | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const { theme, toggleTheme } = useTheme();
  const { sfxEnabled, toggleSfx, playSfx } = useSfx();
  const { accent, setAccent, speak, speakingKey } = useSpeech();
  const {
    isStandalone,
    isIos,
    isOnline,
    canNativeInstall,
    triggerNativeInstall,
  } = usePwaInstall();

  const {
    cards,
    dueCards,
    practiceLogs,
    stats,
    isLoading,
    addCard,
    updateCard,
    deleteCard,
    reviewCard,
    toggleWritingBank,
    savePracticeSentence,
    exportJson,
    importJsonText,
  } = useVocabVault();

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const handleOpenNewCard = () => {
    setEditingCard(null);
    setPrefillDraft(null);
    setIsCardModalOpen(true);
  };

  const handleOpenEditCard = (card: VocabCard) => {
    setPrefillDraft(null);
    setEditingCard(card);
    setIsCardModalOpen(true);
  };

  const handleCreateFromHighlight = (draft: Partial<VocabCardDraft>) => {
    setEditingCard(null);
    setPrefillDraft(draft);
    setIsCardModalOpen(true);
  };

  const handleSaveCard = async (draft: VocabCardDraft, editId?: string) => {
    if (editId) {
      await updateCard(editId, draft);
      showToast(`ĐÃ CẬP NHẬT "${draft.phrase.toUpperCase()}"`);
    } else {
      await addCard(draft);
      showToast(`ĐÃ ĐÓNG DẤU LƯU "${draft.phrase.toUpperCase()}"`);
    }
  };

  const handleExport = () => {
    exportJson();
    playSfx('stamp');
    showToast(`ĐÃ XUẤT ${cards.length} THẺ RA FILE JSON`);
  };

  const handleOpenPwaInstall = async () => {
    if (canNativeInstall) {
      const accepted = await triggerNativeInstall();
      if (accepted) {
        playSfx('fanfare');
        showToast('ĐÃ CÀI ĐẶT CAMVAULT PWA!');
      }
      return;
    }
    setIsPwaModalOpen(true);
  };

  return (
    <div className="pb-safe-main min-h-dvh">
      <Header
        activeView={activeView}
        onChangeView={setActiveView}
        dueCount={stats.dueToday}
        accent={accent}
        onChangeAccent={setAccent}
        theme={theme}
        onToggleTheme={toggleTheme}
        sfxEnabled={sfxEnabled}
        onToggleSfx={toggleSfx}
        onPlaySfx={playSfx}
        onOpenNewCard={handleOpenNewCard}
        onExportJson={handleExport}
        onOpenImportModal={() => setIsImportModalOpen(true)}
        isStandalone={isStandalone}
        isOnline={isOnline}
        onOpenPwaModal={handleOpenPwaInstall}
      />

      <main className="mx-auto max-w-6xl px-3 pt-4 sm:px-6 sm:pt-7">
        {isLoading ? (
          <div className="nb-surface py-16 text-center font-mono-code text-xs font-extrabold uppercase">
            ĐANG TẢI KHO LƯU TRỮ CAMVAULT...
          </div>
        ) : (
          <>
            {activeView === 'library' && (
              <LibraryView
                cards={cards}
                stats={stats}
                speakingKey={speakingKey}
                onSpeak={speak}
                onPlaySfx={playSfx}
                onEditCard={handleOpenEditCard}
                onDeleteCard={(id) => {
                  deleteCard(id);
                  showToast('ĐÃ XÓA PHIẾU TỪ KHỎI KHO');
                }}
                onToggleWritingBank={toggleWritingBank}
                onOpenNewCard={handleOpenNewCard}
                onStartReview={() => setActiveView('review')}
                onOpenReader={() => setActiveView('reader')}
              />
            )}

            {activeView === 'reader' && (
              <PassageReaderView
                existingCards={cards}
                onCreateFromHighlight={handleCreateFromHighlight}
                onSpeak={speak}
                onPlaySfx={playSfx}
              />
            )}

            {activeView === 'review' && (
              <ReviewClozeView
                allCards={cards}
                dueCards={dueCards}
                practiceLogs={practiceLogs}
                speakingKey={speakingKey}
                onSpeak={speak}
                onPlaySfx={playSfx}
                onGradeCard={reviewCard}
                onSavePractice={savePracticeSentence}
              />
            )}

            {activeView === 'match' && (
              <ParaphraseMatchView
                cards={cards}
                onSpeak={speak}
                onPlaySfx={playSfx}
              />
            )}
          </>
        )}
      </main>

      <CardFormModal
        isOpen={isCardModalOpen}
        onClose={() => setIsCardModalOpen(false)}
        onSave={handleSaveCard}
        editingCard={editingCard}
        prefillDraft={prefillDraft}
        onSpeak={speak}
        onPlaySfx={playSfx}
      />

      <ImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={importJsonText}
        onPlaySfx={playSfx}
      />

      <PwaInstallModal
        isOpen={isPwaModalOpen}
        onClose={() => setIsPwaModalOpen(false)}
        isIos={isIos}
        canNativeInstall={canNativeInstall}
        onTriggerNativeInstall={triggerNativeInstall}
        onPlaySfx={playSfx}
      />

      {toast && (
        <div
          style={{
            bottom: 'calc(4.6rem + env(safe-area-inset-bottom))',
          }}
          className="fixed right-3 z-50 border-[3px] border-[#111111] bg-[#FFE600] px-4 py-2.5 font-mono-code text-xs font-extrabold text-[#111111] shadow-[4px_4px_0px_0px_#111111] md:right-6 md:!bottom-6"
        >
          ■ {toast}
        </div>
      )}
    </div>
  );
}

export default App;
