import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { MOOD_OPTIONS } from '../../data/wellnessContent';
import type { DailyMoodRecord, SleepQuality } from '../../types/wellness';
import { formatHumanDate } from '../../utils/cycleMath';

interface MoodSelectorProps {
  date: string;
  existingRecord?: DailyMoodRecord;
  onSave: (record: {
    date: string;
    moods: string[];
    energyLevel?: number;
    sleepQuality?: SleepQuality;
    note: string;
  }) => void;
  onDelete?: (date: string) => void;
}

const SLEEP_OPTIONS: { id: SleepQuality; label: string }[] = [
  { id: 'restful', label: 'Restful' },
  { id: 'okay', label: 'Okay' },
  { id: 'light', label: 'Light' },
  { id: 'restless', label: 'Restless' },
];

export const MoodSelector: React.FC<MoodSelectorProps> = ({
  date,
  existingRecord,
  onSave,
  onDelete,
}) => {
  const [moods, setMoods] = useState<string[]>(existingRecord?.moods ?? []);
  const [energyLevel, setEnergyLevel] = useState<number | undefined>(
    existingRecord?.energyLevel
  );
  const [sleepQuality, setSleepQuality] = useState<SleepQuality | undefined>(
    existingRecord?.sleepQuality
  );
  const [note, setNote] = useState(existingRecord?.note ?? '');

  useEffect(() => {
    setMoods(existingRecord?.moods ?? []);
    setEnergyLevel(existingRecord?.energyLevel);
    setSleepQuality(existingRecord?.sleepQuality);
    setNote(existingRecord?.note ?? '');
  }, [date, existingRecord]);

  const toggleMood = (mood: string) => {
    setMoods((prev) =>
      prev.includes(mood) ? prev.filter((m) => m !== mood) : [...prev, mood]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      date,
      moods,
      energyLevel,
      sleepQuality,
      note: note.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="font-display text-lg font-medium text-[#493747]">
            Feelings & Rest · {formatHumanDate(date)}
          </h4>
          <p className="text-xs text-[#6E5B6B]">
            Your feelings are simply yours—select as many as fit, or skip anytime.
          </p>
        </div>
        {existingRecord && onDelete && (
          <button
            type="button"
            onClick={() => onDelete(date)}
            className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium text-[#843043] hover:bg-[#FCEBEF] flex items-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear mood</span>
          </button>
        )}
      </div>

      <div className="space-y-2.5">
        <span className="block text-sm font-medium text-[#493747]">
          Moods (select any that resonate)
        </span>
        <div className="flex flex-wrap gap-2">
          {MOOD_OPTIONS.map((mood) => {
            const selected = moods.includes(mood);
            return (
              <button
                key={mood}
                type="button"
                onClick={() => toggleMood(mood)}
                aria-pressed={selected}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl border text-xs font-medium transition-colors ${
                  selected
                    ? 'bg-[#EDE8FA] border-[#7A4B6A] text-[#493747]'
                    : 'bg-white border-[#493747]/12 text-[#6E5B6B] hover:bg-[#FFF9F1]'
                }`}
              >
                {mood}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <span className="block text-sm font-medium text-[#493747]">
            Energy level (optional)
          </span>
          <div className="flex gap-1.5">
            {[1, 2, 3, 4, 5].map((lvl) => {
              const active = energyLevel === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setEnergyLevel(active ? undefined : lvl)}
                  aria-pressed={active}
                  aria-label={`Energy level ${lvl} of 5`}
                  className={`flex-1 min-h-[40px] rounded-xl border text-xs font-medium tabular-nums transition-colors ${
                    active
                      ? 'bg-[#F9EEDC] border-[#7A4B6A] text-[#493747]'
                      : 'bg-white border-[#493747]/12 text-[#6E5B6B] hover:bg-[#FFF9F1]'
                  }`}
                >
                  {lvl}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-sm font-medium text-[#493747]">
            Sleep quality (optional)
          </span>
          <div className="grid grid-cols-4 gap-1.5">
            {SLEEP_OPTIONS.map((opt) => {
              const active = sleepQuality === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSleepQuality(active ? undefined : opt.id)}
                  aria-pressed={active}
                  className={`min-h-[40px] rounded-xl border text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#E8F2EB] border-[#4B7058] text-[#2F4F3B]'
                      : 'bg-white border-[#493747]/12 text-[#6E5B6B] hover:bg-[#FFF9F1]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div>
        <label htmlFor={`hb-mood-note-${date}`} className="block text-sm font-medium text-[#493747] mb-1.5">
          Short reflection (optional)
        </label>
        <input
          id={`hb-mood-note-${date}`}
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="A gentle note for yourself..."
          className="w-full min-h-[44px] rounded-xl border border-[#493747]/15 bg-white px-3.5 text-sm text-[#493747]"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="min-h-[44px] px-5 py-2 rounded-xl bg-[#7A4B6A] text-white text-sm font-medium hover:bg-[#643B56] transition-colors"
        >
          Save mood check-in
        </button>
      </div>
    </form>
  );
};
