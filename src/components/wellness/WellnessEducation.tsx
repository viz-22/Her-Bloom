import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Info } from 'lucide-react';
import { EDUCATION_ARTICLES } from '../../data/wellnessContent';
import { SelfCareChecklist } from './SelfCareChecklist';
import type { SelfCareActivity } from '../../types/wellness';

interface WellnessEducationProps {
  activities: SelfCareActivity[];
  onToggleActivity: (id: string, todayIso: string) => void;
  onAddActivity: (label: string) => void;
  onRemoveActivity: (id: string) => void;
}

export const WellnessEducation: React.FC<WellnessEducationProps> = ({
  activities,
  onToggleActivity,
  onAddActivity,
  onRemoveActivity,
}) => {
  const [openId, setOpenId] = useState<string>(EDUCATION_ARTICLES[0].id);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#493747]">
          Wellness & Health Education
        </h1>
        <p className="mt-1 text-sm text-[#6E5B6B]">
          Gentle self-care ideas alongside clear, evidence-informed menstrual health reading.
        </p>
      </div>

      <SelfCareChecklist
        activities={activities}
        onToggleActivity={onToggleActivity}
        onAddActivity={onAddActivity}
        onRemoveActivity={onRemoveActivity}
      />

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-medium text-[#493747]">
            Women’s Menstrual Health Library
          </h2>
          <p className="text-sm text-[#6E5B6B]">
            Plain-language guidance designed to inform, never to diagnose or dismiss your
            experience.
          </p>
        </div>

        <div className="rounded-2xl bg-[#EDE8FA]/75 border border-[#493747]/12 p-4 flex items-start gap-3 text-xs leading-relaxed text-[#493747]">
          <Info className="w-4 h-4 shrink-0 text-[#7A4B6A] mt-0.5" />
          <div>
            <strong>Educational notice:</strong> HerBloom provides general wellness tracking and
            educational reading, not medical diagnosis, treatment, or contraception advice. Please
            consult a qualified healthcare professional if symptoms are severe, persistent, or
            concerning.
          </div>
        </div>

        <div className="space-y-3">
          {EDUCATION_ARTICLES.map((article) => {
            const isOpen = openId === article.id;
            return (
              <article
                key={article.id}
                className="rounded-3xl bg-white border border-[#493747]/10 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? '' : article.id)}
                  aria-expanded={isOpen}
                  className="w-full p-5 sm:p-6 flex items-center justify-between gap-4 text-left hover:bg-[#FFF9F1]/70 transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="text-xs text-[#6E5B6B]">{article.readTime}</div>
                    <h3 className="font-display text-xl font-medium text-[#493747]">
                      {article.title}
                    </h3>
                    <p className="text-sm text-[#6E5B6B]">{article.summary}</p>
                  </div>
                  <span className="w-9 h-9 rounded-xl bg-[#F9EAF0] text-[#7A4B6A] flex items-center justify-center shrink-0">
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </span>
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-[#493747]/10 space-y-4">
                    {article.sections.map((sec) => (
                      <div key={sec.heading} className="space-y-1">
                        <h4 className="text-sm font-semibold text-[#493747]">{sec.heading}</h4>
                        <p className="text-sm leading-relaxed text-[#6E5B6B]">{sec.body}</p>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
