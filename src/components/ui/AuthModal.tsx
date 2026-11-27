import React, { useState } from 'react';
import { X, Lock, ShieldCheck, Cloud, HardDrive } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../../services/supabaseClient';

interface AuthModalProps {
  open: boolean;
  hasGuestData: boolean;
  onClose: () => void;
  onAuthSuccess: (migrateGuest: boolean) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  hasGuestData,
  onClose,
  onAuthSuccess,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [migrateGuest, setMigrateGuest] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!isSupabaseConfigured || !supabase) {
      setErrorMsg(
        'Cloud account sign-in is not yet connected in this environment. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable private cloud sync.'
      );
      return;
    }

    if (!email.trim() || password.length < 6) {
      setErrorMsg('Please enter a valid email address and a password of at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        if (data.session) {
          onAuthSuccess(migrateGuest);
          onClose();
        } else {
          setInfoMsg(
            'Account created. Please check your email inbox to confirm your address before signing in.'
          );
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        onAuthSuccess(migrateGuest);
        onClose();
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to complete authentication.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#493747]/35 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hb-auth-title"
    >
      <div className="w-full max-w-md rounded-3xl bg-[#FFF9F1] border border-[#493747]/15 p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="hb-auth-title" className="font-display text-2xl font-medium text-[#493747]">
              {mode === 'signin' ? 'Sign in to HerBloom' : 'Create your private space'}
            </h2>
            <p className="mt-1 text-sm text-[#6E5B6B]">
              {isSupabaseConfigured
                ? 'Sync your cycle, moods, and journal privately to your account.'
                : 'Currently running in Local Guest Mode on this device.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="min-h-[40px] min-w-[40px] -mr-2 -mt-2 flex items-center justify-center rounded-xl text-[#6E5B6B] hover:bg-[#F4DCE7]/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!isSupabaseConfigured ? (
          <div className="mt-5 rounded-2xl bg-[#EDE8FA] border border-[#493747]/10 p-4 space-y-3 text-sm text-[#493747]">
            <div className="flex items-center gap-2 font-medium">
              <HardDrive className="w-4 h-4 text-[#7A4B6A]" />
              <span>Supabase Cloud Sync Not Configured Yet</span>
            </div>
            <p className="text-[#6E5B6B] leading-relaxed">
              This preview environment does not have Supabase project keys configured yet, so cloud
              accounts are unavailable right now. Your entries remain safely saved in this browser
              in <strong>Local Guest Mode</strong>, and you can export or delete them anytime in
              the Privacy Center.
            </p>
            <p className="text-xs text-[#6E5B6B]">
              To enable Supabase authentication and Row Level Security sync, add{' '}
              <code className="bg-white/70 px-1.5 py-0.5 rounded">VITE_SUPABASE_URL</code> and{' '}
              <code className="bg-white/70 px-1.5 py-0.5 rounded">VITE_SUPABASE_ANON_KEY</code>{' '}
              and run <code className="bg-white/70 px-1.5 py-0.5 rounded">supabase/schema.sql</code>.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[44px] rounded-xl bg-[#7A4B6A] text-white text-sm font-medium hover:bg-[#643B56] transition-colors"
            >
              Continue in Local Guest Mode
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="flex rounded-xl bg-[#F4DCE7]/60 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setErrorMsg(null);
                }}
                className={`flex-1 min-h-[40px] rounded-lg text-sm font-medium transition-colors ${
                  mode === 'signin'
                    ? 'bg-white text-[#493747] shadow-xs'
                    : 'text-[#6E5B6B] hover:text-[#493747]'
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setErrorMsg(null);
                }}
                className={`flex-1 min-h-[40px] rounded-lg text-sm font-medium transition-colors ${
                  mode === 'signup'
                    ? 'bg-white text-[#493747] shadow-xs'
                    : 'text-[#6E5B6B] hover:text-[#493747]'
                }`}
              >
                Create account
              </button>
            </div>

            <div>
              <label htmlFor="hb-auth-email" className="block text-sm font-medium text-[#493747] mb-1">
                Email address
              </label>
              <input
                id="hb-auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full min-h-[44px] rounded-xl border border-[#493747]/15 bg-white px-3.5 text-sm text-[#493747]"
              />
            </div>

            <div>
              <label htmlFor="hb-auth-password" className="block text-sm font-medium text-[#493747] mb-1">
                Password
              </label>
              <input
                id="hb-auth-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full min-h-[44px] rounded-xl border border-[#493747]/15 bg-white px-3.5 text-sm text-[#493747]"
              />
            </div>

            {hasGuestData && (
              <label className="flex items-start gap-2.5 rounded-xl bg-[#E8F2EB] p-3 text-xs text-[#493747] cursor-pointer">
                <input
                  type="checkbox"
                  checked={migrateGuest}
                  onChange={(e) => setMigrateGuest(e.target.checked)}
                  className="mt-0.5 rounded border-[#493747]/30"
                />
                <span>
                  Transfer my current local guest entries (periods, moods, symptoms, and journal
                  notes) into this private account. Nothing transfers unless you check this box.
                </span>
              </label>
            )}

            {errorMsg && (
              <p role="alert" className="rounded-xl bg-[#FCEBEF] px-3.5 py-2.5 text-xs text-[#843043]">
                {errorMsg}
              </p>
            )}
            {infoMsg && (
              <p className="rounded-xl bg-[#E8F2EB] px-3.5 py-2.5 text-xs text-[#2F4F3B]">
                {infoMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] rounded-xl bg-[#7A4B6A] text-white text-sm font-medium hover:bg-[#643B56] disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              <span>
                {loading
                  ? 'Please wait...'
                  : mode === 'signin'
                  ? 'Sign in privately'
                  : 'Create private account'}
              </span>
            </button>

            <div className="flex items-center gap-2 text-xs text-[#6E5B6B] pt-1">
              <ShieldCheck className="w-4 h-4 shrink-0 text-[#5A7A63]" />
              <span>
                Protected with Supabase Row Level Security. Only your signed-in account can read or
                edit your records.
              </span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
