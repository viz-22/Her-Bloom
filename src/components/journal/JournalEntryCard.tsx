import React from 'react';
import { Edit3, Trash2 } from 'lucide-react';
import type { JournalEntry } from '../../types/wellness';
import { formatHumanDate } from '../../utils/cycleMath';

interface JournalEntryCardProps {
  entry: JournalEntry;
  onOpen: (entry: JournalEntry) => void;
  onRequestDelete: (entry: JournalEntry) => void;
}

export const JournalEntryCard: React.FC<JournalEntryCardProps> = ({
  entry,
  onOpen,
  onRequestDelete,
}) => {
  const preview =
    entry.content.length > 160 ? `${entry.content.slice(0, 160)}...` : entry.content;

  return (
    <article className="rounded-3xl bg-white border border-[#493747]/10 p-5 space-y-3 hover:border-[#7A4B6A]/35 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs text-[#6E5B6B] tabular-nums">
            {formatHumanDate(entry.date)}
            {entry.mood ? ` · ${entry.mood}` : ''}
          </div>
          <h3 className="font-display text-lg font-medium text-[#493747] mt-0.5 truncate">
            {entry.title || 'Untitled reflection'}
          </h3>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onOpen(entry)}
            aria-label={`Edit journal entry ${entry.title || entry.date}`}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#6E5B6B] hover:bg-[#F9EAF0] hover:text-[#493747] transition-colors"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onRequestDelete(entry)}
            aria-label={`Delete journal entry ${entry.title || entry.date}`}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#843043] hover:bg-[#FCEBEF] transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onOpen(entry)}
        className="block w-full text-left text-sm leading-relaxed text-[#6E5B6B] whitespace-pre-line hover:text-[#493747] transition-colors"
      >
        {preview}
      </button>

      <div className="text-[11px] text-[#806D7C] tabular-nums">
        Created {new Date(entry.createdAt).toLocaleDateString()}
        {entry.updatedAt !== entry.createdAt
          ? ` · Updated ${new Date(entry.updatedAt).toLocaleDateString()}`
          : ''}
      </div>
    </article>
  );
};
