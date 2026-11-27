import React, { useState } from 'react';
import { Cloud, Flower2, CloudRain, Sparkles, Wind } from 'lucide-react';
import type { MusicTrack } from '../../types/wellness';
import { MusicPlayer } from './MusicPlayer';
import { BreathingExercise } from './BreathingExercise';

interface RelaxationStudioProps {
  activeTrack: MusicTrack | null;
  isPlaying: boolean;
  elapsedSeconds: number;
  volume: number;
  sleepTimerMinutes: number | null;
  favoriteTrackIds: string[];
  audioError: string | null;
  reducedMotion: boolean;
  onSelectTrack: (track: MusicTrack) => void;
  onTogglePlay: () => void;
  onVolumeChange: (val: number) => void;
  onSleepTimerChange: (minutes: number | null) => void;
  onToggleFavorite: (trackId: string) => void;
}

type VisualTheme = 'clouds' | 'rain' | 'flowers' | 'stars' | 'abstract';

const VISUAL_THEMES: { id: VisualTheme; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'clouds', label: 'Slow clouds', icon: Cloud },
  { id: 'rain', label: 'Gentle rain', icon: CloudRain },
  { id: 'flowers', label: 'Floating flowers', icon: Flower2 },
  { id: 'stars', label: 'Soft stars', icon: Sparkles },
  { id: 'abstract', label: 'Calm dusk', icon: Wind },
];

export const RelaxationStudio: React.FC<RelaxationStudioProps> = ({
  activeTrack,
  isPlaying,
  elapsedSeconds,
  volume,
  sleepTimerMinutes,
  favoriteTrackIds,
  audioError,
  reducedMotion,
  onSelectTrack,
  onTogglePlay,
  onVolumeChange,
  onSleepTimerChange,
  onToggleFavorite,
}) => {
  const [studioTab, setStudioTab] = useState<'music' | 'breathing'>('music');
  const [visual, setVisual] = useState<VisualTheme>('clouds');
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#493747]">
            Relaxation Studio
          </h1>
          <p className="mt-1 text-sm text-[#6E5B6B]">
            Ambient soundscapes, soft visuals, and unhurried breathing sessions whenever you want a
            quiet pause.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-white border border-[#493747]/12">
          <button
            type="button"
            onClick={() => setStudioTab('music')}
            className={`min-h-[40px] px-4 rounded-lg text-sm font-medium transition-colors ${
              studioTab === 'music'
                ? 'bg-[#EDE8FA] text-[#493747]'
                : 'text-[#6E5B6B] hover:text-[#493747]'
            }`}
          >
            Soundscapes
          </button>
          <button
            type="button"
            onClick={() => setStudioTab('breathing')}
            className={`min-h-[40px] px-4 rounded-lg text-sm font-medium transition-colors ${
              studioTab === 'breathing'
                ? 'bg-[#E8F2EB] text-[#2F4F3B]'
                : 'text-[#6E5B6B] hover:text-[#493747]'
            }`}
          >
            Guided breathing
          </button>
        </div>
      </div>

      {/* Serene Visual Canvas */}
      <section
        aria-label="Calming visual backdrop"
        className="relative rounded-3xl overflow-hidden border border-[#493747]/10 bg-[#EDE8FA] min-h-[190px] sm:min-h-[220px]"
      >
        {!imgFailed ? (
          <img
            src="/src/assets/images/herbloom_relax_sanctuary_1795730874209.jpg"
            alt="Soft pastel twilight clouds over calm distant mist"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-85"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#EDE8FA] via-[#F9EEDC] to-[#F4DCE7]" />
        )}

        {/* Subtle ambient overlay based on chosen theme (respects reducedMotion) */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {visual === 'rain' &&
            !reducedMotion &&
            [12, 26, 41, 58, 72, 86].map((leftPct, i) => (
              <span
                key={leftPct}
                style={{ left: `${leftPct}%`, animationDelay: `${i * 0.45}s` }}
                className="absolute top-0 w-[1.5px] h-10 bg-white/60 rounded-full animate-hb-rain"
              />
            ))}
          {visual === 'flowers' &&
            !reducedMotion &&
            [18, 48, 78].map((leftPct, i) => (
              <span
                key={leftPct}
                style={{ left: `${leftPct}%`, animationDelay: `${i * 1.1}s` }}
                className="absolute top-8 text-white/80 animate-hb-float"
              >
                <Flower2 className="w-5 h-5" />
              </span>
            ))}
          {visual === 'stars' &&
            [20, 38, 63, 81].map((leftPct, i) => (
              <span
                key={leftPct}
                style={{ left: `${leftPct}%`, top: `${18 + (i % 2) * 18}%` }}
                className={`absolute w-2 h-2 rounded-full bg-white/85 ${
                  reducedMotion ? '' : 'animate-hb-float'
                }`}
              />
            ))}
          {visual === 'clouds' && !reducedMotion && (
            <div className="absolute top-6 right-12 text-white/60 animate-hb-drift">
              <Cloud className="w-12 h-12" />
            </div>
          )}
        </div>

        <div className="relative z-10 h-full min-h-[190px] sm:min-h-[220px] bg-gradient-to-t from-[#493747]/70 via-[#493747]/20 to-transparent p-5 sm:p-6 flex flex-col justify-end gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-white">
              <div className="text-xs opacity-90">Visual atmosphere</div>
              <div className="font-display text-xl font-medium">
                {VISUAL_THEMES.find((v) => v.id === visual)?.label}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {VISUAL_THEMES.map((v) => {
                const Icon = v.icon;
                const active = visual === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVisual(v.id)}
                    aria-pressed={active}
                    className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors ${
                      active
                        ? 'bg-white text-[#493747]'
                        : 'bg-[#493747]/45 text-white hover:bg-[#493747]/65 backdrop-blur-xs'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{v.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {studioTab === 'music' ? (
        <MusicPlayer
          activeTrack={activeTrack}
          isPlaying={isPlaying}
          elapsedSeconds={elapsedSeconds}
          volume={volume}
          sleepTimerMinutes={sleepTimerMinutes}
          favoriteTrackIds={favoriteTrackIds}
          audioError={audioError}
          onSelectTrack={onSelectTrack}
          onTogglePlay={onTogglePlay}
          onVolumeChange={onVolumeChange}
          onSleepTimerChange={onSleepTimerChange}
          onToggleFavorite={onToggleFavorite}
        />
      ) : (
        <BreathingExercise reducedMotion={reducedMotion} />
      )}
    </div>
  );
};
