import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Droplet,
  BookOpen,
  Edit3,
  Trash2,
  Plus,
  Sparkles,
  Activity,
} from 'lucide-react';
import type {
  DailyFlowOption,
  DailyMoodRecord,
  FlowIntensity,
  JournalEntry,
  PeriodRecord,
  SleepQuality,
  SymptomItem,
  SymptomRecord,
  UserPreferences,
} from '../../types/wellness';
import {
  buildCalendarMonthGrid,
  calculateCycleStats,
  diffDaysIso,
  formatHumanDate,
  getPeriodDurationDays,
  getTodayIsoDate,
  sortPeriodsDescending,
} from '../../utils/cycleMath';
import { CycleSummary } from './CycleSummary';
import { PeriodEntryForm } from './PeriodEntryForm';
import { SymptomSelector } from './SymptomSelector';
import { MoodSelector } from './MoodSelector';
import { ConfirmationDialog } from '../ui/ConfirmationDialog';

interface CycleCalendarProps {
  periodRecords: PeriodRecord[];
  symptomRecords: SymptomRecord[];
  moodRecords: DailyMoodRecord[];
  journalEntries: JournalEntry[];
  preferences: UserPreferences;
  onSavePeriod: (input: {
    id?: string;
    startDate: string;
    endDate: string | null;
    flowIntensity: FlowIntensity;
    spotting: boolean;
    notes: string;
  }) => void;
  onDeletePeriod: (id: string) => void;
  onSaveSymptom: (input: {
    date: string;
    dailyFlow: DailyFlowOption;
    symptoms: SymptomItem[];
    note: string;
  }) => void;
  onDeleteSymptom: (date: string) => void;
  onSaveMood: (input: {
    date: string;
    moods: string[];
    energyLevel?: number;
    sleepQuality?: SleepQuality;
    note: string;
  }) => void;
  onDeleteMood: (date: string) => void;
  onOpenJournalForDate: (date: string) => void;
}

