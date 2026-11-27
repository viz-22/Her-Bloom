import type {
  CycleSummaryStats,
  DailyMoodRecord,
  JournalEntry,
  PeriodRecord,
  SymptomRecord,
} from '../types/wellness';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function getTodayIsoDate(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseIsoDateLocal(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function formatIsoDateLocal(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysIso(iso: string, days: number): string {
  const dt = parseIsoDateLocal(iso);
  dt.setDate(dt.getDate() + days);
  return formatIsoDateLocal(dt);
}

export function diffDaysIso(fromIso: string, toIso: string): number {
  const a = parseIsoDateLocal(fromIso);
  const b = parseIsoDateLocal(toIso);
  // Compare UTC midnights of the local calendar dates to avoid DST 23h/25h skew
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcB - utcA) / MS_PER_DAY);
}

export function formatHumanDate(iso: string): string {
  const dt = parseIsoDateLocal(iso);
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function sortPeriodsAscending(records: PeriodRecord[]): PeriodRecord[] {
  return [...records].sort((a, b) => a.startDate.localeCompare(b.startDate));
}

export function sortPeriodsDescending(records: PeriodRecord[]): PeriodRecord[] {
  return [...records].sort((a, b) => b.startDate.localeCompare(a.startDate));
}

/**
 * Checks whether a candidate period range overlaps or duplicates an existing period record.
 * Excludes `excludeId` when editing an existing record.
 */
export function findOverlappingPeriod(
  records: PeriodRecord[],
  startDate: string,
  endDate: string | null,
  excludeId?: string,
  todayIso: string = getTodayIsoDate()
): PeriodRecord | null {
  const effectiveEnd = endDate ?? (startDate > todayIso ? startDate : todayIso);

  for (const existing of records) {
    if (excludeId && existing.id === excludeId) continue;
    if (existing.startDate === startDate) return existing;

    const existingEnd =
      existing.endDate ?? (existing.startDate > todayIso ? existing.startDate : todayIso);

    if (startDate <= existingEnd && effectiveEnd >= existing.startDate) {
      return existing;
    }
  }
  return null;
}

export function getPeriodDurationDays(
  record: PeriodRecord,
  todayIso: string = getTodayIsoDate()
): number {
  if (record.endDate) {
    return Math.max(1, diffDaysIso(record.startDate, record.endDate) + 1);
  }
  const diff = diffDaysIso(record.startDate, todayIso);
  return diff >= 0 ? diff + 1 : 1;
}

/**
 * Calculates personalized cycle statistics strictly from recorded period history.
 * Never assumes a 28-day cycle when insufficient data exists.
 */
export function calculateCycleStats(
  records: PeriodRecord[],
  todayIso: string = getTodayIsoDate()
): CycleSummaryStats {
  const sorted = sortPeriodsAscending(records);

  if (sorted.length === 0) {
    return {
      totalPeriods: 0,
      currentCycleDay: null,
      latestPeriod: null,
      lastPeriodDuration: null,
      averagePeriodDuration: null,
      previousCycleLengths: [],
      averageCycleLength: null,
      estimatedNextPeriodStart: null,
      estimatedNextPeriodEnd: null,
      confidence: 'none',
      statusMessage: 'Start by recording your period to personalize your cycle calendar.',
    };
  }

  const latestPeriod = sorted[sorted.length - 1];
  const completedDurations = sorted
    .filter((p) => p.endDate !== null)
    .map((p) => getPeriodDurationDays(p, todayIso));

  const lastPeriodDuration = latestPeriod.endDate
    ? getPeriodDurationDays(latestPeriod, todayIso)
    : null;

  const averagePeriodDuration =
    completedDurations.length > 0
      ? Math.round(completedDurations.reduce((sum, d) => sum + d, 0) / completedDurations.length)
      : null;

  const daysSinceLatestStart = diffDaysIso(latestPeriod.startDate, todayIso);
  const currentCycleDay = daysSinceLatestStart >= 0 ? daysSinceLatestStart + 1 : null;

  // Cycle lengths are the days between consecutive period start dates.
  // Filter out implausible outlier gaps > 120 days or < 14 days? Wait: keep actual recorded gaps > 0
  // so user sees true history, while flagging irregular gaps cleanly.
  const previousCycleLengths: number[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const gap = diffDaysIso(sorted[i - 1].startDate, sorted[i].startDate);
    if (gap > 0) {
      previousCycleLengths.push(gap);
    }
  }

  if (previousCycleLengths.length === 0) {
    return {
      totalPeriods: sorted.length,
      currentCycleDay,
      latestPeriod,
      lastPeriodDuration,
      averagePeriodDuration,
      previousCycleLengths: [],
      averageCycleLength: null,
      estimatedNextPeriodStart: null,
      estimatedNextPeriodEnd: null,
      confidence: 'none',
      statusMessage:
        'Predictions are not yet personalized. Record at least two cycle start dates so estimates reflect your own rhythm rather than a generic 28-day assumption.',
    };
  }

  const recentLengths = previousCycleLengths.slice(-6);
  const averageCycleLength = Math.round(
    recentLengths.reduce((sum, len) => sum + len, 0) / recentLengths.length
  );

  // Advance estimate only from the latest recorded period start
  let estimatedStart = addDaysIso(latestPeriod.startDate, averageCycleLength);
  // If that estimate is already well in the past (e.g., user hasn't logged in months), keep the direct calculated date
  // rather than inventing unrecorded cycles.
  const estDuration = averagePeriodDuration ?? lastPeriodDuration ?? 5;
  const estimatedEnd = addDaysIso(estimatedStart, Math.max(1, estDuration) - 1);

  const confidence = previousCycleLengths.length >= 2 ? 'personalized' : 'early';
  const statusMessage =
    confidence === 'personalized'
      ? `Personalized estimate based on ${previousCycleLengths.length} recorded cycle${
          previousCycleLengths.length > 1 ? 's' : ''
        } (average ${averageCycleLength} days). Future dates are estimates only.`
      : `Early estimate based on 1 recorded cycle (${averageCycleLength} days). Adding more cycles improves accuracy.`;

  return {
    totalPeriods: sorted.length,
    currentCycleDay,
    latestPeriod,
    lastPeriodDuration,
    averagePeriodDuration,
    previousCycleLengths,
    averageCycleLength,
    estimatedNextPeriodStart: estimatedStart,
    estimatedNextPeriodEnd: estimatedEnd,
    confidence,
    statusMessage,
  };
}

export interface CalendarDayInfo {
  isoDate: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  isRecordedPeriod: boolean;
  isOngoingPeriod: boolean;
  isEstimatedPeriod: boolean;
  hasSpotting: boolean;
  hasSymptoms: boolean;
  hasMood: boolean;
  hasJournal: boolean;
  flowIntensity?: PeriodRecord['flowIntensity'];
  periodRecordId?: string;
}

export function buildCalendarMonthGrid(params: {
  year: number;
  monthIndex: number; // 0-11
  weekStartsOn: 'sunday' | 'monday';
  periodRecords: PeriodRecord[];
  symptomRecords: SymptomRecord[];
  moodRecords: DailyMoodRecord[];
  journalEntries: JournalEntry[];
  showEstimates: boolean;
  todayIso?: string;
}): CalendarDayInfo[] {
  const {
    year,
    monthIndex,
    weekStartsOn,
    periodRecords,
    symptomRecords,
    moodRecords,
    journalEntries,
    showEstimates,
    todayIso = getTodayIsoDate(),
  } = params;

  const stats = calculateCycleStats(periodRecords, todayIso);
  const firstOfMonth = new Date(year, monthIndex, 1, 12, 0, 0, 0);
  const firstWeekday = firstOfMonth.getDay(); // 0 = Sun
  const offset = weekStartsOn === 'monday' ? (firstWeekday + 6) % 7 : firstWeekday;

  const gridStart = new Date(year, monthIndex, 1 - offset, 12, 0, 0, 0);

  const symptomDates = new Set(
    symptomRecords
      .filter((s) => s.symptoms.length > 0 || s.dailyFlow !== 'none' || s.note.trim().length > 0)
      .map((s) => s.date)
  );
  const spottingDates = new Set(
    symptomRecords.filter((s) => s.dailyFlow === 'spotting').map((s) => s.date)
  );
  const moodDates = new Set(
    moodRecords.filter((m) => m.moods.length > 0 || m.note.trim().length > 0).map((m) => m.date)
  );
  const journalDates = new Set(journalEntries.map((j) => j.date));

  const cells: CalendarDayInfo[] = [];
  for (let i = 0; i < 42; i++) {
    const dt = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + i,
      12,
      0,
      0,
      0
    );
    const isoDate = formatIsoDateLocal(dt);
    const inCurrentMonth = dt.getMonth() === monthIndex;

    let isRecordedPeriod = false;
    let isOngoingPeriod = false;
    let periodRecordId: string | undefined;
    let flowIntensity: PeriodRecord['flowIntensity'] | undefined;
    let periodSpotting = false;

    for (const p of periodRecords) {
      if (p.endDate) {
        if (isoDate >= p.startDate && isoDate <= p.endDate) {
          isRecordedPeriod = true;
          periodRecordId = p.id;
          flowIntensity = p.flowIntensity;
          periodSpotting = p.spotting;
          break;
        }
      } else {
        // Ongoing period: mark from startDate up to today (or startDate if startDate > today)
        const capEnd = p.startDate > todayIso ? p.startDate : todayIso;
        if (isoDate >= p.startDate && isoDate <= capEnd) {
          isRecordedPeriod = true;
          isOngoingPeriod = true;
          periodRecordId = p.id;
          flowIntensity = p.flowIntensity;
          periodSpotting = p.spotting;
          break;
        }
      }
    }

    const isEstimatedPeriod = Boolean(
      showEstimates &&
        !isRecordedPeriod &&
        stats.estimatedNextPeriodStart &&
        stats.estimatedNextPeriodEnd &&
        isoDate >= stats.estimatedNextPeriodStart &&
        isoDate <= stats.estimatedNextPeriodEnd &&
        isoDate > todayIso
    );

    cells.push({
      isoDate,
      dayNumber: dt.getDate(),
      inCurrentMonth,
      isToday: isoDate === todayIso,
      isRecordedPeriod,
      isOngoingPeriod,
      isEstimatedPeriod,
      hasSpotting: spottingDates.has(isoDate) || periodSpotting,
      hasSymptoms: symptomDates.has(isoDate),
      hasMood: moodDates.has(isoDate),
      hasJournal: journalDates.has(isoDate),
      flowIntensity,
      periodRecordId,
    });
  }

  return cells;
}
