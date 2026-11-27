import React, { useState } from 'react';
import { Heart, Pause, Play, Timer, Volume2 } from 'lucide-react';
import { RELAX_TRACKS } from '../../data/wellnessContent';
import type { MusicCategory, MusicTrack } from '../../types/wellness';

interface MusicPlayerProps {
  activeTrack: MusicTrack | null;
  isPlaying: boolean;
  elapsedSeconds: number;
  volume: number;
  sleepTimerMinutes: number | null;
  favoriteTrackIds: string[];
  audioError: string | null;
  onSelectTrack: (track: MusicTrack) => void;
  onTogglePlay: () => void;
  onVolumeChange: (val: number) => void;
  onSleepTimerChange: (minutes: number | null) => void;
  onToggleFavorite: (trackId: string) => void;
}

const CATEGORIES: ('All' | MusicCategory)[] = [
  'All',
  'Rain sounds',
  'Ocean sounds',
  'Nature sounds',
  'Soft piano',
  'Instrumental relaxation',
  'Sleep ambience',
  'Gentle meditation',
];

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({
  activeTrack,
  isPlaying,
  elapsedSeconds,
  volume,
  sleepTimerMinutes,
  favoriteTrackIds,
  audioError,
  onSelectTrack,
  onTogglePlay,
  onVolumeChange,
  onSleepTimerChange,
  onToggleFavorite,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | MusicCategory>('All');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const visibleTracks = RELAX_TRACKS.filter((t) => {
    if (favoritesOnly && !favoriteTrackIds.includes(t.id)) return false;
    if (selectedCategory !== 'All' && t.category !== selectedCategory) return false;
    return true;
  });

  const displayTrack = activeTrack ?? RELAX_TRACKS[0];
  const progressPct = displayTrack
    ? Math.min(100, ((elapsedSeconds % displayTrack.durationSeconds) / displayTrack.durationSeconds) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Active Player Card */}
      <div className="rounded-3xl bg-white border border-[#493747]/12 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="text-xs font-medium text-[#6E5B6B]">
              {activeTrack
                ? `${isPlaying ? 'Now playing' : 'Paused'} · ${displayTrack.category}`
                : `Ready to play · ${displayTrack.category}`}
            </div>
            <h3 className="font-display text-2xl font-medium text-[#493747] truncate">
              {displayTrack.title}
            </h3>
            <p className="text-sm text-[#6E5B6B]">{displayTrack.description}</p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!activeTrack) {
                onSelectTrack(displayTrack);
              } else {
                onTogglePlay();
              }
            }}
            className="min-h-[48px] px-6 py-3 rounded-2xl bg-[#7A4B6A] text-white text-sm font-medium hover:bg-[#643B56] transition-colors flex items-center justify-center gap-2 shrink-0 whitespace-nowrap"
          >
            {isPlaying && activeTrack ? (
              <>
                <Pause className="w-4 h-4" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>Play audio</span>
              </>
            )}
          </button>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="h-2 w-full rounded-full bg-[#F4DCE7]/70 overflow-hidden">
            <div
              className="h-full bg-[#7A4B6A] transition-all duration-300"
              style={{ width: `${activeTrack ? progressPct : 0}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-[#6E5B6B] tabular-nums">
            <span>{activeTrack ? formatTime(elapsedSeconds) : '0:00'}</span>
            <span>Loop · {formatTime(displayTrack.durationSeconds)}</span>
          </div>
        </div>

        {/* Volume & Sleep Timer */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#493747]/10">
          <div className="flex items-center gap-2.5">
            <Volume2 className="w-4 h-4 text-[#6E5B6B]" aria-hidden="true" />
            <label htmlFor="hb-studio-volume" className="text-xs font-medium text-[#6E5B6B]">
              Volume
            </label>
            <input
              id="hb-studio-volume"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              className="w-28 sm:w-36 accent-[#7A4B6A]"
            />
            <span className="text-xs text-[#6E5B6B] tabular-nums w-9">
              {Math.round(volume * 100)}%
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <Timer className="w-4 h-4 text-[#6E5B6B] mr-1" aria-hidden="true" />
            <span className="text-xs font-medium text-[#6E5B6B] mr-1">Sleep timer:</span>
            {([null, 5, 15, 30] as const).map((mins) => {
              const active = sleepTimerMinutes === mins;
              return (
                <button
                  key={String(mins)}
                  type="button"
                  onClick={() => onSleepTimerChange(mins)}
                  aria-pressed={active}
                  className={`min-h-[34px] px-2.5 rounded-lg border text-xs font-medium transition-colors tabular-nums ${
                    active
                      ? 'bg-[#EDE8FA] border-[#7A4B6A] text-[#493747]'
                      : 'bg-[#FFF9F1] border-[#493747]/12 text-[#6E5B6B] hover:bg-[#F9EAF0]'
                  }`}
                >
                  {mins === null ? 'Off' : `${mins}m`}
                </button>
              );
            })}
          </div>
        </div>

        {audioError && (
          <p role="alert" className="rounded-xl bg-[#FCEBEF] px-3.5 py-2.5 text-xs text-[#843043]">
            {audioError}
          </p>
        )}
      </div>

      {/* Category Filter + Track List */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#7A4B6A] border-[#7A4B6A] text-white'
                      : 'bg-white border-[#493747]/12 text-[#6E5B6B] hover:bg-[#F9EAF0]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setFavoritesOnly((v) => !v)}
            aria-pressed={favoritesOnly}
            className={`min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              favoritesOnly
                ? 'bg-[#F4DCE7] border-[#7A4B6A] text-[#493747]'
                : 'bg-white border-[#493747]/12 text-[#6E5B6B] hover:bg-[#F9EAF0]'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>Favorites ({favoriteTrackIds.length})</span>
          </button>
        </div>

        {visibleTracks.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#493747]/10 p-6 text-center text-sm text-[#6E5B6B]">
            No favorite tracks saved yet. Click the heart icon on any soundscape to keep it handy.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {visibleTracks.map((track) => {
              const isCurrent = activeTrack?.id === track.id;
              const isFav = favoriteTrackIds.includes(track.id);
              return (
                <div
                  key={track.id}
                  className={`rounded-2xl border p-4 flex items-center justify-between gap-3 transition-colors ${
                    isCurrent
                      ? 'bg-[#EDE8FA]/70 border-[#7A4B6A]/40'
                      : 'bg-white border-[#493747]/10 hover:bg-[#FFF9F1]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (isCurrent) {
                        onTogglePlay();
                      } else {
                        onSelectTrack(track);
                      }
                    }}
                    className="flex items-center gap-3 text-left min-w-0 flex-1"
                  >
                    <span className="w-10 h-10 rounded-xl bg-[#F4DCE7] text-[#7A4B6A] flex items-center justify-center shrink-0">
                      {isCurrent && isPlaying ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#493747] truncate">
                        {track.title}
                      </div>
                      <div className="text-xs text-[#6E5B6B] truncate">
                        {track.category}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(track.id)}
                    aria-label={
                      isFav ? `Remove ${track.title} from favorites` : `Favorite ${track.title}`
                    }
                    aria-pressed={isFav}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#7A4B6A] hover:bg-[#F4DCE7]/60 shrink-0"
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-[#7A4B6A]' : ''}`} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
