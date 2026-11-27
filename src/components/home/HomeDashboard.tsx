import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarHeart,
  Music,
  Sparkles,
  Smile,
  Activity,
  Moon,
  Battery,
} from 'lucide-react';
import { DAILY_GENTLE_MESSAGES } from '../../data/wellnessContent';
import type {
  AppRoute,
  DailyMoodRecord,
  PeriodRecord,
  SymptomRecord,
  UserPreferences,
} from '../../types/wellness';
import { calculateCycleStats, getTodayIsoDate } from '../../utils/cycleMath';
import { CycleSummary } from '../cycle/CycleSummary';

interface HomeDashboardProps {
  periodRecords: PeriodRecord[];
  symptomRecords: SymptomRecord[];
  moodRecords: DailyMoodRecord[];
  preferences: UserPreferences;
  onNavigate: (route: AppRoute) => void;
  onQuickRecordPeriod: () => void;
  onQuickSaveEnergyOrSleep: (date: string, field: 'energyLevel' | 'sleepQuality', value: number | string) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  periodRecords,
  symptomRecords,
  moodRecords,
  preferences,
  onNavigate,
  onQuickRecordPeriod,
  onQuickSaveEnergyOrSleep,
}) => {
  const todayIso = getTodayIsoDate();
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const stats = useMemo(
    () => calculateCycleStats(periodRecords, todayIso),
    [periodRecords, todayIso]
  );

  const todayMood = moodRecords.find((m) => m.date === todayIso);
  const todaySymptom = symptomRecords.find((s) => s.date === todayIso);

  // Pick deterministic gentle message for today's date
  const dailyMessage = useMemo(() => {
    const daySeed = Number(todayIso.replace(/-/g, '')) || 1;
    return DAILY_GENTLE_MESSAGES[daySeed % DAILY_GENTLE_MESSAGES.length];
  }, [todayIso]);

  const greetingText = useMemo(() => {
    const base = preferences.customGreeting.trim() || 'Hello, beautiful.';
    if (preferences.preferredName.trim()) {
      return `Hello, ${preferences.preferredName.trim()}.`;
    }
    return base;
  }, [preferences.customGreeting, preferences.preferredName]);

  return (
    <div className="space-y-8">
      {/* Greeting & Editorial Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-3xl bg-white border border-[#493747]/10 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="text-xs font-medium text-[#6E5B6B]">
              HerBloom · Your cycle, your feelings, your little moments of care
            </div>

            {preferences.greetingEnabled ? (
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium text-[#493747] leading-tight">
                {greetingText}
              </h1>
            ) : (
              <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#493747] leading-tight">
                Your wellness space
              </h1>
            )}

            <p className="text-base text-[#6E5B6B] max-w-xl leading-relaxed">
              Take a moment for yourself. Your day doesn’t have to be perfect.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onQuickRecordPeriod}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#7A4B6A] text-white text-sm font-medium hover:bg-[#643B56] transition-colors flex items-center gap-2 whitespace-nowrap"
            >
              <CalendarHeart className="w-4 h-4" />
              <span>Track period</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('journal')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl border border-[#493747]/15 bg-[#FFF9F1] text-sm font-medium text-[#493747] hover:bg-[#F9EAF0] transition-colors flex items-center gap-2 whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4" />
              <span>Write in journal</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-[#493747]/10 bg-[#FFF9F1] min-h-[220px] flex items-center justify-center">
          {!heroImgFailed ? (
            <img
              src="/src/assets/images/herbloom_home_botanical_1795730873823.jpg"
              alt="Minimalist botanical illustration of blush peonies, lavender, and sage leaves"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="p-8 text-center text-sm text-[#6E5B6B]">
              Calm botanical sanctuary
            </div>
          )}
        </div>
      </section>

      {/* Cycle Overview */}
      <CycleSummary
        stats={stats}
        onRecordPeriod={onQuickRecordPeriod}
        onOpenCalendar={() => onNavigate('cycle')}
      />

      {/* Today's Wellness (All Optional) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl font-medium text-[#493747]">
            Today’s Wellness
          </h2>
          <span className="text-xs text-[#6E5B6B]">
            Everything here is optional—choose only what feels helpful today
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {preferences.enableMoodTracking && (
            <button
              type="button"
              onClick={() => onNavigate('cycle')}
              className="rounded-3xl bg-[#EDE8FA]/70 border border-[#493747]/10 p-5 text-left hover:bg-[#EDE8FA] transition-colors space-y-2"
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-[#493747]">
                <Smile className="w-4 h-4 text-[#7A4B6A]" />
                <span>Mood check-in</span>
              </div>
              <p className="text-sm text-[#6E5B6B]">
                {todayMood && todayMood.moods.length > 0
                  ? `Today: ${todayMood.moods.join(', ')}`
                  : 'Record how you feel today, or skip.'}
              </p>
            </button>
          )}

          {preferences.enableSymptomTracking && (
            <button
              type="button"
              onClick={() => onNavigate('cycle')}
              className="rounded-3xl bg-[#E8F2EB]/75 border border-[#493747]/10 p-5 text-left hover:bg-[#E8F2EB] transition-colors space-y-2"
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-[#2F4F3B]">
                <Activity className="w-4 h-4" />
                <span>Symptoms & flow</span>
              </div>
              <p className="text-sm text-[#6E5B6B]">
                {todaySymptom && todaySymptom.symptoms.length > 0
                  ? `Logged: ${todaySymptom.symptoms.map((s) => s.name).join(', ')}`
                  : 'Note physical comfort or spotting if helpful.'}
              </p>
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate('relax')}
            className="rounded-3xl bg-[#F9EEDC]/75 border border-[#493747]/10 p-5 text-left hover:bg-[#F9EEDC] transition-colors space-y-2"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-[#493747]">
              <Music className="w-4 h-4 text-[#7A4B6A]" />
              <span>Relaxation session</span>
            </div>
            <p className="text-sm text-[#6E5B6B]">
              Rain sounds, soft piano, or a 1-minute breathing pause.
            </p>
          </button>
        </div>

        {/* Quick Optional Energy & Sleep Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-3xl bg-white border border-[#493747]/10 p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-medium text-[#493747]">
              <Battery className="w-4 h-4 text-[#7A4B6A]" />
              <span>Energy today (optional)</span>
            </div>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((lvl) => {
                const active = todayMood?.energyLevel === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => onQuickSaveEnergyOrSleep(todayIso, 'energyLevel', lvl)}
                    aria-pressed={active}
                    aria-label={`Set today's energy to ${lvl} out of 5`}
                    className={`min-h-[38px] w-9 rounded-xl border text-xs font-medium tabular-nums transition-colors ${
                      active
                        ? 'bg-[#7A4B6A] border-[#7A4B6A] text-white'
                        : 'bg-[#FFF9F1] border-[#493747]/12 text-[#6E5B6B] hover:bg-[#F9EAF0]'
                    }`}
                  >
                    {lvl}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-[#493747]/10 p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-medium text-[#493747]">
              <Moon className="w-4 h-4 text-[#7A4B6A]" />
              <span>Sleep quality (optional)</span>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {(['restful', 'okay', 'light', 'restless'] as const).map((sq) => {
                const active = todayMood?.sleepQuality === sq;
                return (
                  <button
                    key={sq}
                    type="button"
                    onClick={() => onQuickSaveEnergyOrSleep(todayIso, 'sleepQuality', sq)}
                    aria-pressed={active}
                    className={`min-h-[38px] px-3 rounded-xl border text-xs font-medium capitalize transition-colors ${
                      active
                        ? 'bg-[#4B7058] border-[#4B7058] text-white'
                        : 'bg-[#FFF9F1] border-[#493747]/12 text-[#6E5B6B] hover:bg-[#E8F2EB]'
                    }`}
                  >
                    {sq}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Daily Gentle Message + Daily Surprise */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-[#FFF9F1] border border-[#493747]/12 p-6 flex flex-col justify-between gap-4">
          <div className="text-xs font-medium text-[#6E5B6B]">A gentle note for today</div>
          <p className="font-display text-2xl font-medium text-[#493747] leading-snug">
            “{dailyMessage}”
          </p>
          <div className="text-xs text-[#6E5B6B]">
            Always optional, never presuming how you feel.
          </div>
        </div>

        <div className="rounded-3xl bg-[#F4DCE7]/65 border border-[#493747]/10 p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#7A4B6A]">
              <Sparkles className="w-4 h-4" />
              <span>Daily Surprise</span>
            </div>
            <h2 className="font-display text-2xl font-medium text-[#493747]">
              A small moment of warmth
            </h2>
            <p className="text-sm text-[#6E5B6B]">
              Discover a virtual bouquet, a kind love letter, or a quiet breathing invitation.
            </p>
          </div>

          <div>
            <button
              type="button"
              onClick={() => onNavigate('surprises')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white border border-[#493747]/15 text-sm font-medium text-[#493747] hover:bg-[#FFF9F1] transition-colors"
            >
              Open your little surprise
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
