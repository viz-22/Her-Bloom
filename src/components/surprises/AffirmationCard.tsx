import React from 'react';
import { Heart } from 'lucide-react';
import type { AffirmationItem } from '../../data/wellnessContent';

interface AffirmationCardProps {
  affirmation: AffirmationItem;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
}

export const AffirmationCard: React.FC<AffirmationCardProps> = ({
  affirmation,
  isFavorite,
  onToggleFavorite,
}) => {
  return (
    <div className="rounded-3xl bg-white border border-[#493747]/10 p-5 flex flex-col justify-between gap-4">
      <div className="space-y-2">
        <span className="text-xs font-medium text-[#6E5B6B]">{affirmation.category}</span>
        <p className="font-display text-lg font-medium text-[#493747] leading-snug">
          “{affirmation.text}”
        </p>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => onToggleFavorite(affirmation.id)}
          aria-pressed={isFavorite}
          className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors ${
            isFavorite
              ? 'bg-[#F4DCE7] border-[#7A4B6A] text-[#493747]'
              : 'bg-[#FFF9F1] border-[#493747]/12 text-[#6E5B6B] hover:bg-[#F9EAF0]'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-[#7A4B6A] text-[#7A4B6A]' : ''}`} />
          <span>{isFavorite ? 'Saved' : 'Save favorite'}</span>
        </button>
      </div>
    </div>
  );
};
