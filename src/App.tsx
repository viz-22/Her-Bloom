import { useCallback, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import type {
  AppRoute,
  DailyFlowOption,
  FlowIntensity,
  HerBloomStoreData,
  MusicTrack,
  SleepQuality,
  SymptomItem,
  ToastItem,
  UsageMode,
  UserPreferences,
} from './types/wellness';
import { isSupabaseConfigured, supabase } from './services/supabaseClient';
import {
  clearGuestData,
  cloudDeleteAllUserData,
  cloudDeleteCategory,
  cloudDeleteJournal,
  cloudDeleteMoodByDate,
  cloudDeletePeriod,
  cloudDeleteSymptomByDate,
  cloudUpsertJournal,
  cloudUpsertMood,
  cloudUpsertPeriod,
  cloudUpsertSymptom,
  createEmptyStoreData,
  exportStoreDataToJson,
  generateUuid,
  hasGuestPersonalData,
  loadCloudData,
  loadGuestData,
  migrateGuestDataToCloud,
  saveGuestData,
  syncCloudData,
} from './services/storageService';
import { soundEngine } from './utils/soundEngine';
import { AppLayout } from './components/layout/AppLayout';
import { HomeDashboard } from './components/home/HomeDashboard';
import { CycleCalendar } from './components/cycle/CycleCalendar';
import { JournalEditor } from './components/journal/JournalEditor';
import { RelaxationStudio } from './components/relax/RelaxationStudio';
import { SurpriseCard } from './components/surprises/SurpriseCard';
import { WellnessEducation } from './components/wellness/WellnessEducation';
import { PrivacyCenter } from './components/settings/PrivacyCenter';
import { SettingsPage } from './components/settings/SettingsPage';
import { AuthModal } from './components/ui/AuthModal';
import { ToastNotification } from './components/ui/ToastNotification';
import { PeriodEntryForm } from './components/cycle/PeriodEntryForm';
import { getTodayIsoDate } from './utils/cycleMath';

export default function App() {
  const [activeRoute, setActiveRoute] = useState<AppRoute>('home');
  const [journalInitialDate, setJournalInitialDate] = useState<string | undefined>(undefined);

  const [user, setUser] = useState<User | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingMigrateGuest, setPendingMigrateGuest] = useState(false);
  const [loadingCloud, setLoadingCloud] = useState(false);

  const [data, setData] = useState<HerBloomStoreData>(() => loadGuestData());
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [quickPeriodModalOpen, setQuickPeriodModalOpen] = useState(false);

  // Persistent Audio Player State
  const [activeTrack, setActiveTrack] = useState<MusicTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [volume, setVolume] = useState(0.55);
  const [sleepTimerMinutes, setSleepTimerMinutes] = useState<number | null>(null);
  const [sleepRemainingSec, setSleepRemainingSec] = useState<number | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);

  // OS reduced-motion preference
  const [osReducedMotion, setOsReducedMotion] = useState(false);

  const usageMode: UsageMode = user ? 'authenticated' : 'guest';

  const addToast = useCallback(
    (message: string, tone: ToastItem['tone'] = 'success') => {
      const id = generateUuid();
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  // Sync guest data whenever in guest mode
  useEffect(() => {
    if (!user) {
      saveGuestData(data);
    }
  }, [data, user]);

  // Listen to OS reduced motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setOsReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setOsReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Listen to Supabase session changes if configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    supabase.auth.getSession().then(({ data: sessionData }) => {
      setUser(sessionData.session?.user ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  // Load cloud data when authenticated user changes
  useEffect(() => {
    if (!user) {
      setData(loadGuestData());
      return;
    }

    let cancelled = false;
    setLoadingCloud(true);

    (async () => {
      try {
        if (pendingMigrateGuest) {
          const guestSnapshot = loadGuestData();
          await migrateGuestDataToCloud(user.id, guestSnapshot);
          clearGuestData();
          setPendingMigrateGuest(false);
        }
        const cloud = await loadCloudData(user.id);
        if (!cancelled) {
          setData(cloud);
        }
      } catch (err) {
        if (!cancelled) {
          addToast(
            err instanceof Error ? err.message : 'Could not load cloud account data.',
            'error'
          );
        }
      } finally {
        if (!cancelled) setLoadingCloud(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user, pendingMigrateGuest, addToast]);

  // Audio playback clock & sleep timer
  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
      setSleepRemainingSec((rem) => {
        if (rem === null) return null;
        if (rem <= 1) {
          soundEngine.stop();
          setIsPlaying(false);
          setSleepTimerMinutes(null);
          return null;
        }
        return rem - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  useEffect(() => {
    return () => {
      soundEngine.stop();
    };
  }, []);

  // Audio handlers
  const handleSelectTrack = (track: MusicTrack) => {
    setAudioError(null);
    soundEngine.setVolume(volume);
    const ok = soundEngine.start(track.preset);
    if (!ok) {
      setAudioError('Audio could not be started in this browser. Try clicking play again.');
      return;
    }
    setActiveTrack(track);
    setElapsedSeconds(0);
    setIsPlaying(true);
  };

  const handleTogglePlay = () => {
    if (!activeTrack) return;
    setAudioError(null);
    if (isPlaying) {
      soundEngine.stop();
      setIsPlaying(false);
    } else {
      soundEngine.setVolume(volume);
      const ok = soundEngine.start(activeTrack.preset);
      if (!ok) {
        setAudioError('Unable to resume audio playback.');
        return;
      }
      setIsPlaying(true);
    }
  };

  const handleVolumeChange = (val: number) => {
    setVolume(val);
    soundEngine.setVolume(val);
  };

  const handleSleepTimerChange = (minutes: number | null) => {
    setSleepTimerMinutes(minutes);
    setSleepRemainingSec(minutes !== null ? minutes * 60 : null);
  };

  const handleStopAudio = () => {
    soundEngine.stop();
    setIsPlaying(false);
    setActiveTrack(null);
    setElapsedSeconds(0);
    setSleepTimerMinutes(null);
    setSleepRemainingSec(null);
  };

  // Period CRUD
  const handleSavePeriod = async (input: {
    id?: string;
    startDate: string;
    endDate: string | null;
    flowIntensity: FlowIntensity;
    spotting: boolean;
    notes: string;
  }) => {
    const now = new Date().toISOString();
    const existing = input.id ? data.periodRecords.find((p) => p.id === input.id) : undefined;
    const record = {
      id: existing?.id ?? generateUuid(),
      startDate: input.startDate,
      endDate: input.endDate,
      flowIntensity: input.flowIntensity,
      spotting: input.spotting,
      notes: input.notes,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    try {
      if (user) await cloudUpsertPeriod(user.id, record);
      setData((prev) => ({
        ...prev,
        periodRecords: existing
          ? prev.periodRecords.map((p) => (p.id === record.id ? record : p))
          : [...prev.periodRecords, record],
      }));
      addToast(existing ? 'Period record updated.' : 'Period record saved.');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to save period.', 'error');
    }
  };

  const handleDeletePeriod = async (id: string) => {
    try {
      if (user) await cloudDeletePeriod(user.id, id);
      setData((prev) => ({
        ...prev,
        periodRecords: prev.periodRecords.filter((p) => p.id !== id),
      }));
      addToast('Period record deleted.', 'info');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to delete period.', 'error');
    }
  };

  // Symptom CRUD
  const handleSaveSymptom = async (input: {
    date: string;
    dailyFlow: DailyFlowOption;
    symptoms: SymptomItem[];
    note: string;
  }) => {
    const existing = data.symptomRecords.find((s) => s.date === input.date);
    const record = {
      id: existing?.id ?? generateUuid(),
      date: input.date,
      dailyFlow: input.dailyFlow,
      symptoms: input.symptoms,
      note: input.note,
      updatedAt: new Date().toISOString(),
    };
    try {
      if (user) await cloudUpsertSymptom(user.id, record);
      setData((prev) => ({
        ...prev,
        symptomRecords: existing
          ? prev.symptomRecords.map((s) => (s.date === input.date ? record : s))
          : [...prev.symptomRecords, record],
      }));
      addToast('Symptoms & flow saved.');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to save symptoms.', 'error');
    }
  };

  const handleDeleteSymptom = async (date: string) => {
    try {
      if (user) await cloudDeleteSymptomByDate(user.id, date);
      setData((prev) => ({
        ...prev,
        symptomRecords: prev.symptomRecords.filter((s) => s.date !== date),
      }));
      addToast('Symptom log cleared.', 'info');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to clear symptoms.', 'error');
    }
  };

  // Mood CRUD
  const handleSaveMood = async (input: {
    date: string;
    moods: string[];
    energyLevel?: number;
    sleepQuality?: SleepQuality;
    note: string;
  }) => {
    const existing = data.moodRecords.find((m) => m.date === input.date);
    const record = {
      id: existing?.id ?? generateUuid(),
      date: input.date,
      moods: input.moods,
      energyLevel: input.energyLevel,
      sleepQuality: input.sleepQuality,
      note: input.note,
      updatedAt: new Date().toISOString(),
    };
    try {
      if (user) await cloudUpsertMood(user.id, record);
      setData((prev) => ({
        ...prev,
        moodRecords: existing
          ? prev.moodRecords.map((m) => (m.date === input.date ? record : m))
          : [...prev.moodRecords, record],
      }));
      addToast('Mood check-in saved.');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to save mood.', 'error');
    }
  };

  const handleQuickSaveEnergyOrSleep = (
    date: string,
    field: 'energyLevel' | 'sleepQuality',
    value: number | string
  ) => {
    const existing = data.moodRecords.find((m) => m.date === date);
    const nextVal =
      existing && existing[field] === value ? undefined : value;

    void handleSaveMood({
      date,
      moods: existing?.moods ?? [],
      energyLevel: field === 'energyLevel' ? (nextVal as number | undefined) : existing?.energyLevel,
      sleepQuality:
        field === 'sleepQuality' ? (nextVal as SleepQuality | undefined) : existing?.sleepQuality,
      note: existing?.note ?? '',
    });
  };

  const handleDeleteMood = async (date: string) => {
    try {
      if (user) await cloudDeleteMoodByDate(user.id, date);
      setData((prev) => ({
        ...prev,
        moodRecords: prev.moodRecords.filter((m) => m.date !== date),
      }));
      addToast('Mood check-in cleared.', 'info');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to clear mood.', 'error');
    }
  };

  // Journal CRUD
  const handleSaveJournal = async (input: {
    id?: string;
    date: string;
    title: string;
    content: string;
    mood?: string;
    promptUsed?: string;
  }): Promise<boolean> => {
    const now = new Date().toISOString();
    const existing = input.id ? data.journalEntries.find((j) => j.id === input.id) : undefined;
    const entry = {
      id: existing?.id ?? generateUuid(),
      date: input.date,
      title: input.title,
      content: input.content,
      mood: input.mood,
      promptUsed: input.promptUsed,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    try {
      if (user) await cloudUpsertJournal(user.id, entry);
      setData((prev) => ({
        ...prev,
        journalEntries: existing
          ? prev.journalEntries.map((j) => (j.id === entry.id ? entry : j))
          : [entry, ...prev.journalEntries],
      }));
      addToast(existing ? 'Journal entry updated.' : 'Journal entry saved.');
      return true;
    } catch {
      return false;
    }
  };

  const handleDeleteJournal = async (id: string) => {
    try {
      if (user) await cloudDeleteJournal(user.id, id);
      setData((prev) => ({
        ...prev,
        journalEntries: prev.journalEntries.filter((j) => j.id !== id),
      }));
      addToast('Journal entry deleted.', 'info');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to delete entry.', 'error');
    }
  };

  // Favorites, Self-care, Personal Messages, Preferences
  const toggleFavoriteTrack = async (trackId: string) => {
    const exists = data.favoriteTrackIds.includes(trackId);
    if (user && supabase) {
      if (exists) {
        await supabase.from('favorite_music').delete().eq('user_id', user.id).eq('track_id', trackId);
      } else {
        await supabase.from('favorite_music').insert({ user_id: user.id, track_id: trackId });
      }
    }
    setData((prev) => ({
      ...prev,
      favoriteTrackIds: exists
        ? prev.favoriteTrackIds.filter((id) => id !== trackId)
        : [...prev.favoriteTrackIds, trackId],
    }));
  };

  const toggleFavoriteAffirmation = async (affId: string) => {
    const exists = data.favoriteAffirmationIds.includes(affId);
    if (user && supabase) {
      if (exists) {
        await supabase
          .from('favorite_affirmations')
          .delete()
          .eq('user_id', user.id)
          .eq('affirmation_id', affId);
      } else {
        await supabase
          .from('favorite_affirmations')
          .insert({ user_id: user.id, affirmation_id: affId });
      }
    }
    setData((prev) => ({
      ...prev,
      favoriteAffirmationIds: exists
        ? prev.favoriteAffirmationIds.filter((id) => id !== affId)
        : [...prev.favoriteAffirmationIds, affId],
    }));
  };

  const handleToggleSelfCare = async (id: string, todayIso: string) => {
    const nextList = data.selfCareActivities.map((item) =>
      item.id === id
        ? { ...item, completedDate: item.completedDate === todayIso ? null : todayIso }
        : item
    );
    setData((prev) => ({ ...prev, selfCareActivities: nextList }));
    if (user && supabase) {
      const updated = nextList.find((i) => i.id === id);
      if (updated) {
        await supabase.from('self_care_activities').upsert({
          id: updated.id,
          user_id: user.id,
          label: updated.label,
          completed_today: updated.completedDate === todayIso,
          last_completed_date: updated.completedDate,
          is_custom: updated.isCustom,
        });
      }
    }
  };

  const handleAddSelfCare = async (label: string) => {
    const item = {
      id: generateUuid(),
      label,
      completedDate: null,
      isCustom: true,
    };
    setData((prev) => ({
      ...prev,
      selfCareActivities: [...prev.selfCareActivities, item],
    }));
    if (user && supabase) {
      await supabase.from('self_care_activities').insert({
        id: item.id,
        user_id: user.id,
        label: item.label,
        completed_today: false,
        is_custom: true,
      });
    }
    addToast('Self-care activity added.');
  };

  const handleRemoveSelfCare = async (id: string) => {
    setData((prev) => ({
      ...prev,
      selfCareActivities: prev.selfCareActivities.filter((i) => i.id !== id),
    }));
    if (user && supabase) {
      await supabase.from('self_care_activities').delete().eq('id', id).eq('user_id', user.id);
    }
  };

  const handleAddPersonalMessage = async (text: string) => {
    const now = new Date().toISOString();
    const msg = {
      id: generateUuid(),
      text,
      isFavorite: false,
      createdAt: now,
      updatedAt: now,
    };
    setData((prev) => ({
      ...prev,
      personalMessages: [msg, ...prev.personalMessages],
    }));
    if (user && supabase) {
      await supabase.from('personal_messages').insert({
        id: msg.id,
        user_id: user.id,
        text: msg.text,
        is_favorite: false,
        created_at: msg.createdAt,
        updated_at: msg.updatedAt,
      });
    }
    addToast('Personal note saved.');
  };

  const handleUpdatePersonalMessage = async (id: string, text: string) => {
    const updatedAt = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      personalMessages: prev.personalMessages.map((m) =>
        m.id === id ? { ...m, text, updatedAt } : m
      ),
    }));
    if (user && supabase) {
      await supabase
        .from('personal_messages')
        .update({ text, updated_at: updatedAt })
        .eq('id', id)
        .eq('user_id', user.id);
    }
    addToast('Personal note updated.');
  };

  const handleToggleFavoriteMessage = async (id: string) => {
    const target = data.personalMessages.find((m) => m.id === id);
    if (!target) return;
    const nextFav = !target.isFavorite;
    setData((prev) => ({
      ...prev,
      personalMessages: prev.personalMessages.map((m) =>
        m.id === id ? { ...m, isFavorite: nextFav } : m
      ),
    }));
    if (user && supabase) {
      await supabase
        .from('personal_messages')
        .update({ is_favorite: nextFav })
        .eq('id', id)
        .eq('user_id', user.id);
    }
  };

  const handleDeletePersonalMessage = async (id: string) => {
    setData((prev) => ({
      ...prev,
      personalMessages: prev.personalMessages.filter((m) => m.id !== id),
    }));
    if (user && supabase) {
      await supabase.from('personal_messages').delete().eq('id', id).eq('user_id', user.id);
    }
    addToast('Personal note removed.', 'info');
  };

  const handleUpdatePreferences = (partial: Partial<UserPreferences>) => {
    const nextData: HerBloomStoreData = {
      ...data,
      preferences: { ...data.preferences, ...partial },
    };
    setData(nextData);
    if (user) {
      void syncCloudData(user.id, nextData);
    }
  };

  // Export & Privacy Deletion
  const triggerJsonDownload = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportAll = () => {
    const json = exportStoreDataToJson(data, usageMode);
    triggerJsonDownload(`herbloom-wellness-export-${getTodayIsoDate()}.json`, json);
    addToast('Personal data exported.');
  };

  const handleExportJournal = () => {
    const json = JSON.stringify(
      {
        exportedFrom: 'HerBloom Private Journal',
        exportedAt: new Date().toISOString(),
        entries: data.journalEntries,
      },
      null,
      2
    );
    triggerJsonDownload(`herbloom-journal-${getTodayIsoDate()}.json`, json);
    addToast('Journal entries exported.');
  };

  const handleDeleteCategory = async (
    category: 'periods' | 'moods' | 'symptoms' | 'journal' | 'all'
  ) => {
    try {
      if (category === 'periods') {
        if (user) await cloudDeleteCategory(user.id, 'period_records');
        setData((prev) => ({ ...prev, periodRecords: [] }));
        addToast('All period records deleted.', 'info');
      } else if (category === 'symptoms') {
        if (user) await cloudDeleteCategory(user.id, 'symptom_records');
        setData((prev) => ({ ...prev, symptomRecords: [] }));
        addToast('All symptom records deleted.', 'info');
      } else if (category === 'moods') {
        if (user) await cloudDeleteCategory(user.id, 'daily_moods');
        setData((prev) => ({ ...prev, moodRecords: [] }));
        addToast('All mood records deleted.', 'info');
      } else if (category === 'journal') {
        if (user) await cloudDeleteCategory(user.id, 'journal_entries');
        setData((prev) => ({ ...prev, journalEntries: [] }));
        addToast('All journal entries deleted.', 'info');
      } else {
        if (user) {
          await cloudDeleteAllUserData(user.id);
        } else {
          clearGuestData();
        }
        setData(createEmptyStoreData());
        addToast('All personal data deleted.', 'info');
      }
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to delete records.', 'error');
    }
  };

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    addToast('Signed out. Switched to Local Guest Mode.', 'info');
  };

  const handleDeleteAccount = async () => {
    if (user) {
      await cloudDeleteAllUserData(user.id);
      if (supabase) await supabase.auth.signOut();
      setUser(null);
    }
    clearGuestData();
    setData(createEmptyStoreData());
    addToast('All personal account data deleted and signed out.', 'info');
  };

  const reducedMotion = osReducedMotion || data.preferences.reducedMotionOverride;

  return (
    <>
      <AppLayout
        activeRoute={activeRoute}
        onNavigate={(route) => {
          if (route !== 'journal') setJournalInitialDate(undefined);
          setActiveRoute(route);
        }}
        usageMode={usageMode}
        userEmail={user?.email ?? null}
        themeAccent={data.preferences.themeAccent}
        onOpenAuth={() => setAuthModalOpen(true)}
        onSignOut={() => void handleSignOut()}
        activeTrack={activeTrack}
        isPlaying={isPlaying}
        elapsedSeconds={elapsedSeconds}
        volume={volume}
        sleepTimerMinutes={sleepTimerMinutes}
        onTogglePlay={handleTogglePlay}
        onVolumeChange={handleVolumeChange}
        onStopAudio={handleStopAudio}
      >
        {loadingCloud ? (
          <div className="rounded-3xl bg-white border border-[#493747]/10 p-8 text-center space-y-2">
            <div className="font-display text-xl text-[#493747]">
              Loading your private space...
            </div>
            <p className="text-sm text-[#6E5B6B]">Syncing your personal records securely.</p>
          </div>
        ) : (
          <>
            {data.preferences.gentleReminders && activeRoute === 'home' && (
              <div className="mb-6 rounded-2xl bg-[#E8F2EB]/70 border border-[#493747]/10 px-4 py-3 text-xs text-[#2F4F3B] flex items-center justify-between gap-3">
                <span>
                  Gentle check-in: log a thought, check a self-care step, or simply rest—no
                  pressure.
                </span>
                <button
                  type="button"
                  onClick={() => handleUpdatePreferences({ gentleReminders: false })}
                  className="text-xs font-medium underline shrink-0"
                >
                  Hide
                </button>
              </div>
            )}

            {activeRoute === 'home' && (
              <HomeDashboard
                periodRecords={data.periodRecords}
                symptomRecords={data.symptomRecords}
                moodRecords={data.moodRecords}
                preferences={data.preferences}
                onNavigate={setActiveRoute}
                onQuickRecordPeriod={() => setQuickPeriodModalOpen(true)}
                onQuickSaveEnergyOrSleep={handleQuickSaveEnergyOrSleep}
              />
            )}

            {activeRoute === 'cycle' && (
              <CycleCalendar
                periodRecords={data.periodRecords}
                symptomRecords={data.symptomRecords}
                moodRecords={data.moodRecords}
                journalEntries={data.journalEntries}
                preferences={data.preferences}
                onSavePeriod={(input) => void handleSavePeriod(input)}
                onDeletePeriod={(id) => void handleDeletePeriod(id)}
                onSaveSymptom={(input) => void handleSaveSymptom(input)}
                onDeleteSymptom={(date) => void handleDeleteSymptom(date)}
                onSaveMood={(input) => void handleSaveMood(input)}
                onDeleteMood={(date) => void handleDeleteMood(date)}
                onOpenJournalForDate={(date) => {
                  setJournalInitialDate(date);
                  setActiveRoute('journal');
                }}
              />
            )}

            {activeRoute === 'journal' && (
              <JournalEditor
                entries={data.journalEntries}
                initialDate={journalInitialDate}
                onSaveEntry={handleSaveJournal}
                onDeleteEntry={handleDeleteJournal}
                onExportJournal={handleExportJournal}
              />
            )}

            {activeRoute === 'relax' && (
              <RelaxationStudio
                activeTrack={activeTrack}
                isPlaying={isPlaying}
                elapsedSeconds={elapsedSeconds}
                volume={volume}
                sleepTimerMinutes={sleepTimerMinutes}
                favoriteTrackIds={data.favoriteTrackIds}
                audioError={audioError}
                reducedMotion={reducedMotion}
                onSelectTrack={handleSelectTrack}
                onTogglePlay={handleTogglePlay}
                onVolumeChange={handleVolumeChange}
                onSleepTimerChange={handleSleepTimerChange}
                onToggleFavorite={(id) => void toggleFavoriteTrack(id)}
              />
            )}

            {activeRoute === 'surprises' && (
              <SurpriseCard
                favoriteAffirmationIds={data.favoriteAffirmationIds}
                personalMessages={data.personalMessages}
                onToggleFavoriteAffirmation={(id) => void toggleFavoriteAffirmation(id)}
                onAddPersonalMessage={(txt) => void handleAddPersonalMessage(txt)}
                onUpdatePersonalMessage={(id, txt) => void handleUpdatePersonalMessage(id, txt)}
                onToggleFavoriteMessage={(id) => void handleToggleFavoriteMessage(id)}
                onDeletePersonalMessage={(id) => void handleDeletePersonalMessage(id)}
                onNavigateToRelax={() => setActiveRoute('relax')}
              />
            )}

            {activeRoute === 'wellness' && (
              <WellnessEducation
                activities={data.selfCareActivities}
                onToggleActivity={(id, todayIso) => void handleToggleSelfCare(id, todayIso)}
                onAddActivity={(lbl) => void handleAddSelfCare(lbl)}
                onRemoveActivity={(id) => void handleRemoveSelfCare(id)}
              />
            )}

            {activeRoute === 'privacy' && (
              <PrivacyCenter
                data={data}
                usageMode={usageMode}
                userEmail={user?.email ?? null}
                isSupabaseConfigured={isSupabaseConfigured}
                onExportAll={handleExportAll}
                onDeleteCategory={handleDeleteCategory}
                onDeleteAccount={handleDeleteAccount}
                onOpenAuth={() => setAuthModalOpen(true)}
                onSignOut={() => void handleSignOut()}
              />
            )}

            {activeRoute === 'settings' && (
              <SettingsPage
                preferences={data.preferences}
                onUpdatePreferences={handleUpdatePreferences}
                onOpenPrivacy={() => setActiveRoute('privacy')}
              />
            )}
          </>
        )}
      </AppLayout>

      {quickPeriodModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#493747]/35 backdrop-blur-xs p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Quick record period"
        >
          <div className="w-full max-w-xl my-auto">
            <PeriodEntryForm
              existingRecords={data.periodRecords}
              defaultStartDate={getTodayIsoDate()}
              onSave={(input) => {
                void handleSavePeriod(input);
                setQuickPeriodModalOpen(false);
              }}
              onCancel={() => setQuickPeriodModalOpen(false)}
            />
          </div>
        </div>
      )}

      <AuthModal
        open={authModalOpen}
        hasGuestData={hasGuestPersonalData(data)}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={(migrate) => {
          setPendingMigrateGuest(migrate);
          addToast('Signed in privately.');
        }}
      />

      <ToastNotification
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </>
  );
}
