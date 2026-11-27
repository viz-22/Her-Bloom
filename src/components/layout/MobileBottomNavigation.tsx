import React, { useState } from 'react';
import {
  Home,
  CalendarHeart,
  BookOpen,
  Music,
  MoreHorizontal,
  Sparkles,
  HeartHandshake,
  Shield,
  Settings,
  X,
} from 'lucide-react';
import type { AppRoute } from '../../types/wellness';

interface MobileBottomNavigationProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

export const MobileBottomNavigation: React.FC<MobileBottomNavigationProps> = ({
  activeRoute,
  onNavigate,
}) => {
  const [moreOpen, setMoreOpen] = useState(false);

  const isMoreRoute =
    activeRoute === 'surprises' ||
    activeRoute === 'wellness' ||
    activeRoute === 'privacy' ||
    activeRoute === 'settings';

  const handleSelect = (route: AppRoute) => {
    setMoreOpen(false);
    onNavigate(route);
  };

  return (
    <>
      {moreOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-[#493747]/35 backdrop-blur-xs flex items-end"
          role="dialog"
          aria-modal="true"
          aria-label="More navigation options"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-[#FFF9F1] border-t border-[#493747]/15 p-5 pb-8 space-y-2 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2">
              <span className="font-display text-lg font-medium text-[#493747]">More spaces</span>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close more menu"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#6E5B6B] hover:bg-[#F4DCE7]/60"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {[
              { id: 'surprises' as AppRoute, label: 'Little Surprises', icon: Sparkles, desc: 'Love letters, bouquet & affirmations' },
              { id: 'wellness' as AppRoute, label: 'Wellness', icon: HeartHandshake, desc: 'Self-care checklist & health guides' },
              { id: 'privacy' as AppRoute, label: 'Privacy Center', icon: Shield, desc: 'Export, storage & data controls' },
              { id: 'settings' as AppRoute, label: 'Settings', icon: Settings, desc: 'Greeting, calendar & preferences' },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`w-full min-h-[56px] flex items-center gap-3.5 px-4 py-3 rounded-2xl text-left transition-colors ${
                    active ? 'bg-[#F4DCE7] text-[#493747]' : 'bg-white border border-[#493747]/10 text-[#493747]'
                  }`}
                >
                  <span className="w-10 h-10 rounded-xl bg-[#EDE8FA] flex items-center justify-center text-[#7A4B6A] shrink-0">
                    <Icon className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-medium">{item.label}</div>
                    <div className="text-xs text-[#6E5B6B] truncate">{item.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-[#493747]/10 grid grid-cols-5 items-center px-1"
      >
        {[
          { id: 'home' as AppRoute, label: 'Home', icon: Home },
          { id: 'cycle' as AppRoute, label: 'Cycle', icon: CalendarHeart },
          { id: 'journal' as AppRoute, label: 'Journal', icon: BookOpen },
          { id: 'relax' as AppRoute, label: 'Relax', icon: Music },
        ].map((item) => {
          const Icon = item.icon;
          const active = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
                active ? 'text-[#7A4B6A] font-semibold' : 'text-[#6E5B6B]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] leading-none">{item.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          aria-expanded={moreOpen}
          className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
            isMoreRoute ? 'text-[#7A4B6A] font-semibold' : 'text-[#6E5B6B]'
          }`}
        >
          <MoreHorizontal className="w-5 h-5" />
          <span className="text-[11px] leading-none">More</span>
        </button>
      </nav>
    </>
  );
};
