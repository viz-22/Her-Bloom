import { DEFAULT_SELF_CARE_ACTIVITIES } from '../data/wellnessContent';
import type {
  DailyMoodRecord,
  HerBloomStoreData,
  JournalEntry,
  PeriodRecord,
  PersonalMessage,
  SelfCareActivity,
  SymptomRecord,
  UserPreferences,
} from '../types/wellness';
import { supabase } from './supabaseClient';

const GUEST_STORAGE_KEY = 'herbloom_guest_wellness_v1';

export function createDefaultPreferences(): UserPreferences {
  return {
    preferredName: '',
    greetingEnabled: true,
    customGreeting: 'Hello, beautiful.',
    themeAccent: 'blush',
    weekStartsOn: 'sunday',
    showEstimatesOnCalendar: true,
    enableMoodTracking: true,
    enableSymptomTracking: true,
    gentleReminders: false,
    reducedMotionOverride: false,
  };
}

export function createEmptyStoreData(): HerBloomStoreData {
  return {
    periodRecords: [],
    symptomRecords: [],
    moodRecords: [],
    journalEntries: [],
    favoriteTrackIds: [],
    favoriteAffirmationIds: [],
    selfCareActivities: DEFAULT_SELF_CARE_ACTIVITIES.map((item) => ({ ...item })),
    personalMessages: [],
    preferences: createDefaultPreferences(),
  };
}

export function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function loadGuestData(): HerBloomStoreData {
  try {
    const raw = window.localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return createEmptyStoreData();
    const parsed = JSON.parse(raw) as Partial<HerBloomStoreData>;
    const defaults = createEmptyStoreData();
    return {
      periodRecords: Array.isArray(parsed.periodRecords) ? parsed.periodRecords : [],
      symptomRecords: Array.isArray(parsed.symptomRecords) ? parsed.symptomRecords : [],
      moodRecords: Array.isArray(parsed.moodRecords) ? parsed.moodRecords : [],
      journalEntries: Array.isArray(parsed.journalEntries) ? parsed.journalEntries : [],
      favoriteTrackIds: Array.isArray(parsed.favoriteTrackIds) ? parsed.favoriteTrackIds : [],
      favoriteAffirmationIds: Array.isArray(parsed.favoriteAffirmationIds)
        ? parsed.favoriteAffirmationIds
        : [],
      selfCareActivities:
        Array.isArray(parsed.selfCareActivities) && parsed.selfCareActivities.length > 0
          ? parsed.selfCareActivities
          : defaults.selfCareActivities,
      personalMessages: Array.isArray(parsed.personalMessages) ? parsed.personalMessages : [],
      preferences: {
        ...defaults.preferences,
        ...(parsed.preferences || {}),
      },
    };
  } catch {
    return createEmptyStoreData();
  }
}

export function saveGuestData(data: HerBloomStoreData): void {
  window.localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(data));
}

export function clearGuestData(): void {
  window.localStorage.removeItem(GUEST_STORAGE_KEY);
}

export function hasGuestPersonalData(data: HerBloomStoreData): boolean {
  return (
    data.periodRecords.length > 0 ||
    data.symptomRecords.length > 0 ||
    data.moodRecords.length > 0 ||
    data.journalEntries.length > 0 ||
    data.personalMessages.length > 0
  );
}

