export type AppRoute =
  | 'home'
  | 'cycle'
  | 'journal'
  | 'relax'
  | 'surprises'
  | 'wellness'
  | 'privacy'
  | 'settings';

export type UsageMode = 'guest' | 'authenticated';

export type FlowIntensity = 'light' | 'medium' | 'heavy' | 'very_heavy';

export type DailyFlowOption = 'none' | 'spotting' | 'light' | 'medium' | 'heavy';

export type SymptomSeverity = 'mild' | 'moderate' | 'severe';

export type SleepQuality = 'restful' | 'okay' | 'light' | 'restless';

export type ThemeAccent = 'blush' | 'lavender' | 'sage' | 'peach';

export interface PeriodRecord {
  id: string;
  startDate: string; // YYYY-MM-DD
  endDate: string | null; // null when ongoing
  flowIntensity: FlowIntensity;
  spotting: boolean;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface SymptomItem {
  name: string;
  severity?: SymptomSeverity;
}

export interface SymptomRecord {
  id: string;
  date: string; // YYYY-MM-DD
  dailyFlow: DailyFlowOption;
  symptoms: SymptomItem[];
  note: string;
  updatedAt: string;
}

export interface DailyMoodRecord {
  id: string;
  date: string; // YYYY-MM-DD
  moods: string[];
  energyLevel?: number; // 1-5
  sleepQuality?: SleepQuality;
  note: string;
  updatedAt: string;
}

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  content: string;
  mood?: string;
  promptUsed?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SelfCareActivity {
  id: string;
  label: string;
  completedDate: string | null; // YYYY-MM-DD if completed for that day
  isCustom: boolean;
}

export interface PersonalMessage {
  id: string;
  text: string;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserPreferences {
  preferredName: string;
  greetingEnabled: boolean;
  customGreeting: string;
  themeAccent: ThemeAccent;
  weekStartsOn: 'sunday' | 'monday';
  showEstimatesOnCalendar: boolean;
  enableMoodTracking: boolean;
  enableSymptomTracking: boolean;
  gentleReminders: boolean;
  reducedMotionOverride: boolean;
}

export interface HerBloomStoreData {
  periodRecords: PeriodRecord[];
  symptomRecords: SymptomRecord[];
  moodRecords: DailyMoodRecord[];
  journalEntries: JournalEntry[];
  favoriteTrackIds: string[];
  favoriteAffirmationIds: string[];
  selfCareActivities: SelfCareActivity[];
  personalMessages: PersonalMessage[];
  preferences: UserPreferences;
}

export type PredictionConfidence = 'none' | 'early' | 'personalized';

export interface CycleSummaryStats {
  totalPeriods: number;
  currentCycleDay: number | null;
  latestPeriod: PeriodRecord | null;
  lastPeriodDuration: number | null;
  averagePeriodDuration: number | null;
  previousCycleLengths: number[];
  averageCycleLength: number | null;
  estimatedNextPeriodStart: string | null;
  estimatedNextPeriodEnd: string | null;
  confidence: PredictionConfidence;
  statusMessage: string;
}

export type MusicCategory =
  | 'Rain sounds'
  | 'Ocean sounds'
  | 'Nature sounds'
  | 'Soft piano'
  | 'Instrumental relaxation'
  | 'Sleep ambience'
  | 'Gentle meditation';

export interface MusicTrack {
  id: string;
  title: string;
  category: MusicCategory;
  durationSeconds: number;
  description: string;
  preset: 'rain' | 'ocean' | 'nature' | 'piano' | 'instrumental' | 'sleep' | 'meditation';
}

export interface ToastItem {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'error';
}
