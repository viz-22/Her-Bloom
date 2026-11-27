import React from 'react';
import { CalendarHeart, Info } from 'lucide-react';
import type { CycleSummaryStats } from '../../types/wellness';
import { formatHumanDate } from '../../utils/cycleMath';

interface CycleSummaryProps {
  stats: CycleSummaryStats;
  onRecordPeriod: () => void;
  onOpenCalendar?: () => void;
  showRecordButton?: boolean;
}

export const CycleSummary: React.FC<CycleSummaryProps> = ({
  stats,
  onRecordPeriod,
  onOpenCalendar,
  showRecordButton = true,
}) => {
  if (stats.totalPeriods === 0) {
    return (
      <section className="rounded-3xl bg-[#F9EAF0]/75 border border-[#493747]/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-xl">
          <div className="flex items-center gap-2 text-sm font-medium text-[#7A4B6A]">
            <CalendarHeart className="w-4 h-4" />
            <span>Cycle Overview</span>
          </div>
          <h2 className="font-display text-xl font-medium text-[#493747]">
            Start by recording your period to personalize your cycle calendar.
          </h2>
          <p className="text-sm text-[#6E5B6B]">
            HerBloom never invents example dates or assumes a 28-day cycle. Your calendar
            personalizes gradually from your own recorded dates.
          </p>
        </div>

        <button
          type="button"
          onClick={onRecordPeriod}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#7A4B6A] text-white text-sm font-medium hover:bg-[#643B56] transition-colors whitespace-nowrap shrink-0"
        >
          Record period
        </button>
      </section>
    );
  }

  return (
    <section className="rounded-3xl bg-white border border-[#493747]/10 p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-xs font-medium text-[#6E5B6B]">
            Cycle Overview ·{' '}
            {stats.confidence === 'personalized'
              ? 'Personalized estimate'
              : stats.confidence === 'early'
              ? 'Early estimate'
              : 'History building'}
          </div>
          <h2 className="font-display text-2xl font-medium text-[#493747] mt-1 tabular-nums">
            {stats.currentCycleDay !== null
              ? `Cycle Day ${stats.currentCycleDay}`
              : 'Cycle Recorded'}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {onOpenCalendar && (
            <button
              type="button"
              onClick={onOpenCalendar}
              className="min-h-[40px] px-4 py-2 rounded-xl border border-[#493747]/15 bg-[#FFF9F1] text-xs font-medium text-[#493747] hover:bg-[#F9EAF0] transition-colors whitespace-nowrap"
            >
              Open calendar
            </button>
          )}
          {showRecordButton && (
            <button
              type="button"
              onClick={onRecordPeriod}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#7A4B6A] text-white text-xs font-medium hover:bg-[#643B56] transition-colors whitespace-nowrap"
            >
              Record period
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-[#F9EAF0]/60 p-4">
          <div className="text-xs text-[#6E5B6B]">Latest recorded period</div>
          <div className="mt-1 text-sm font-semibold text-[#493747] tabular-nums">
            {stats.latestPeriod ? formatHumanDate(stats.latestPeriod.startDate) : '—'}
          </div>
          <div className="mt-0.5 text-xs text-[#6E5B6B] tabular-nums">
            {stats.latestPeriod?.endDate === null
              ? 'Marked as ongoing'
              : stats.lastPeriodDuration
              ? `${stats.lastPeriodDuration} days`
              : ''}
          </div>
        </div>

        <div className="rounded-2xl bg-[#EDE8FA]/70 p-4">
          <div className="text-xs text-[#6E5B6B]">Estimated next period</div>
          <div className="mt-1 text-sm font-semibold text-[#493747] tabular-nums">
            {stats.estimatedNextPeriodStart
              ? formatHumanDate(stats.estimatedNextPeriodStart)
              : 'Needs 2+ cycles'}
          </div>
          <div className="mt-0.5 text-xs text-[#6E5B6B]">
            {stats.estimatedNextPeriodStart ? 'Estimate only' : 'Not yet personalized'}
          </div>
        </div>

        <div className="rounded-2xl bg-[#E8F2EB]/75 p-4">
          <div className="text-xs text-[#6E5B6B]">Average cycle length</div>
          <div className="mt-1 text-sm font-semibold text-[#493747] tabular-nums">
            {stats.averageCycleLength ? `${stats.averageCycleLength} days` : '—'}
          </div>
          <div className="mt-0.5 text-xs text-[#6E5B6B] tabular-nums">
            {stats.previousCycleLengths.length > 0
              ? `Last: ${stats.previousCycleLengths[stats.previousCycleLengths.length - 1]} days`
              : 'From your dates'}
          </div>
        </div>

        <div className="rounded-2xl bg-[#F9EEDC]/75 p-4">
          <div className="text-xs text-[#6E5B6B]">Recorded periods</div>
          <div className="mt-1 text-sm font-semibold text-[#493747] tabular-nums">
            {stats.totalPeriods} {stats.totalPeriods === 1 ? 'cycle' : 'cycles'}
          </div>
          <div className="mt-0.5 text-xs text-[#6E5B6B] tabular-nums">
            {stats.averagePeriodDuration
              ? `Avg flow ${stats.averagePeriodDuration} days`
              : 'Log end dates to see avg'}
          </div>
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl bg-[#FFF9F1] border border-[#493747]/10 px-4 py-3 text-xs text-[#6E5B6B] leading-relaxed">
        <Info className="w-4 h-4 shrink-0 text-[#7A4B6A] mt-0.5" />
        <span>
          {stats.statusMessage} Estimates are informational only and cannot be used for
          contraception, fertility guarantees, or medical diagnosis.
        </span>
      </div>
    </section>
  );
};
