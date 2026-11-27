import React from 'react';
import { Flower2, Shield, LogIn } from 'lucide-react';
import type { AppRoute, MusicTrack, ThemeAccent, UsageMode } from '../../types/wellness';
import { Sidebar } from './Sidebar';
import { MobileBottomNavigation } from './MobileBottomNavigation';
import { MiniMusicPlayer } from './MiniMusicPlayer';

interface AppLayoutProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  usageMode: UsageMode;
  userEmail: string | null;
  themeAccent: ThemeAccent;
  onOpenAuth: () => void;
  onSignOut: () => void;
  activeTrack: MusicTrack | null;
  isPlaying: boolean;
  elapsedSeconds: number;
  volume: number;
  sleepTimerMinutes: number | null;
  onTogglePlay: () => void;
  onVolumeChange: (val: number) => void;
  onStopAudio: () => void;
  children: React.ReactNode;
}

const ACCENT_TOP_BG: Record<ThemeAccent, string> = {
  blush: 'bg-[#F9EAF0]/40',
  lavender: 'bg-[#EDE8FA]/45',
  sage: 'bg-[#E8F2EB]/45',
  peach: 'bg-[#F9EEDC]/50',
};

export const AppLayout: React.FC<AppLayoutProps> = ({
  activeRoute,
  onNavigate,
  usageMode,
  userEmail,
  themeAccent,
  onOpenAuth,
  onSignOut,
  activeTrack,
  isPlaying,
  elapsedSeconds,
  volume,
  sleepTimerMinutes,
  onTogglePlay,
  onVolumeChange,
  onStopAudio,
  children,
}) => {
  return (
    <div className="min-h-dvh flex flex-col md:flex-row bg-[#FFF9F1] text-[#493747]">
      <Sidebar
        activeRoute={activeRoute}
        onNavigate={onNavigate}
        usageMode={usageMode}
        userEmail={userEmail}
        onOpenAuth={onOpenAuth}
        onSignOut={onSignOut}
      />

      {/* Mobile compact header (52px, <= 7% of 844px viewport) */}
      <header className="md:hidden sticky top-0 z-30 h-[52px] bg-[#FFF9F1]/95 backdrop-blur-md border-b border-[#493747]/10 px-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <span className="w-7 h-7 rounded-lg bg-[#F4DCE7] flex items-center justify-center text-[#7A4B6A]">
            <Flower2 className="w-4 h-4" />
          </span>
          <span className="font-display text-lg font-medium text-[#493747]">HerBloom</span>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('privacy')}
            aria-label="Privacy Center"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#6E5B6B] hover:bg-[#F4DCE7]/50"
          >
            <Shield className="w-4 h-4" />
          </button>
          {usageMode === 'guest' && (
            <button
              type="button"
              onClick={onOpenAuth}
              className="min-h-[36px] px-3 rounded-xl bg-[#7A4B6A] text-white text-xs font-medium flex items-center gap-1 whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign in</span>
            </button>
          )}
        </div>
      </header>

      <div className="flex-1 flex flex-col min-w-0">
        <main className={`flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8 pb-24 md:pb-12 ${ACCENT_TOP_BG[themeAccent]} md:bg-transparent`}>
          {activeRoute !== 'relax' && (
            <MiniMusicPlayer
              track={activeTrack}
              isPlaying={isPlaying}
              elapsedSeconds={elapsedSeconds}
              volume={volume}
              sleepTimerMinutes={sleepTimerMinutes}
              onTogglePlay={onTogglePlay}
              onVolumeChange={onVolumeChange}
              onClose={onStopAudio}
              onOpenRelax={() => onNavigate('relax')}
            />
          )}
          {children}
        </main>
      </div>

      <MobileBottomNavigation activeRoute={activeRoute} onNavigate={onNavigate} />
    </div>
  );
};
