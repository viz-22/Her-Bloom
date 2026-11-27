import React, { useMemo, useState } from 'react';
import { Plus, Lock, ArrowLeft, Check, Loader2 } from 'lucide-react';
import { JOURNAL_PROMPTS, MOOD_OPTIONS } from '../../data/wellnessContent';
import type { JournalEntry } from '../../types/wellness';
import { getTodayIsoDate } from '../../utils/cycleMath';
import { JournalEntryList } from './JournalEntryList';
import { ConfirmationDialog } from '../ui/ConfirmationDialog';

interface JournalEditorProps {
  entries: JournalEntry[];
  initialDate?: string;
  onSaveEntry: (input: {
    id?: string;
    date: string;
    title: string;
    content: string;
    mood?: string;
    promptUsed?: string;
  }) => Promise<boolean>;
  onDeleteEntry: (id: string) => Promise<void>;
  onExportJournal: () => void;
}

export const JournalEditor: React.FC<JournalEditorProps> = ({
  entries,
  initialDate,
  onSaveEntry,
  onDeleteEntry,
  onExportJournal,
}) => {
  const [viewMode, setViewMode] = useState<'list' | 'editor'>(initialDate ? 'editor' : 'list');
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [date, setDate] = useState(initialDate ?? getTodayIsoDate());
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState<string>('');
  const [promptUsed, setPromptUsed] = useState<string>('');
  const [dirty, setDirty] = useState(false);

  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [pendingDelete, setPendingDelete] = useState<JournalEntry | null>(null);
  const [discardDialogOpen, setDiscardDialogOpen] = useState(false);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...entries]
      .sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt))
      .filter((e) => {
        if (filterDate && e.date !== filterDate) return false;
        if (!q) return true;
        return (
          e.title.toLowerCase().includes(q) ||
          e.content.toLowerCase().includes(q) ||
          (e.mood && e.mood.toLowerCase().includes(q))
        );
      });
  }, [entries, searchQuery, filterDate]);

  const startNewEntry = (forDate?: string) => {
    setEditingEntry(null);
    setDate(forDate ?? getTodayIsoDate());
    setTitle('');
    setContent('');
    setMood('');
    setPromptUsed('');
    setDirty(false);
    setSaveState('idle');
    setErrorMsg(null);
    setViewMode('editor');
  };

  const openExistingEntry = (entry: JournalEntry) => {
    setEditingEntry(entry);
    setDate(entry.date);
    setTitle(entry.title);
    setContent(entry.content);
    setMood(entry.mood ?? '');
    setPromptUsed(entry.promptUsed ?? '');
    setDirty(false);
    setSaveState('idle');
    setErrorMsg(null);
    setViewMode('editor');
  };

  const handleBackToList = () => {
    if (dirty) {
      setDiscardDialogOpen(true);
    } else {
      setViewMode('list');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!content.trim()) {
      setErrorMsg('Please write a few words before saving your entry.');
      return;
    }

    setSaveState('saving');
    const ok = await onSaveEntry({
      id: editingEntry?.id,
      date,
      title: title.trim(),
      content: content.trim(),
      mood: mood || undefined,
      promptUsed: promptUsed || undefined,
    });

    if (ok) {
      setSaveState('saved');
      setDirty(false);
      setViewMode('list');
    } else {
      setSaveState('error');
      setErrorMsg('We could not save this entry right now. Your text is still here—please try again.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#493747]">
            My Journal
          </h1>
          <p className="mt-1 text-sm text-[#6E5B6B] flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#7A4B6A]" />
            <span>Private notebook · Never shared publicly or used for ads</span>
          </p>
        </div>

        {viewMode === 'list' && (
          <button
            type="button"
            onClick={() => startNewEntry()}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#7A4B6A] text-white text-sm font-medium hover:bg-[#643B56] transition-colors flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>New entry</span>
          </button>
        )}
      </div>

      {viewMode === 'list' ? (
        <JournalEntryList
          entries={filteredEntries}
          searchQuery={searchQuery}
          filterDate={filterDate}
          onSearchChange={setSearchQuery}
          onFilterDateChange={setFilterDate}
          onOpenEntry={openExistingEntry}
          onRequestDelete={(entry) => setPendingDelete(entry)}
          onNewEntry={() => startNewEntry()}
          onExportJournal={onExportJournal}
        />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-white border border-[#493747]/12 p-5 sm:p-8 space-y-6 max-w-3xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#493747]/10">
            <button
              type="button"
              onClick={handleBackToList}
              className="min-h-[40px] px-3 rounded-xl text-sm font-medium text-[#6E5B6B] hover:bg-[#F9EAF0] hover:text-[#493747] flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All entries</span>
            </button>

            <div className="flex items-center gap-2">
              {saveState === 'saving' && (
                <span className="text-xs text-[#6E5B6B] inline-flex items-center gap-1">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Saving...
                </span>
              )}
              {saveState === 'saved' && (
                <span className="text-xs text-[#2F4F3B] inline-flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  Saved
                </span>
              )}
              <input
                type="date"
                value={date}
                aria-label="Entry date"
                onChange={(e) => {
                  setDate(e.target.value);
                  setDirty(true);
                }}
                className="min-h-[40px] rounded-xl border border-[#493747]/15 bg-[#FFF9F1] px-3 text-xs text-[#493747] tabular-nums"
              />
            </div>
          </div>

          {/* Optional gentle prompts */}
          <div className="space-y-2">
            <span className="block text-xs font-medium text-[#6E5B6B]">
              Optional gentle prompts (click to use, or ignore completely)
            </span>
            <div className="flex flex-wrap gap-2">
              {JOURNAL_PROMPTS.map((prompt) => {
                const active = promptUsed === prompt;
                return (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => {
                      setPromptUsed(active ? '' : prompt);
                      if (!title && !active) setTitle(prompt);
                      setDirty(true);
                    }}
                    className={`min-h-[36px] px-3 py-1.5 rounded-xl border text-xs transition-colors ${
                      active
                        ? 'bg-[#EDE8FA] border-[#7A4B6A] text-[#493747]'
                        : 'bg-[#FFF9F1] border-[#493747]/10 text-[#6E5B6B] hover:bg-[#F9EAF0]/60'
                    }`}
                  >
                    {prompt}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="hb-journal-title" className="sr-only">
              Entry title
            </label>
            <input
              id="hb-journal-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setDirty(true);
              }}
              placeholder="Title (optional)..."
              className="w-full font-display text-2xl font-medium text-[#493747] placeholder:text-[#806D7C]/60 border-0 border-b border-[#493747]/10 pb-2 focus:outline-none focus:border-[#7A4B6A] bg-transparent"
            />
          </div>

          <div>
            <label htmlFor="hb-journal-body" className="sr-only">
              Journal entry text
            </label>
            <textarea
              id="hb-journal-body"
              rows={9}
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                setDirty(true);
              }}
              placeholder="Write freely in your private space..."
              className="w-full rounded-2xl bg-[#FFF9F1]/70 border border-[#493747]/10 p-4 text-base leading-relaxed text-[#493747] placeholder:text-[#806D7C]/60 resize-y"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-2.5">
              <label htmlFor="hb-journal-mood" className="text-xs font-medium text-[#6E5B6B]">
                Optional mood:
              </label>
              <select
                id="hb-journal-mood"
                value={mood}
                onChange={(e) => {
                  setMood(e.target.value);
                  setDirty(true);
                }}
                className="min-h-[40px] rounded-xl border border-[#493747]/15 bg-[#FFF9F1] px-3 text-xs text-[#493747]"
              >
                <option value="">None selected</option>
                {MOOD_OPTIONS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-3 justify-end">
              <button
                type="button"
                onClick={handleBackToList}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#493747]/15 bg-white text-sm font-medium text-[#493747] hover:bg-[#F9EAF0]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saveState === 'saving'}
                className="min-h-[44px] px-6 py-2 rounded-xl bg-[#7A4B6A] text-white text-sm font-medium hover:bg-[#643B56] disabled:opacity-60 transition-colors"
              >
                {saveState === 'saving'
                  ? 'Saving...'
                  : editingEntry
                  ? 'Save changes'
                  : 'Save entry'}
              </button>
            </div>
          </div>

          {errorMsg && (
            <p role="alert" className="rounded-xl bg-[#FCEBEF] px-4 py-2.5 text-xs text-[#843043]">
              {errorMsg}
            </p>
          )}
        </form>
      )}

      <ConfirmationDialog
        open={pendingDelete !== null}
        title="Delete this journal entry?"
        description="This entry will be permanently deleted and cannot be undone."
        confirmLabel="Delete entry"
        destructive
        onConfirm={() => {
          if (pendingDelete) {
            void onDeleteEntry(pendingDelete.id);
          }
          setPendingDelete(null);
        }}
        onCancel={() => setPendingDelete(null)}
      />

      <ConfirmationDialog
        open={discardDialogOpen}
        title="Leave without saving?"
        description="You have unsaved writing in this entry. Leaving now will discard those edits."
        confirmLabel="Discard changes"
        cancelLabel="Keep writing"
        destructive
        onConfirm={() => {
          setDiscardDialogOpen(false);
          setDirty(false);
          setViewMode('list');
        }}
        onCancel={() => setDiscardDialogOpen(false)}
      />
    </div>
  );
};