export async function loadCloudData(userId: string): Promise<HerBloomStoreData> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const [
    periodsRes,
    symptomsRes,
    moodsRes,
    journalsRes,
    favMusicRes,
    favAffRes,
    selfCareRes,
    messagesRes,
    prefsRes,
    cycleSettingsRes,
  ] = await Promise.all([
    supabase.from('period_records').select('*').eq('user_id', userId),
    supabase.from('symptom_records').select('*').eq('user_id', userId),
    supabase.from('daily_moods').select('*').eq('user_id', userId),
    supabase.from('journal_entries').select('*').eq('user_id', userId),
    supabase.from('favorite_music').select('track_id').eq('user_id', userId),
    supabase.from('favorite_affirmations').select('affirmation_id').eq('user_id', userId),
    supabase.from('self_care_activities').select('*').eq('user_id', userId),
    supabase.from('personal_messages').select('*').eq('user_id', userId),
    supabase.from('user_preferences').select('*').eq('user_id', userId).maybeSingle(),
    supabase.from('cycle_settings').select('*').eq('user_id', userId).maybeSingle(),
  ]);

  const firstError =
    periodsRes.error ||
    symptomsRes.error ||
    moodsRes.error ||
    journalsRes.error ||
    favMusicRes.error ||
    favAffRes.error ||
    selfCareRes.error ||
    messagesRes.error ||
    prefsRes.error ||
    cycleSettingsRes.error;

  if (firstError) {
    throw new Error(firstError.message);
  }

  const defaults = createEmptyStoreData();

  const periodRecords: PeriodRecord[] = (periodsRes.data || []).map((row) => ({
    id: row.id,
    startDate: row.start_date,
    endDate: row.end_date,
    flowIntensity: row.flow_intensity,
    spotting: Boolean(row.spotting),
    notes: row.notes || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));

  const symptomRecords: SymptomRecord[] = (symptomsRes.data || []).map((row) => ({
    id: row.id,
    date: row.log_date,
    dailyFlow: row.daily_flow,
    symptoms: Array.isArray(row.symptoms) ? row.symptoms : [],
    note: row.note || '',
    updatedAt: row.updated_at,
  }));

  const moodRecords: DailyMoodRecord[] = (moodsRes.data || []).map((row) => ({
    id: row.id,
    date: row.log_date,
    moods: Array.isArray(row.moods) ? row.moods : [],
    energyLevel: row.energy_level ?? undefined,
    sleepQuality: row.sleep_quality ?? undefined,
    note: row.note || '',
    updatedAt: row.updated_at,
  }));

  const journalEntries: JournalEntry[] = (journalsRes.data || []).map((row) => ({
    id: row.id,
    date: row.entry_date,
    title: row.title || '',
    content: row.content || '',
    mood: row.mood ?? undefined,
    promptUsed: row.prompt_used ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));

  const selfCareActivities: SelfCareActivity[] =
    selfCareRes.data && selfCareRes.data.length > 0
      ? selfCareRes.data.map((row) => ({
          id: row.id,
          label: row.label,
          completedDate: row.last_completed_date,
          isCustom: Boolean(row.is_custom),
        }))
      : defaults.selfCareActivities;

  const personalMessages: PersonalMessage[] = (messagesRes.data || []).map((row) => ({
    id: row.id,
    text: row.text,
    isFavorite: Boolean(row.is_favorite),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));

  const preferences: UserPreferences = {
    preferredName: prefsRes.data?.preferred_name ?? defaults.preferences.preferredName,
    greetingEnabled: prefsRes.data?.greeting_enabled ?? defaults.preferences.greetingEnabled,
    customGreeting: prefsRes.data?.custom_greeting ?? defaults.preferences.customGreeting,
    themeAccent: prefsRes.data?.theme_accent ?? defaults.preferences.themeAccent,
    enableMoodTracking: prefsRes.data?.enable_mood_tracking ?? defaults.preferences.enableMoodTracking,
    enableSymptomTracking:
      prefsRes.data?.enable_symptom_tracking ?? defaults.preferences.enableSymptomTracking,
    gentleReminders: prefsRes.data?.gentle_reminders ?? defaults.preferences.gentleReminders,
    reducedMotionOverride:
      prefsRes.data?.reduced_motion_override ?? defaults.preferences.reducedMotionOverride,
    weekStartsOn: cycleSettingsRes.data?.week_starts_on ?? defaults.preferences.weekStartsOn,
    showEstimatesOnCalendar:
      cycleSettingsRes.data?.show_estimates ?? defaults.preferences.showEstimatesOnCalendar,
  };

  return {
    periodRecords,
    symptomRecords,
    moodRecords,
    journalEntries,
    favoriteTrackIds: (favMusicRes.data || []).map((r) => r.track_id),
    favoriteAffirmationIds: (favAffRes.data || []).map((r) => r.affirmation_id),
    selfCareActivities,
    personalMessages,
    preferences,
  };
}

export async function syncCloudData(userId: string, data: HerBloomStoreData): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');

  // Replace-safe scoped upserts and deletes per user
  await Promise.all([
    supabase.from('user_preferences').upsert(
      {
        user_id: userId,
        preferred_name: data.preferences.preferredName,
        greeting_enabled: data.preferences.greetingEnabled,
        custom_greeting: data.preferences.customGreeting,
        theme_accent: data.preferences.themeAccent,
        enable_mood_tracking: data.preferences.enableMoodTracking,
        enable_symptom_tracking: data.preferences.enableSymptomTracking,
        gentle_reminders: data.preferences.gentleReminders,
        reduced_motion_override: data.preferences.reducedMotionOverride,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    ),
    supabase.from('cycle_settings').upsert(
      {
        user_id: userId,
        week_starts_on: data.preferences.weekStartsOn,
        show_estimates: data.preferences.showEstimatesOnCalendar,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    ),
  ]);
}

export async function cloudUpsertPeriod(userId: string, record: PeriodRecord): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('period_records').upsert({
    id: record.id,
    user_id: userId,
    start_date: record.startDate,
    end_date: record.endDate,
    flow_intensity: record.flowIntensity,
    spotting: record.spotting,
    notes: record.notes,
    created_at: record.createdAt,
    updated_at: record.updatedAt,
  });
  if (error) throw new Error(error.message);
}

export async function cloudDeletePeriod(userId: string, id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('period_records')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);
  if (error) throw new Error(error.message);
}

export async function cloudUpsertSymptom(userId: string, record: SymptomRecord): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('symptom_records').upsert(
    {
      id: record.id,
      user_id: userId,
      log_date: record.date,
      daily_flow: record.dailyFlow,
      symptoms: record.symptoms,
      note: record.note,
      updated_at: record.updatedAt,
    },
    { onConflict: 'user_id,log_date' }
  );
  if (error) throw new Error(error.message);
}

