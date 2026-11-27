import React from 'react';
import { Shield } from 'lucide-react';
import type { ThemeAccent, UserPreferences } from '../../types/wellness';

interface SettingsPageProps {
  preferences: UserPreferences;
  onUpdatePreferences: (partial: Partial<UserPreferences>) => void;
  onOpenPrivacy: () => void;
}

const ACCENT_OPTIONS: { id: ThemeAccent; label: string; swatch: string }[] = [
  { id: 'blush', label: 'Blush Pink', swatch: '#F4DCE7' },
  { id: 'lavender', label: 'Soft Lavender', swatch: '#EDE8FA' },
  { id: 'sage', label: 'Soft Sage', swatch: '#E8F2EB' },
  { id: 'peach', label: 'Warm Peach', swatch: '#F9EEDC' },
];

export const SettingsPage: React.FC<SettingsPageProps> = ({
  preferences,
  onUpdatePreferences,
  onOpenPrivacy,
}) => {
  return (
    <div className="space-y-8 max-w-3xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#493747]">
            Settings
          </h1>
          <p className="mt-1 text-sm text-[#6E5B6B]">
            Customize how HerBloom greets you and which optional wellness tools appear.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenPrivacy}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#E8F2EB] text-sm font-medium text-[#2F4F3B] hover:bg-[#dbeade] transition-colors flex items-center gap-2 whitespace-nowrap"
        >
          <Shield className="w-4 h-4" />
          <span>Privacy Center</span>
        </button>
      </div>

      {/* Greeting & Name */}
      <section className="rounded-3xl bg-white border border-[#493747]/10 p-6 space-y-5">
        <h2 className="font-display text-xl font-medium text-[#493747]">
          Greeting & Personalization
        </h2>

        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <div>
            <div className="text-sm font-medium text-[#493747]">Show home greeting</div>
            <div className="text-xs text-[#6E5B6B]">
              Turn off anytime if you prefer a minimal home header.
            </div>
          </div>
          <input
            type="checkbox"
            checked={preferences.greetingEnabled}
            onChange={(e) => onUpdatePreferences({ greetingEnabled: e.target.checked })}
            className="w-5 h-5 rounded accent-[#7A4B6A]"
          />
        </label>

        {preferences.greetingEnabled && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label
                htmlFor="hb-pref-name"
                className="block text-sm font-medium text-[#493747] mb-1.5"
              >
                Preferred name (optional)
              </label>
              <input
                id="hb-pref-name"
                type="text"
                value={preferences.preferredName}
                onChange={(e) => onUpdatePreferences({ preferredName: e.target.value })}
                placeholder="Leave blank for default greeting"
                className="w-full min-h-[44px] rounded-xl border border-[#493747]/15 bg-[#FFF9F1] px-3.5 text-sm text-[#493747]"
              />
            </div>

            <div>
              <label
                htmlFor="hb-pref-greeting"
                className="block text-sm font-medium text-[#493747] mb-1.5"
              >
                Custom greeting message
              </label>
              <input
                id="hb-pref-greeting"
                type="text"
                value={preferences.customGreeting}
                onChange={(e) => onUpdatePreferences({ customGreeting: e.target.value })}
                placeholder="Hello, beautiful."
                className="w-full min-h-[44px] rounded-xl border border-[#493747]/15 bg-[#FFF9F1] px-3.5 text-sm text-[#493747]"
              />
            </div>
          </div>
        )}

        <div className="space-y-2 pt-2">
          <span className="block text-sm font-medium text-[#493747]">Soft palette accent</span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {ACCENT_OPTIONS.map((opt) => {
              const active = preferences.themeAccent === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdatePreferences({ themeAccent: opt.id })}
                  aria-pressed={active}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border flex items-center gap-2.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[#7A4B6A] bg-[#FFF9F1] text-[#493747]'
                      : 'border-[#493747]/12 bg-white text-[#6E5B6B] hover:bg-[#FFF9F1]'
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full border border-[#493747]/20 shrink-0"
                    style={{ backgroundColor: opt.swatch }}
                  />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Calendar & Optional Features */}
      <section className="rounded-3xl bg-white border border-[#493747]/10 p-6 space-y-5">
        <h2 className="font-display text-xl font-medium text-[#493747]">
          Calendar & Optional Wellness Features
        </h2>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-medium text-[#493747]">Calendar week starts on</div>
            <div className="text-xs text-[#6E5B6B]">Choose Sunday or Monday first column.</div>
          </div>
          <div className="flex rounded-xl bg-[#FFF9F1] border border-[#493747]/12 p-1">
            {(['sunday', 'monday'] as const).map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => onUpdatePreferences({ weekStartsOn: day })}
                className={`min-h-[36px] px-3.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                  preferences.weekStartsOn === day
                    ? 'bg-[#F4DCE7] text-[#493747]'
                    : 'text-[#6E5B6B]'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <div>
            <div className="text-sm font-medium text-[#493747]">
              Show estimated future period dates on calendar
            </div>
            <div className="text-xs text-[#6E5B6B]">
              Displays personalized estimates when 2+ cycles are recorded.
            </div>
          </div>
          <input
            type="checkbox"
            checked={preferences.showEstimatesOnCalendar}
            onChange={(e) => onUpdatePreferences({ showEstimatesOnCalendar: e.target.checked })}
            className="w-5 h-5 rounded accent-[#7A4B6A]"
          />
        </label>

        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <div>
            <div className="text-sm font-medium text-[#493747]">Enable mood tracking</div>
            <div className="text-xs text-[#6E5B6B]">
              Optional emotional check-ins on Home and Calendar.
            </div>
          </div>
          <input
            type="checkbox"
            checked={preferences.enableMoodTracking}
            onChange={(e) => onUpdatePreferences({ enableMoodTracking: e.target.checked })}
            className="w-5 h-5 rounded accent-[#7A4B6A]"
          />
        </label>

        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <div>
            <div className="text-sm font-medium text-[#493747]">Enable symptom tracking</div>
            <div className="text-xs text-[#6E5B6B]">
              Optional physical symptom & daily flow notes.
            </div>
          </div>
          <input
            type="checkbox"
            checked={preferences.enableSymptomTracking}
            onChange={(e) => onUpdatePreferences({ enableSymptomTracking: e.target.checked })}
            className="w-5 h-5 rounded accent-[#7A4B6A]"
          />
        </label>

        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <div>
            <div className="text-sm font-medium text-[#493747]">Gentle in-app check-in banner</div>
            <div className="text-xs text-[#6E5B6B]">
              Optional soft reminder—never guilt-based or persistent.
            </div>
          </div>
          <input
            type="checkbox"
            checked={preferences.gentleReminders}
            onChange={(e) => onUpdatePreferences({ gentleReminders: e.target.checked })}
            className="w-5 h-5 rounded accent-[#7A4B6A]"
          />
        </label>

        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <div>
            <div className="text-sm font-medium text-[#493747]">Reduce decorative motion</div>
            <div className="text-xs text-[#6E5B6B]">
              Pauses ambient floating animations in addition to system reduced-motion settings.
            </div>
          </div>
          <input
            type="checkbox"
            checked={preferences.reducedMotionOverride}
            onChange={(e) => onUpdatePreferences({ reducedMotionOverride: e.target.checked })}
            className="w-5 h-5 rounded accent-[#7A4B6A]"
          />
        </label>
      </section>
    </div>
  );
};
