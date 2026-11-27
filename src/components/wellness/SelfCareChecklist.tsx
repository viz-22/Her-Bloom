import React, { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import type { SelfCareActivity } from '../../types/wellness';
import { getTodayIsoDate } from '../../utils/cycleMath';

interface SelfCareChecklistProps {
  activities: SelfCareActivity[];
  onToggleActivity: (id: string, todayIso: string) => void;
  onAddActivity: (label: string) => void;
  onRemoveActivity: (id: string) => void;
}

export const SelfCareChecklist: React.FC<SelfCareChecklistProps> = ({
  activities,
  onToggleActivity,
  onAddActivity,
  onRemoveActivity,
}) => {
  const [newLabel, setNewLabel] = useState('');
  const todayIso = getTodayIsoDate();

  const completedCount = activities.filter((a) => a.completedDate === todayIso).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) return;
    onAddActivity(newLabel.trim());
    setNewLabel('');
  };

  return (
    <section className="rounded-3xl bg-white border border-[#493747]/10 p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-medium text-[#493747]">
            Self-Care Center
          </h2>
          <p className="text-sm text-[#6E5B6B]">
            Every little moment counts. Take what feels helpful and leave the rest.
          </p>
        </div>
        <div className="text-xs font-medium text-[#2F4F3B] bg-[#E8F2EB] px-3.5 py-2 rounded-xl tabular-nums">
          {completedCount} of {activities.length} checked today
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          placeholder="Add a personal self-care moment..."
          aria-label="Add personal self-care activity"
          className="flex-1 min-h-[44px] rounded-xl border border-[#493747]/15 bg-[#FFF9F1] px-4 text-sm text-[#493747]"
        />
        <button
          type="submit"
          className="min-h-[44px] px-5 py-2 rounded-xl bg-[#7A4B6A] text-white text-sm font-medium hover:bg-[#643B56] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Add activity</span>
        </button>
      </form>

      {activities.length === 0 ? (
        <p className="text-sm text-[#6E5B6B] py-4 text-center">
          Your checklist is clear. Add any small, comforting activity above whenever you wish.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {activities.map((item) => {
            const doneToday = item.completedDate === todayIso;
            return (
              <div
                key={item.id}
                className={`rounded-2xl border p-3 flex items-center justify-between gap-2 transition-colors ${
                  doneToday
                    ? 'bg-[#E8F2EB]/75 border-[#4B7058]/30'
                    : 'bg-[#FFF9F1] border-[#493747]/10'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggleActivity(item.id, todayIso)}
                  aria-pressed={doneToday}
                  className="flex items-center gap-3 text-left flex-1 min-h-[40px]"
                >
                  <span
                    className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                      doneToday
                        ? 'bg-[#4B7058] border-[#4B7058] text-white'
                        : 'bg-white border-[#493747]/25'
                    }`}
                  >
                    {doneToday && <Check className="w-3.5 h-3.5" />}
                  </span>
                  <span
                    className={`text-sm font-medium ${
                      doneToday ? 'text-[#2F4F3B]' : 'text-[#493747]'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onRemoveActivity(item.id)}
                  aria-label={`Remove ${item.label}`}
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl text-[#806D7C] hover:bg-white hover:text-[#843043] shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
