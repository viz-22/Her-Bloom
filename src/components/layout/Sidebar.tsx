import React from 'react';
import {
  Home,
  CalendarHeart,
  BookOpen,
  Music,
  Sparkles,
  HeartHandshake,
  Settings,
  Shield,
  LogIn,
  LogOut,
  Flower2,
} from 'lucide-react';
import type { AppRoute, UsageMode } from '../../types/wellness';

interface SidebarProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  usageMode: UsageMode;
  userEmail: string | null;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: { id: AppRoute; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'cycle', label: 'My Cycle', icon: CalendarHeart },
  { id: 'journal', label: 'My Journal', icon: BookOpen },
  { id: 'relax', label: 'Relax', icon: Music },
  { id: 'surprises', label: 'Little Surprises', icon: Sparkles },
  { id: 'wellness', label: 'Wellness', icon: HeartHandshake },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeRoute,
  onNavigate,
  usageMode,
  userEmail,
  onOpenAuth,
  onSignOut,
}) => {
  return (
    <aside
      aria-label="Primary navigation"
      className="hidden md:flex md:flex-col md:w-64 lg:w-68 shrink-0 border-r border-[#493747]/10 bg-white/80 backdrop-blur-xs min-h-dvh sticky top-0 h-dvh justify-between p-5"
    >
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-left w-full rounded-xl p-1.5 hover:bg-[#F9EAF0]/60 transition-colors"
        >
          <span className="w-9 h-9 rounded-xl bg-[#F4DCE7] flex items-center justify-center text-[#7A4B6A] shrink-0">
            <Flower2 className="w-5 h-5" />
          </span>
          <span className="font-display text-2xl font-medium tracking-tight text-[#493747] whitespace-nowrap">
            HerBloom
          </span>
        </button>

        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeRoute === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors text-left whitespace-nowrap ${
                  isActive
                    ? 'bg-[#F4DCE7] text-[#493747]'
                    : 'text-[#6E5B6B] hover:bg-[#F9EAF0]/70 hover:text-[#493747]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#7A4B6A]' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 pt-4 border-t border-[#493747]/10">
        <button
          type="button"
          onClick={() => onNavigate('privacy')}
          aria-current={activeRoute === 'privacy' ? 'page' : undefined}
          className={`w-full min-h-[40px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors text-left ${
            activeRoute === 'privacy'
              ? 'bg-[#E8F2EB] text-[#2F4F3B]'
              : 'text-[#6E5B6B] hover:bg-[#E8F2EB]/60 hover:text-[#493747]'
          }`}
        >
          <Shield className="w-4 h-4 shrink-0" />
          <span>Privacy Center</span>
        </button>

        <div className="rounded-2xl bg-[#FFF9F1] border border-[#493747]/10 p-3.5 space-y-2">
          <div className="text-xs font-medium text-[#493747]">
            {usageMode === 'authenticated' ? 'Cloud Account Sync' : 'Local Guest Mode'}
          </div>
          <p className="text-[11px] leading-relaxed text-[#6E5B6B]">
            {usageMode === 'authenticated' && userEmail
              ? userEmail
              : 'Saved only on this browser. Export anytime.'}
          </p>
          {usageMode === 'authenticated' ? (
            <button
              type="button"
              onClick={onSignOut}
              className="w-full min-h-[38px] flex items-center justify-center gap-1.5 rounded-xl border border-[#493747]/15 bg-white text-xs font-medium text-[#493747] hover:bg-[#F9EAF0] transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="w-full min-h-[38px] flex items-center justify-center gap-1.5 rounded-xl bg-[#7A4B6A] text-white text-xs font-medium hover:bg-[#643B56] transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign in / Sync</span>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};
