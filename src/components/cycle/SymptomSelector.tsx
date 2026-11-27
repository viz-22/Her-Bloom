import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { SYMPTOM_OPTIONS } from '../../data/wellnessContent';
import type {
  DailyFlowOption,
  SymptomItem,
  SymptomRecord,
  SymptomSeverity,
} from '../../types/wellness';
import { FlowSelector } from './FlowSelector';
import { formatHumanDate } from '../../utils/cycleMath';

interface SymptomSelectorProps {
  date: string;
  existingRecord?: SymptomRecord;
  onSave: (record: {
    date: string;
    dailyFlow: DailyFlowOption;
    symptoms: SymptomItem[];
    note: string;
  }) => void;
  onDelete?: (date: string) => void;
}

const SEVERITIES: { id: SymptomSeverity; label: string }[] = [
  { id: 'mild', label: 'Mild' },
  { id: 'moderate', label: 'Moderate' },
  { id: 'severe', label: 'Severe' },
];

export const SymptomSelector: React.FC<SymptomSelectorProps> = ({
  date,
  existingRecord,
  onSave,
  onDelete,
}) => {
  const [dailyFlow, setDailyFlow] = useState<DailyFlowOption>(
    existingRecord?.dailyFlow ?? 'none'
  );
  const [symptoms, setSymptoms] = useState<SymptomItem[]>(existingRecord?.symptoms ?? []);
  const [note, setNote] = useState(existingRecord?.note ?? '');

  useEffect(() => {
    setDailyFlow(existingRecord?.dailyFlow ?? 'none');
    setSymptoms(existingRecord?.symptoms ?? []);
    setNote(existingRecord?.note ?? '');
  }, [date, existingRecord]);

  const toggleSymptom = (name: string) => {
    setSymptoms((prev) => {
      const exists = prev.find((s) => s.name === name);
      if (exists) return prev.filter((s) => s.name !== name);
      return [...prev, { name }];
    });
  };

  const setSeverity = (name: string, severity?: SymptomSeverity) => {
    setSymptoms((prev) =>
      prev.map((s) => (s.name === name ? { ...s, severity } : s))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      date,
      dailyFlow,
      symptoms,
      note: note.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="font-display text-lg font-medium text-[#493747]">
            Symptoms & Flow · {formatHumanDate(date)}
          </h4>
          <p className="text-xs text-[#6E5B6B]">
            Optional tracking. Select any symptoms you notice and skip severity if you prefer.
          </p>
        </div>
        {existingRecord && onDelete && (
          <button
            type="button"
            onClick={() => onDelete(date)}
            className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium text-[#843043] hover:bg-[#FCEBEF] flex items-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear day</span>
          </button>
        )}
      </div>

      <FlowSelector value={dailyFlow} onChange={setDailyFlow} />

      <div className="space-y-2.5">
        <span className="block text-sm font-medium text-[#493747]">Symptoms (optional)</span>
        <div className="flex flex-wrap gap-2">
          {SYMPTOM_OPTIONS.map((name) => {
            const selected = symptoms.some((s) => s.name === name);
            return (
              <button
                key={name}
                type="button"
                onClick={() => toggleSymptom(name)}
                aria-pressed={selected}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl border text-xs font-medium transition-colors ${
                  selected
                    ? 'bg-[#E8F2EB] border-[#4B7058] text-[#2F4F3B]'
                    : 'bg-white border-[#493747]/12 text-[#6E5B6B] hover:bg-[#FFF9F1]'
                }`}
              >
                {name}
              </button>
            );
          })}
        </div>
      </div>

      {symptoms.length > 0 && (
        <div className="rounded-2xl bg-[#FFF9F1] border border-[#493747]/10 p-4 space-y-3">
          <span className="block text-xs font-medium text-[#6E5B6B]">
            Severity (optional — leave unselected to skip)
          </span>
          {symptoms.map((sym) => (
            <div
              key={sym.name}
              className="flex flex-wrap items-center justify-between gap-2 py-1 border-b last:border-b-0 border-[#493747]/8"
            >
              <span className="text-sm font-medium text-[#493747]">{sym.name}</span>
              <div className="flex items-center gap-1.5">
                {SEVERITIES.map((sev) => {
                  const active = sym.severity === sev.id;
                  return (
                    <button
                      key={sev.id}
                      type="button"
                      onClick={() =>
                        setSeverity(sym.name, active ? undefined : sev.id)
                      }
                      aria-pressed={active}
                      className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-xs transition-colors ${
                        active
                          ? 'bg-[#7A4B6A] border-[#7A4B6A] text-white'
                          : 'bg-white border-[#493747]/12 text-[#6E5B6B] hover:bg-[#F9EAF0]'
                      }`}
                    >
                      {sev.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <div>
        <label htmlFor={`hb-sym-note-${date}`} className="block text-sm font-medium text-[#493747] mb-1.5">
          Symptom note (optional)
        </label>
        <input
          id={`hb-sym-note-${date}`}
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Add any context you want to remember..."
          className="w-full min-h-[44px] rounded-xl border border-[#493747]/15 bg-white px-3.5 text-sm text-[#493747]"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="min-h-[44px] px-5 py-2 rounded-xl bg-[#7A4B6A] text-white text-sm font-medium hover:bg-[#643B56] transition-colors"
        >
          Save symptoms & flow
        </button>
      </div>
    </form>
  );
};