export async function cloudDeleteSymptomByDate(userId: string, date: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('symptom_records')
    .delete()
    .eq('user_id', userId)
    .eq('log_date', date);
  if (error) throw new Error(error.message);
}

export async function cloudUpsertMood(userId: string, record: DailyMoodRecord): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('daily_moods').upsert(
    {
      id: record.id,
      user_id: userId,
      log_date: record.date,
      moods: record.moods,
      energy_level: record.energyLevel ?? null,
      sleep_quality: record.sleepQuality ?? null,
      note: record.note,
      updated_at: record.updatedAt,
    },
    { onConflict: 'user_id,log_date' }
  );
  if (error) throw new Error(error.message);
}

export async function cloudDeleteMoodByDate(userId: string, date: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('daily_moods')
    .delete()
    .eq('user_id', userId)
    .eq('log_date', date);
  if (error) throw new Error(error.message);
}

export async function cloudUpsertJournal(userId: string, entry: JournalEntry): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('journal_entries').upsert({
    id: entry.id,
    user_id: userId,
    entry_date: entry.date,
    title: entry.title,
    content: entry.content,
    mood: entry.mood ?? null,
    prompt_used: entry.promptUsed ?? null,
    created_at: entry.createdAt,
    updated_at: entry.updatedAt,
  });
  if (error) throw new Error(error.message);
}

export async function cloudDeleteJournal(userId: string, id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('journal_entries')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);
  if (error) throw new Error(error.message);
}

export async function cloudDeleteCategory(
  userId: string,
  table:
    | 'period_records'
    | 'symptom_records'
    | 'daily_moods'
    | 'journal_entries'
    | 'personal_messages'
    | 'self_care_activities'
    | 'favorite_music'
    | 'favorite_affirmations'
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from(table).delete().eq('user_id', userId);
  if (error) throw new Error(error.message);
}

export async function cloudDeleteAllUserData(userId: string): Promise<void> {
  if (!supabase) return;
  await Promise.all([
    cloudDeleteCategory(userId, 'period_records'),
    cloudDeleteCategory(userId, 'symptom_records'),
    cloudDeleteCategory(userId, 'daily_moods'),
    cloudDeleteCategory(userId, 'journal_entries'),
    cloudDeleteCategory(userId, 'personal_messages'),
    cloudDeleteCategory(userId, 'self_care_activities'),
    cloudDeleteCategory(userId, 'favorite_music'),
    cloudDeleteCategory(userId, 'favorite_affirmations'),
  ]);
}

export async function migrateGuestDataToCloud(
  userId: string,
  guestData: HerBloomStoreData
): Promise<void> {
  if (!supabase) return;
  for (const p of guestData.periodRecords) {
    await cloudUpsertPeriod(userId, p);
  }
  for (const s of guestData.symptomRecords) {
    await cloudUpsertSymptom(userId, s);
  }
  for (const m of guestData.moodRecords) {
    await cloudUpsertMood(userId, m);
  }
  for (const j of guestData.journalEntries) {
    await cloudUpsertJournal(userId, j);
  }
  for (const msg of guestData.personalMessages) {
    await supabase.from('personal_messages').upsert({
      id: msg.id,
      user_id: userId,
      text: msg.text,
      is_favorite: msg.isFavorite,
      created_at: msg.createdAt,
      updated_at: msg.updatedAt,
    });
  }
  await syncCloudData(userId, guestData);
}

export function exportStoreDataToJson(
  data: HerBloomStoreData,
  mode: 'guest' | 'authenticated'
): string {
  return JSON.stringify(
    {
      exportedFrom: 'HerBloom',
      exportedAt: new Date().toISOString(),
      storageMode: mode,
      note: 'This file contains your personal HerBloom wellness records.',
      data,
    },
    null,
    2
  );
}
