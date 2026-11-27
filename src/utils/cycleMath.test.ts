import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDaysIso,
  buildCalendarMonthGrid,
  calculateCycleStats,
  diffDaysIso,
  findOverlappingPeriod,
  getPeriodDurationDays,
} from './cycleMath';
import type { PeriodRecord } from '../types/wellness';

function makePeriod(
  id: string,
  startDate: string,
  endDate: string | null = null
): PeriodRecord {
  return {
    id,
    startDate,
    endDate,
    flowIntensity: 'medium',
    spotting: false,
    notes: '',
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  };
}

test('returns empty state without assuming 28-day cycle when no periods exist', () => {
  const stats = calculateCycleStats([], '2026-11-26');
  assert.equal(stats.totalPeriods, 0);
  assert.equal(stats.currentCycleDay, null);
  assert.equal(stats.averageCycleLength, null);
  assert.equal(stats.estimatedNextPeriodStart, null);
  assert.equal(stats.confidence, 'none');
});

test('does not invent a 28-day prediction when only 1 period is recorded', () => {
  const stats = calculateCycleStats([makePeriod('p1', '2026-11-10', '2026-11-14')], '2026-11-26');
  assert.equal(stats.totalPeriods, 1);
  assert.equal(stats.currentCycleDay, 17);
  assert.equal(stats.lastPeriodDuration, 5);
  assert.equal(stats.averageCycleLength, null);
  assert.equal(stats.estimatedNextPeriodStart, null);
  assert.equal(stats.confidence, 'none');
});

test('calculates personalized non-28-day cycle average from actual history', () => {
  // Cycle 1: Oct 1 -> Nov 3 (33 days)
  // Cycle 2: Nov 3 -> Dec 8 (35 days) -> wait let's use Sep 1, Oct 4 (33d), Nov 8 (35d) -> avg 34 days
  const records = [
    makePeriod('p1', '2026-09-01', '2026-09-05'),
    makePeriod('p2', '2026-10-04', '2026-10-09'),
    makePeriod('p3', '2026-11-08', '2026-11-12'),
  ];
  const stats = calculateCycleStats(records, '2026-11-26');
  assert.deepEqual(stats.previousCycleLengths, [33, 35]);
  assert.equal(stats.averageCycleLength, 34);
  assert.equal(stats.confidence, 'personalized');
  assert.equal(stats.estimatedNextPeriodStart, addDaysIso('2026-11-08', 34));
  assert.equal(stats.currentCycleDay, 19);
});

test('handles ongoing period without endDate', () => {
  const ongoing = makePeriod('p1', '2026-11-24', null);
  assert.equal(getPeriodDurationDays(ongoing, '2026-11-26'), 3);
  const stats = calculateCycleStats([ongoing], '2026-11-26');
  assert.equal(stats.lastPeriodDuration, null);
  assert.equal(stats.currentCycleDay, 3);
});

test('prevents duplicate or overlapping period entries', () => {
  const existing = [makePeriod('p1', '2026-11-05', '2026-11-09')];
  assert.ok(findOverlappingPeriod(existing, '2026-11-05', '2026-11-08', undefined, '2026-11-26'));
  assert.ok(findOverlappingPeriod(existing, '2026-11-07', '2026-11-11', undefined, '2026-11-26'));
  assert.equal(
    findOverlappingPeriod(existing, '2026-11-05', '2026-11-08', 'p1', '2026-11-26'),
    null
  );
  assert.equal(
    findOverlappingPeriod(existing, '2026-11-12', '2026-11-16', undefined, '2026-11-26'),
    null
  );
});

test('calendar grid marks recorded periods, estimates, and keeps spotting separate from periods', () => {
  const records = [
    makePeriod('p1', '2026-10-01', '2026-10-05'),
    makePeriod('p2', '2026-10-31', '2026-11-04'),
  ];
  const cells = buildCalendarMonthGrid({
    year: 2026,
    monthIndex: 10, // November
    weekStartsOn: 'sunday',
    periodRecords: records,
    symptomRecords: [
      {
        id: 's1',
        date: '2026-11-15',
        dailyFlow: 'spotting',
        symptoms: [{ name: 'Cramps', severity: 'mild' }],
        note: '',
        updatedAt: '2026-11-15T10:00:00Z',
      },
    ],
    moodRecords: [],
    journalEntries: [],
    showEstimates: true,
    todayIso: '2026-11-26',
  });

  const nov2 = cells.find((c) => c.isoDate === '2026-11-02');
  const nov15 = cells.find((c) => c.isoDate === '2026-11-15');
  const nov30 = cells.find((c) => c.isoDate === '2026-11-30');

  assert.equal(nov2?.isRecordedPeriod, true);
  assert.equal(nov15?.hasSpotting, true);
  assert.equal(nov15?.isRecordedPeriod, false); // Spotting is NOT classified as period
  assert.equal(nov30?.isEstimatedPeriod, true); // 30 days after Oct 31 = Nov 30
  assert.equal(diffDaysIso('2026-10-31', '2026-11-30'), 30);
});
