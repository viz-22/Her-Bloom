import React from 'react';
import { Pause, Play, Volume2, X } from 'lucide-react';
import type { MusicTrack } from '../../types/wellness';

interface MiniMusicPlayerProps {
  track: MusicTrack | null;
  isPlaying: boolean;
  elapsedSeconds: number;
  volume: number;
  sleepTimerMinutes: number | null;
  onTogglePlay: () => void;
  onVolumeChange: (val: number) => void;
  onClose: () => void;
  onOpenRelax: () => void;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const MiniMusicPlayer: React.FC<MiniMusicPlayerProps> = ({
  track,
  isPlaying,
  elapsedSeconds,
  volume,
  sleepTimerMinutes,
  onTogglePlay,
  onVolumeChange,
  onClose,
  onOpenRelax,
}) => {
  if (!track) return null;

  return (
    <div className="mb-6 rounded-2xl bg-[#EDE8FA]/85 border border-[#493747]/12 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
      <button
        type="button"
        onClick={onOpenRelax}
        className="text-left min-w-0 flex-1 hover:opacity-85 transition-opacity"
      >
        <div className="text-xs text-[#6E5B6B] truncate">
          {isPlaying ? 'Playing softly' : 'Paused'} · {track.category}
          {sleepTimerMinutes ? ` · Timer ${sleepTimerMinutes}m` : ''}
        </div>
        <div className="text-sm font-medium text-[#493747] truncate">
          {track.title}{' '}
          <span className="text-xs font-normal text-[#6E5B6B] tabular-nums">
            ({formatTime(elapsedSeconds)})
          </span>
        </div>
      </button>

      <div className="flex items-center gap-2 shrink-0">
        <div className="hidden sm:flex items-center gap-1.5 px-2">
          <Volume2 className="w-4 h-4 text-[#6E5B6B]" aria-hidden="true" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            aria-label="Audio volume"
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            className="w-20 accent-[#7A4B6A]"
          />
        </div>

        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
          className="min-h-[40px] min-w-[40px] rounded-xl bg-[#7A4B6A] text-white flex items-center justify-center hover:bg-[#643B56] transition-colors"
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={onClose}
          aria-label="Stop and close audio player"
          className="min-h-[40px] min-w-[40px] rounded-xl bg-white/80 text-[#6E5B6B] flex items-center justify-center hover:bg-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