export const CycleCalendar: React.FC<CycleCalendarProps> = ({
  periodRecords,
  symptomRecords,
  moodRecords,
  journalEntries,
  preferences,
  onSavePeriod,
  onDeletePeriod,
  onSaveSymptom,
  onDeleteSymptom,
  onSaveMood,
  onDeleteMood,
  onOpenJournalForDate,
}) => {
  const todayIso = getTodayIsoDate();
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayIso);
  const [showPeriodForm, setShowPeriodForm] = useState(false);
  const [editingPeriod, setEditingPeriod] = useState<PeriodRecord | null>(null);
  const [dayPanelTab, setDayPanelTab] = useState<'symptoms' | 'mood' | 'overview'>('overview');
  const [deletePeriodId, setDeletePeriodId] = useState<string | null>(null);

  const stats = useMemo(
    () => calculateCycleStats(periodRecords, todayIso),
    [periodRecords, todayIso]
  );

  const cells = useMemo(
    () =>
      buildCalendarMonthGrid({
        year: viewYear,
        monthIndex: viewMonth,
        weekStartsOn: preferences.weekStartsOn,
        periodRecords,
        symptomRecords,
        moodRecords,
        journalEntries,
        showEstimates: preferences.showEstimatesOnCalendar,
        todayIso,
      }),
    [
      viewYear,
      viewMonth,
      preferences.weekStartsOn,
      preferences.showEstimatesOnCalendar,
      periodRecords,
      symptomRecords,
      moodRecords,
      journalEntries,
      todayIso,
    ]
  );

  const weekdayLabels =
    preferences.weekStartsOn === 'monday'
      ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleToday = () => {
    const t = new Date();
    setViewYear(t.getFullYear());
    setViewMonth(t.getMonth());
    setSelectedDate(todayIso);
  };

  const selectedCell = cells.find((c) => c.isoDate === selectedDate);
  const selectedPeriod = selectedCell?.periodRecordId
    ? periodRecords.find((p) => p.id === selectedCell.periodRecordId)
    : undefined;
  const selectedSymptom = symptomRecords.find((s) => s.date === selectedDate);
  const selectedMood = moodRecords.find((m) => m.date === selectedDate);
  const selectedJournals = journalEntries.filter((j) => j.date === selectedDate);

  const sortedHistory = useMemo(() => sortPeriodsDescending(periodRecords), [periodRecords]);

  // Precompute cycle length between a record and the chronologically next record
  const cycleLengthsByPeriodId = useMemo(() => {
    const asc = [...periodRecords].sort((a, b) => a.startDate.localeCompare(b.startDate));
    const map = new Map<string, number>();
    for (let i = 0; i < asc.length - 1; i++) {
      const gap = diffDaysIso(asc[i].startDate, asc[i + 1].startDate);
      if (gap > 0) map.set(asc[i].id, gap);
    }
    return map;
  }, [periodRecords]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#493747]">
            My Cycle
          </h1>
          <p className="mt-1 text-sm text-[#6E5B6B]">
            Your private menstrual calendar, optional daily symptoms, and cycle history.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingPeriod(null);
            setShowPeriodForm(true);
          }}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#7A4B6A] text-white text-sm font-medium hover:bg-[#643B56] transition-colors flex items-center gap-2 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Record period</span>
        </button>
      </div>

      <CycleSummary
        stats={stats}
        showRecordButton={periodRecords.length === 0}
        onRecordPeriod={() => {
          setEditingPeriod(null);
          setShowPeriodForm(true);
        }}
      />

      {showPeriodForm && (
        <PeriodEntryForm
          existingRecords={periodRecords}
          editingRecord={editingPeriod}
          defaultStartDate={selectedDate}
          onSave={(input) => {
            onSavePeriod(input);
            setShowPeriodForm(false);
            setEditingPeriod(null);
          }}
          onCancel={() => {
            setShowPeriodForm(false);
            setEditingPeriod(null);
          }}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Monthly Calendar */}
        <section
          aria-label="Interactive menstrual calendar"
          className="lg:col-span-7 rounded-3xl bg-white border border-[#493747]/10 p-4 sm:p-6 space-y-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl sm:text-2xl font-medium text-[#493747]">
              {monthTitle}
            </h2>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Previous month"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-[#493747]/12 bg-[#FFF9F1] text-[#493747] hover:bg-[#F9EAF0] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleToday}
                className="min-h-[40px] px-3 rounded-xl border border-[#493747]/12 bg-[#FFF9F1] text-xs font-medium text-[#493747] hover:bg-[#F9EAF0] transition-colors"
              >
                Today
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Next month"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-[#493747]/12 bg-[#FFF9F1] text-[#493747] hover:bg-[#F9EAF0] transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {weekdayLabels.map((day) => (
              <div
                key={day}
                className="py-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#6E5B6B]"
              >
                {day}
              </div>
            ))}

            {cells.map((cell) => {
              const isSelected = cell.isoDate === selectedDate;
              const statusParts: string[] = [formatHumanDate(cell.isoDate)];
              if (cell.isToday) statusParts.push('Today');
              if (cell.isRecordedPeriod)
                statusParts.push(
                  cell.isOngoingPeriod ? 'Ongoing recorded period' : 'Recorded period'
                );
              if (cell.isEstimatedPeriod) statusParts.push('Estimated future period');
              if (cell.hasSpotting) statusParts.push('Spotting logged');
              if (cell.hasSymptoms) statusParts.push('Symptoms logged');
              if (cell.hasMood) statusParts.push('Mood logged');
              if (cell.hasJournal) statusParts.push('Journal entry');

              return (
                <button
                  key={cell.isoDate}
                  type="button"
                  onClick={() => setSelectedDate(cell.isoDate)}
                  aria-label={statusParts.join(', ')}
                  aria-pressed={isSelected}
                  title={statusParts.join(' · ')}
                  className={`relative min-h-[48px] sm:min-h-[56px] p-1 rounded-2xl border flex flex-col items-center justify-between transition-colors ${
                    isSelected
                      ? 'border-[#7A4B6A] ring-2 ring-[#7A4B6A]/25 bg-[#FFF9F1]'
                      : cell.isRecordedPeriod
                      ? 'border-[#D9A7BC] bg-[#F4DCE7]/75 hover:bg-[#F4DCE7]'
                      : cell.isEstimatedPeriod
                      ? 'border-dashed border-[#9E8AC2] bg-[#EDE8FA]/55 hover:bg-[#EDE8FA]/80'
                      : 'border-transparent hover:bg-[#FFF9F1]'
                  } ${!cell.inCurrentMonth ? 'opacity-45' : ''}`}
                >
                  <div className="w-full flex items-center justify-between px-1">
                    <span
                      className={`text-xs sm:text-sm tabular-nums ${
                        cell.isToday
                          ? 'w-6 h-6 rounded-full bg-[#493747] text-white flex items-center justify-center font-semibold'
                          : cell.isRecordedPeriod
                          ? 'font-semibold text-[#493747]'
                          : 'font-medium text-[#493747]'
                      }`}
                    >
                      {cell.dayNumber}
                    </span>

                    {cell.isRecordedPeriod && (
                      <Droplet
                        className="w-3 h-3 text-[#7A4B6A] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    {!cell.isRecordedPeriod && cell.isEstimatedPeriod && (
                      <span className="text-[9px] font-semibold text-[#5E4E7A]">Est</span>
                    )}
                  </div>

                  {/* Non-color-only micro indicators */}
                  <div className="flex items-center justify-center gap-1 pb-0.5 min-h-[12px]">
                    {cell.hasSpotting && (
                      <span
                        className="text-[9px] font-bold text-[#8A5A2B] bg-[#F9EEDC] px-1 rounded"
                        aria-hidden="true"
                      >
                        S
                      </span>
                    )}
                    {cell.hasSymptoms && (
                      <Activity className="w-2.5 h-2.5 text-[#3B6B4D]" aria-hidden="true" />
                    )}
                    {cell.hasMood && (
                      <Sparkles className="w-2.5 h-2.5 text-[#6E5696]" aria-hidden="true" />
                    )}
                    {cell.hasJournal && (
                      <BookOpen className="w-2.5 h-2.5 text-[#7A4B6A]" aria-hidden="true" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Accessible non-color-only legend */}
          <div className="pt-3 border-t border-[#493747]/10 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#6E5B6B]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-4 rounded bg-[#F4DCE7] border border-[#D9A7BC] inline-flex items-center justify-center">
                <Droplet className="w-2.5 h-2.5 text-[#7A4B6A]" />
              </span>
              Recorded period
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-4 rounded bg-[#EDE8FA] border border-dashed border-[#9E8AC2] inline-flex items-center justify-center text-[8px] font-bold text-[#5E4E7A]">
                E
              </span>
              Estimated period
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="px-1 rounded bg-[#F9EEDC] text-[9px] font-bold text-[#8A5A2B]">S</span>
              Spotting
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-[#3B6B4D]" />
              Symptoms
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#6E5696]" />
              Mood
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#7A4B6A]" />
              Journal
            </span>
          </div>
        </section>

        {/* Selected Date Inspector & Quick Logging */}
        <section
          aria-label="Selected day details"
          className="lg:col-span-5 rounded-3xl bg-white border border-[#493747]/10 p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs text-[#6E5B6B]">
                {selectedDate === todayIso ? 'Today' : 'Selected day'}
              </div>
              <h3 className="font-display text-xl font-medium text-[#493747]">
                {formatHumanDate(selectedDate)}
              </h3>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#FFF9F1] border border-[#493747]/10">
              {(
                [
                  { id: 'overview', label: 'Summary' },
                  { id: 'symptoms', label: 'Symptoms' },
                  { id: 'mood', label: 'Mood' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDayPanelTab(tab.id)}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-medium transition-colors ${
                    dayPanelTab === tab.id
                      ? 'bg-[#F4DCE7] text-[#493747]'
                      : 'text-[#6E5B6B] hover:text-[#493747]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {dayPanelTab === 'overview' && (
            <div className="space-y-4">
              {selectedPeriod ? (
                <div className="rounded-2xl bg-[#F9EAF0]/75 p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#493747]">
                      Recorded Period ({selectedPeriod.flowIntensity.replace('_', ' ')})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPeriod(selectedPeriod);
                        setShowPeriodForm(true);
                      }}
                      className="text-xs font-medium text-[#7A4B6A] hover:underline"
                    >
                      Edit
                    </button>
                  </div>
                  <p className="text-xs text-[#6E5B6B] tabular-nums">
                    Started {formatHumanDate(selectedPeriod.startDate)}
                    {selectedPeriod.endDate
                      ? ` · Ended ${formatHumanDate(selectedPeriod.endDate)}`
                      : ' · Ongoing'}
                  </p>
                  {selectedPeriod.notes && (
                    <p className="text-xs text-[#493747] pt-1">{selectedPeriod.notes}</p>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl bg-[#FFF9F1] border border-[#493747]/10 p-4 flex items-center justify-between gap-3">
                  <span className="text-xs text-[#6E5B6B]">
                    {selectedCell?.isEstimatedPeriod
                      ? 'Estimated future period window (not a confirmed record).'
                      : 'No period recorded on this date.'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPeriod(null);
                      setShowPeriodForm(true);
                    }}
                    className="min-h-[36px] px-3 rounded-xl bg-[#F4DCE7] text-xs font-medium text-[#493747] hover:bg-[#ebd0dd] whitespace-nowrap"
                  >
                    Log period here
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDayPanelTab('symptoms')}
                  className="rounded-2xl bg-[#E8F2EB]/70 hover:bg-[#E8F2EB] p-4 text-left transition-colors"
                >
                  <div className="text-xs font-medium text-[#2F4F3B]">Symptoms & Flow</div>
                  <div className="mt-1 text-sm font-medium text-[#493747]">
                    {selectedSymptom && selectedSymptom.symptoms.length > 0
                      ? `${selectedSymptom.symptoms.length} logged`
                      : selectedSymptom && selectedSymptom.dailyFlow !== 'none'
                      ? `Flow: ${selectedSymptom.dailyFlow}`
                      : 'Add or view'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setDayPanelTab('mood')}
                  className="rounded-2xl bg-[#EDE8FA]/70 hover:bg-[#EDE8FA] p-4 text-left transition-colors"
                >
                  <div className="text-xs font-medium text-[#493747]">Feelings & Rest</div>
                  <div className="mt-1 text-sm font-medium text-[#493747]">
                    {selectedMood && selectedMood.moods.length > 0
                      ? selectedMood.moods.slice(0, 2).join(', ')
                      : 'Check in (optional)'}
                  </div>
                </button>
              </div>

              <div className="rounded-2xl bg-[#F9EEDC]/65 p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-medium text-[#493747]">Journal on this day</div>
                  <div className="text-xs text-[#6E5B6B] mt-0.5">
                    {selectedJournals.length > 0
                      ? `${selectedJournals.length} private ${
                          selectedJournals.length === 1 ? 'entry' : 'entries'
                        }`
                      : 'Write a private note for this date'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenJournalForDate(selectedDate)}
                  className="min-h-[38px] px-3.5 rounded-xl bg-white border border-[#493747]/15 text-xs font-medium text-[#493747] hover:bg-[#FFF9F1] whitespace-nowrap"
                >
                  Open journal
                </button>
              </div>
            </div>
          )}

          {dayPanelTab === 'symptoms' && preferences.enableSymptomTracking && (
            <SymptomSelector
              date={selectedDate}
              existingRecord={selectedSymptom}
              onSave={onSaveSymptom}
              onDelete={onDeleteSymptom}
            />
          )}

          {dayPanelTab === 'symptoms' && !preferences.enableSymptomTracking && (
            <p className="text-sm text-[#6E5B6B]">
              Symptom tracking is currently turned off in Settings. You can re-enable it anytime.
            </p>
          )}

          {dayPanelTab === 'mood' && preferences.enableMoodTracking && (
            <MoodSelector
              date={selectedDate}
              existingRecord={selectedMood}
              onSave={onSaveMood}
              onDelete={onDeleteMood}
            />
          )}

          {dayPanelTab === 'mood' && !preferences.enableMoodTracking && (
            <p className="text-sm text-[#6E5B6B]">
              Mood check-ins are currently turned off in Settings. You can re-enable them anytime.
            </p>
          )}
        </section>
      </div>

      {/* Cycle History Table / Cards */}
      <section className="rounded-3xl bg-white border border-[#493747]/10 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-medium text-[#493747]">Cycle History</h2>
            <p className="text-xs text-[#6E5B6B]">
              Review, correct, or remove previous period records whenever needed.
            </p>
          </div>
        </div>

        {sortedHistory.length === 0 ? (
          <div className="rounded-2xl bg-[#FFF9F1] border border-[#493747]/10 p-6 text-center space-y-2">
            <p className="text-sm font-medium text-[#493747]">No period history recorded yet</p>
            <p className="text-xs text-[#6E5B6B]">
              When you record a period, your start dates, durations, and observed cycle lengths
              will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#493747]/10">
            {sortedHistory.map((record) => {
              const duration = getPeriodDurationDays(record, todayIso);
              const cycleLen = cycleLengthsByPeriodId.get(record.id);
              return (
                <div
                  key={record.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="text-sm font-semibold text-[#493747] tabular-nums">
                      {formatHumanDate(record.startDate)}
                      {record.endDate
                        ? ` – ${formatHumanDate(record.endDate)}`
                        : ' (Ongoing)'}
                    </div>
                    <div className="text-xs text-[#6E5B6B] tabular-nums">
                      Duration: {duration} {duration === 1 ? 'day' : 'days'}
                      {' · '}
                      Flow: {record.flowIntensity.replace('_', ' ')}
                      {record.spotting ? ' · Spotting noted' : ''}
                      {cycleLen ? ` · Cycle length: ${cycleLen} days` : ''}
                    </div>
                    {record.notes && (
                      <p className="text-xs text-[#493747]/85 pt-0.5">{record.notes}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPeriod(record);
                        setShowPeriodForm(true);
                      }}
                      aria-label={`Edit period starting ${record.startDate}`}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#493747]/12 bg-[#FFF9F1] text-xs font-medium text-[#493747] hover:bg-[#F9EAF0] flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletePeriodId(record.id)}
                      aria-label={`Delete period starting ${record.startDate}`}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#9E3D52]/20 bg-white text-xs font-medium text-[#843043] hover:bg-[#FCEBEF] flex items-center gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <ConfirmationDialog
        open={deletePeriodId !== null}
        title="Delete this period record?"
        description="This removes the selected period dates and notes from your cycle history. This action cannot be undone."
        confirmLabel="Delete record"
        destructive
        onConfirm={() => {
          if (deletePeriodId) onDeletePeriod(deletePeriodId);
          setDeletePeriodId(null);
        }}
        onCancel={() => setDeletePeriodId(null)}
      />
    </div>
  );
};
