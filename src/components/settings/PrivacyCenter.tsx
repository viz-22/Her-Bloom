import React, { useState } from 'react';
import {
  Cloud,
  Download,
  HardDrive,
  LogIn,
  LogOut,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { HerBloomStoreData, UsageMode } from '../../types/wellness';
import { ConfirmationDialog } from '../ui/ConfirmationDialog';

interface PrivacyCenterProps {
  data: HerBloomStoreData;
  usageMode: UsageMode;
  userEmail: string | null;
  isSupabaseConfigured: boolean;
  onExportAll: () => void;
  onDeleteCategory: (
    category: 'periods' | 'moods' | 'symptoms' | 'journal' | 'all'
  ) => Promise<void>;
  onDeleteAccount: () => Promise<void>;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

export const PrivacyCenter: React.FC<PrivacyCenterProps> = ({
  data,
  usageMode,
  userEmail,
  isSupabaseConfigured,
  onExportAll,
  onDeleteCategory,
  onDeleteAccount,
  onOpenAuth,
  onSignOut,
}) => {
  const [confirmAction, setConfirmAction] = useState<
    null | 'periods' | 'moods' | 'symptoms' | 'journal' | 'all' | 'account'
  >(null);

  const categories = [
    {
      id: 'periods' as const,
      label: 'Period & cycle records',
      count: data.periodRecords.length,
      bg: 'bg-[#F9EAF0]/65',
    },
    {
      id: 'symptoms' as const,
      label: 'Symptom & daily flow logs',
      count: data.symptomRecords.length,
      bg: 'bg-[#E8F2EB]/70',
    },
    {
      id: 'moods' as const,
      label: 'Mood & rest check-ins',
      count: data.moodRecords.length,
      bg: 'bg-[#EDE8FA]/70',
    },
    {
      id: 'journal' as const,
      label: 'Private journal entries',
      count: data.journalEntries.length,
      bg: 'bg-[#F9EEDC]/70',
    },
  ];

  const getConfirmCopy = () => {
    switch (confirmAction) {
      case 'periods':
        return {
          title: 'Delete all period records?',
          desc: 'All recorded period dates and cycle history will be permanently removed. This cannot be undone.',
          label: 'Delete periods',
        };
      case 'symptoms':
        return {
          title: 'Delete all symptom records?',
          desc: 'All logged daily symptoms and flow notes will be permanently removed. This cannot be undone.',
          label: 'Delete symptoms',
        };
      case 'moods':
        return {
          title: 'Delete all mood records?',
          desc: 'All mood, energy, and sleep check-ins will be permanently removed. This cannot be undone.',
          label: 'Delete moods',
        };
      case 'journal':
        return {
          title: 'Delete all journal entries?',
          desc: 'Every private diary entry will be permanently deleted and cannot be recovered unless you exported a copy first.',
          label: 'Delete all entries',
        };
      case 'account':
        return {
          title: 'Delete all account data & sign out?',
          desc: 'This deletes all your stored personal records (periods, symptoms, moods, journal, preferences) and signs you out. Permanent authentication removal requires a server-side admin function in Supabase.',
          label: 'Delete data & sign out',
        };
      default:
        return {
          title: 'Delete all personal data?',
          desc: 'This permanently erases all periods, symptoms, moods, journal entries, personal notes, and custom preferences from this storage.',
          label: 'Delete everything',
        };
    }
  };

  const confirmCopy = getConfirmCopy();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#493747]">
          Privacy Center
        </h1>
        <p className="mt-1 text-sm text-[#6E5B6B]">
          Clear explanations and full control over where your sensitive information lives.
        </p>
      </div>

      {/* Current Storage Status */}
      <section className="rounded-3xl bg-white border border-[#493747]/10 p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#493747]">
              {usageMode === 'authenticated' ? (
                <>
                  <Cloud className="w-4 h-4 text-[#5A7A63]" />
                  <span>Connected to Private Cloud Account ({userEmail})</span>
                </>
              ) : (
                <>
                  <HardDrive className="w-4 h-4 text-[#7A4B6A]" />
                  <span>Local Guest Mode (Stored Only on This Browser)</span>
                </>
              )}
            </div>
            <p className="text-sm leading-relaxed text-[#6E5B6B]">
              {usageMode === 'authenticated'
                ? 'Your records are stored in your private Supabase PostgreSQL tables protected by Row Level Security so only your authenticated session can access them.'
                : 'Your records stay solely inside this device browser’s local storage. They are not uploaded to any server, and browser storage does not provide hardware encryption and can be erased if you clear browser data.'}
            </p>
          </div>

          <div className="shrink-0">
            {usageMode === 'authenticated' ? (
              <button
                type="button"
                onClick={onSignOut}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#493747]/15 bg-[#FFF9F1] text-sm font-medium text-[#493747] hover:bg-[#F9EAF0] flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#7A4B6A] text-white text-sm font-medium hover:bg-[#643B56] flex items-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                <span>{isSupabaseConfigured ? 'Sign in / Sync' : 'Account sync info'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Plain-language comparison */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          <div className="rounded-2xl bg-[#FFF9F1] p-4 space-y-1">
            <div className="text-xs font-semibold text-[#493747]">Local device storage</div>
            <p className="text-xs text-[#6E5B6B] leading-relaxed">
              Lives only in this browser. Clearing browser site data removes it.
            </p>
          </div>
          <div className="rounded-2xl bg-[#FFF9F1] p-4 space-y-1">
            <div className="text-xs font-semibold text-[#493747]">Cloud account storage</div>
            <p className="text-xs text-[#6E5B6B] leading-relaxed">
              Syncs privately to your Supabase account with Row Level Security when configured.
            </p>
          </div>
          <div className="rounded-2xl bg-[#FFF9F1] p-4 space-y-1">
            <div className="text-xs font-semibold text-[#493747]">Exported information</div>
            <p className="text-xs text-[#6E5B6B] leading-relaxed">
              Downloads a readable JSON copy to your device for your own backup.
            </p>
          </div>
          <div className="rounded-2xl bg-[#FFF9F1] p-4 space-y-1">
            <div className="text-xs font-semibold text-[#493747]">Deleted information</div>
            <p className="text-xs text-[#6E5B6B] leading-relaxed">
              Removed immediately from your active storage. HerBloom does not retain backups of
              deleted items.
            </p>
          </div>
        </div>
      </section>

      {/* Export & Category Controls */}
      <section className="rounded-3xl bg-white border border-[#493747]/10 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-medium text-[#493747]">
              Your Stored Data Categories
            </h2>
            <p className="text-xs text-[#6E5B6B] mt-0.5">
              HerBloom never collects precise GPS location, contact lists, or advertising profiles.
            </p>
          </div>
          <button
            type="button"
            onClick={onExportAll}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#493747] text-white text-sm font-medium hover:bg-[#3a2a38] transition-colors flex items-center gap-2 whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Export personal data (JSON)</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className={`rounded-2xl ${cat.bg} border border-[#493747]/10 p-4 flex items-center justify-between gap-3`}
            >
              <div>
                <div className="text-sm font-medium text-[#493747]">{cat.label}</div>
                <div className="text-xs text-[#6E5B6B] tabular-nums mt-0.5">
                  {cat.count} {cat.count === 1 ? 'record' : 'records'} stored
                </div>
              </div>
              <button
                type="button"
                disabled={cat.count === 0}
                onClick={() => setConfirmAction(cat.id)}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white/90 border border-[#493747]/12 text-xs font-medium text-[#843043] hover:bg-[#FCEBEF] disabled:opacity-40 flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-[#493747]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-2.5 text-xs text-[#6E5B6B]">
            <ShieldCheck className="w-4 h-4 text-[#5A7A63] shrink-0 mt-0.5" />
            <span>
              No diary text or cycle history is ever sent to analytics, advertising, or third-party
              social feeds.
            </span>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmAction('all')}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-[#9E3D52]/30 bg-[#FCEBEF] text-xs font-medium text-[#843043] hover:bg-[#f9dce3]"
            >
              Delete all personal data
            </button>
            {usageMode === 'authenticated' && (
              <button
                type="button"
                onClick={() => setConfirmAction('account')}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#9E3D52] text-xs font-medium text-white hover:bg-[#843043]"
              >
                Delete account data & sign out
              </button>
            )}
          </div>
        </div>
      </section>

      <ConfirmationDialog
        open={confirmAction !== null}
        title={confirmCopy.title}
        description={confirmCopy.desc}
        confirmLabel={confirmCopy.label}
        destructive
        onConfirm={() => {
          const action = confirmAction;
          setConfirmAction(null);
          if (action === 'account') {
            void onDeleteAccount();
          } else if (action) {
            void onDeleteCategory(action);
          }
        }}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
};
