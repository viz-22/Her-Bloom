import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { FlowIntensity, PeriodRecord } from '../../types/wellness';
import { findOverlappingPeriod, getTodayIsoDate } from '../../utils/cycleMath';

interface PeriodEntryFormProps {
  existingRecords: PeriodRecord[];
  editingRecord?: PeriodRecord | null;
  defaultStartDate?: string;
  onSave: (input: {
    id?: string;
    startDate: string;
    endDate: string | null;
    flowIntensity: FlowIntensity;
    spotting: boolean;
    notes: string;
  }) => void;
  onCancel: () => void;
}

const FLOW_INTENSITY_OPTIONS: { id: FlowIntensity; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'medium', label: 'Medium' },
  { id: 'heavy', label: 'Heavy' },
  { id: 'very_heavy', label: 'Very heavy' },
];

export const PeriodEntryForm: React.FC<PeriodEntryFormProps> = ({
  existingRecords,
  editingRecord,
  defaultStartDate,
  onSave,
  onCancel,
}) => {
  const today = getTodayIsoDate();
  const [startDate, setStartDate] = useState(
    editingRecord?.startDate ?? defaultStartDate ?? today
  );
  const [isOngoing, setIsOngoing] = useState(
    editingRecord ? editingRecord.endDate === null : false
  );
  const [endDate, setEndDate] = useState(
    editingRecord?.endDate ?? defaultStartDate ?? today
  );
  const [flowIntensity, setFlowIntensity] = useState<FlowIntensity>(
    editingRecord?.flowIntensity ?? 'medium'
  );
  const [spotting, setSpotting] = useState(editingRecord?.spotting ?? false);
  const [notes, setNotes] = useState(editingRecord?.notes ?? '');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingRecord) {
      setStartDate(editingRecord.startDate);
      setIsOngoing(editingRecord.endDate === null);
      setEndDate(editingRecord.endDate ?? editingRecord.startDate);
      setFlowIntensity(editingRecord.flowIntensity);
      setSpotting(editingRecord.spotting);
      setNotes(editingRecord.notes);
      setError(null);
    }
  }, [editingRecord]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!startDate) {
      setError('Please select a period start date.');
      return;
    }

    const resolvedEnd = isOngoing ? null : endDate || startDate;
    if (resolvedEnd && resolvedEnd < startDate) {
      setError('End date cannot be earlier than the start date.');
      return;
    }

    const overlap = findOverlappingPeriod(
      existingRecords,
      startDate,
      resolvedEnd,
      editingRecord?.id,
      today
    );

    if (overlap) {
      setError(
        `These dates overlap with an existing period record starting ${overlap.startDate}. Edit that record instead so your cycle history stays accurate.`
      );
      return;
    }

    onSave({
      id: editingRecord?.id,
      startDate,
      endDate: resolvedEnd,
      flowIntensity,
      spotting,
      notes: notes.trim(),
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl bg-white border border-[#493747]/12 p-5 sm:p-6 space-y-5 shadow-xs"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-xl font-medium text-[#493747]">
            {editingRecord ? 'Edit period record' : 'Record period'}
          </h3>
          <p className="text-xs text-[#6E5B6B] mt-0.5">
            You only need to log the dates you have—no daily tracking is required.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close period form"
          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#6E5B6B] hover:bg-[#F4DCE7]/60"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="hb-period-start"
            className="block text-sm font-medium text-[#493747] mb-1.5"
          >
            Period start date
          </label>
          <input
            id="hb-period-start"
            type="date"
            required
            value={startDate}
            onChange={(e) => {
              const val = e.target.value;
              setStartDate(val);
              if (!isOngoing && endDate < val) {
                setEndDate(val);
              }
            }}
            className="w-full min-h-[44px] rounded-xl border border-[#493747]/15 bg-[#FFF9F1] px-3.5 text-sm text-[#493747] tabular-nums"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="hb-period-end" className="text-sm font-medium text-[#493747]">
              Period end date
            </label>
            <label className="flex items-center gap-1.5 text-xs text-[#6E5B6B] cursor-pointer">
              <input
                type="checkbox"
                checked={isOngoing}
                onChange={(e) => setIsOngoing(e.target.checked)}
                className="rounded border-[#493747]/30 accent-[#7A4B6A]"
              />
              <span>Still ongoing</span>
            </label>
          </div>
          <input
            id="hb-period-end"
            type="date"
            disabled={isOngoing}
            value={isOngoing ? '' : endDate}
            min={startDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-[#493747]/15 bg-[#FFF9F1] px-3.5 text-sm text-[#493747] disabled:opacity-50 tabular-nums"
          />
        </div>
      </div>

      <div>
        <span className="block text-sm font-medium text-[#493747] mb-2">
          Overall flow intensity
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {FLOW_INTENSITY_OPTIONS.map((opt) => {
            const active = flowIntensity === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFlowIntensity(opt.id)}
                aria-pressed={active}
                className={`min-h-[44px] rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#F4DCE7] border-[#7A4B6A] text-[#493747]'
                    : 'bg-[#FFF9F1] border-[#493747]/12 text-[#6E5B6B] hover:bg-[#F9EAF0]/60'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <label className="flex items-center gap-2.5 text-sm text-[#493747] cursor-pointer">
        <input
          type="checkbox"
          checked={spotting}
          onChange={(e) => setSpotting(e.target.checked)}
          className="rounded border-[#493747]/30 accent-[#7A4B6A]"
        />
        <span>Include spotting around the start or end of this period</span>
      </label>

      <div>
        <label htmlFor="hb-period-notes" className="block text-sm font-medium text-[#493747] mb-1.5">
          Personal notes (optional)
        </label>
        <textarea
          id="hb-period-notes"
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Anything you would like to remember about this cycle..."
          className="w-full rounded-xl border border-[#493747]/15 bg-[#FFF9F1] p-3 text-sm text-[#493747]"
        />
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-[#FCEBEF] px-4 py-2.5 text-xs text-[#843043]">
          {error}
        </p>
      )}

      <div className="flex items-center justify-end gap-3 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-[#493747]/15 bg-white text-sm font-medium text-[#493747] hover:bg-[#F9EAF0]/60"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="min-h-[44px] px-5 py-2 rounded-xl bg-[#7A4B6A] text-white text-sm font-medium hover:bg-[#643B56] transition-colors"
        >
          {editingRecord ? 'Save changes' : 'Save period record'}
        </button>
      </div>
    </form>
  );
};
