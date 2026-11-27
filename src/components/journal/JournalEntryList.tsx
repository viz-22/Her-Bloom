import React from 'react';
import { BookOpen, Search, Download } from 'lucide-react';
import type { JournalEntry } from '../../types/wellness';
import { JournalEntryCard } from './JournalEntryCard';

interface JournalEntryListProps {
  entries: JournalEntry[];
  searchQuery: string;
  filterDate: string;
  onSearchChange: (q: string) => void;
  onFilterDateChange: (d: string) => void;
  onOpenEntry: (entry: JournalEntry) => void;
  onRequestDelete: (entry: JournalEntry) => void;
  onNewEntry: () => void;
  onExportJournal: () => void;
}

export const JournalEntryList: React.FC<JournalEntryListProps> = ({
  entries,
  searchQuery,
  filterDate,
  onSearchChange,
  onFilterDateChange,
  onOpenEntry,
  onRequestDelete,
  onNewEntry,
  onExportJournal,
}) => {
  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#806D7C] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search your journal entries..."
            aria-label="Search journal entries"
            className="w-full min-h-[44px] rounded-xl border border-[#493747]/15 bg-white pl-10 pr-4 text-sm text-[#493747]"
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="date"
            value={filterDate}
            onChange={(e) => onFilterDateChange(e.target.value)}
            aria-label="Filter journal entries by date"
            className="min-h-[44px] rounded-xl border border-[#493747]/15 bg-white px-3 text-sm text-[#493747] tabular-nums"
          />
          {filterDate && (
            <button
              type="button"
              onClick={() => onFilterDateChange('')}
              className="min-h-[44px] px-3 rounded-xl border border-[#493747]/15 bg-white text-xs font-medium text-[#6E5B6B] hover:text-[#493747]"
            >
              Clear
            </button>
          )}
          {entries.length > 0 && (
            <button
              type="button"
              onClick={onExportJournal}
              className="min-h-[44px] px-3.5 rounded-xl border border-[#493747]/15 bg-white text-xs font-medium text-[#493747] hover:bg-[#F9EAF0] flex items-center gap-1.5 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export</span>
            </button>
          )}
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="rounded-3xl bg-[#EDE8FA]/55 border border-[#493747]/10 p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-white mx-auto flex items-center justify-center text-[#7A4B6A]">
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="font-display text-xl font-medium text-[#493747]">
            {searchQuery || filterDate
              ? 'No matching journal entries'
              : 'Your private notebook is ready'}
          </h3>
          <p className="text-sm text-[#6E5B6B] max-w-md mx-auto">
            {searchQuery || filterDate
              ? 'Try clearing your search or date filter to browse all entries.'
              : 'Write freely whenever you feel like it. No prompts are required, and your words stay private.'}
          </p>
          {!searchQuery && !filterDate && (
            <button
              type="button"
              onClick={onNewEntry}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#7A4B6A] text-white text-sm font-medium hover:bg-[#643B56] transition-colors"
            >
              Write your first entry
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {entries.map((entry) => (
            <JournalEntryCard
              key={entry.id}
              entry={entry}
              onOpen={onOpenEntry}
              onRequestDelete={onRequestDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};
