import { useState } from 'react';
import { CardFormModal } from './components/CardFormModal';
import { Header } from './components/Header';
import { ImportModal } from './components/ImportModal';
import { LibraryView } from './components/LibraryView';
import { ParaphraseMatchView } from './components/ParaphraseMatchView';
import { PassageReaderView } from './components/PassageReaderView';
import { ReviewClozeView } from './components/ReviewClozeView';
import { useSfx } from './hooks/useSfx';
import { useSpeech } from './hooks/useSpeech';
import { useTheme } from './hooks/useTheme';
import { useVocabVault } from './hooks/useVocabVault';
import type { ActiveView, VocabCard, VocabCardDraft } from './types/vocab';

export function App() {
  const [activeView, setActiveView] = useState<ActiveView>('library');
  const [isCardModalOpen, setIsCardModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<VocabCard | null>(null);
  const [prefillDraft, setPrefillDraft] = useState<Partial<VocabCardDraft> | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const { theme, toggleTheme } = useTheme();
  const { sfxEnabled, toggleSfx, playSfx } = useSfx();
  const { accent, setAccent, speak, speakingKey } = useSpeech();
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

  return (
    <div className="min-h-screen pb-24 md:pb-14">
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
      />

      <main className="mx-auto max-w-6xl px-3 pt-5 sm:px-6 sm:pt-7">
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

      {toast && (
        <div className="fixed right-3 bottom-20 z-50 border-[3px] border-[#111111] bg-[#FFE600] px-4 py-2.5 font-mono-code text-xs font-extrabold text-[#111111] shadow-[4px_4px_0px_0px_#111111] md:right-6 md:bottom-6">
          ■ {toast}
        </div>
      )}
    </div>
  );
}

export default App;
