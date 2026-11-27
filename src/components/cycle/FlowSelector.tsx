import React from 'react';
import type { DailyFlowOption } from '../../types/wellness';

interface FlowSelectorProps {
  value: DailyFlowOption;
  onChange: (flow: DailyFlowOption) => void;
}

const FLOW_OPTIONS: { id: DailyFlowOption; label: string; hint: string }[] = [
  { id: 'none', label: 'No bleeding', hint: 'Dry or no flow today' },
  { id: 'spotting', label: 'Spotting', hint: 'Very light drops (not counted as a period)' },
  { id: 'light', label: 'Light flow', hint: 'Lighter menstrual bleeding' },
  { id: 'medium', label: 'Medium flow', hint: 'Moderate menstrual bleeding' },
  { id: 'heavy', label: 'Heavy flow', hint: 'Heavier menstrual bleeding' },
];

export const FlowSelector: React.FC<FlowSelectorProps> = ({ value, onChange }) => {
  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm font-medium text-[#493747]">Daily flow</span>
        <span className="text-xs text-[#6E5B6B]">
          Spotting is tracked separately from menstrual periods
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {FLOW_OPTIONS.map((opt) => {
          const active = value === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange(opt.id)}
              aria-pressed={active}
              title={opt.hint}
              className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-medium transition-colors text-center ${
                active
                  ? opt.id === 'spotting'
                    ? 'bg-[#F9EEDC] border-[#493747]/35 text-[#493747]'
                    : 'bg-[#F4DCE7] border-[#7A4B6A] text-[#493747]'
                  : 'bg-white border-[#493747]/12 text-[#6E5B6B] hover:bg-[#FFF9F1]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
