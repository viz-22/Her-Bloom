import type { MusicTrack, SelfCareActivity } from '../types/wellness';

export const SYMPTOM_OPTIONS = [
  'Cramps',
  'Headache',
  'Bloating',
  'Back pain',
  'Breast tenderness',
  'Fatigue',
  'Acne',
  'Nausea',
  'Appetite changes',
  'Sleep changes',
  'Other',
] as const;

export const MOOD_OPTIONS = [
  'Happy',
  'Calm',
  'Excited',
  'Sad',
  'Anxious',
  'Frustrated',
  'Irritable',
  'Lonely',
  'Tired',
  'Overwhelmed',
  'Loved',
  'Grateful',
  'Other',
] as const;

export const JOURNAL_PROMPTS = [
  'What is on your mind?',
  'What made you smile today?',
  'What would you like to let go of?',
  'What do you need right now?',
  'Write something just for yourself.',
] as const;

export const DAILY_GENTLE_MESSAGES = [
  'You deserve a little kindness today.',
  'Rest is allowed.',
  "Your feelings are yours. You don't have to explain them.",
  'Take your time. Small, quiet moments still count.',
  'You are allowed to move through today at your own pace.',
  'Nothing about today requires perfection from you.',
] as const;

export interface AffirmationItem {
  id: string;
  text: string;
  category: 'Kindness' | 'Presence' | 'Rest';
}

export const AFFIRMATIONS: AffirmationItem[] = [
  { id: 'aff-1', text: 'I can meet myself with patience today.', category: 'Kindness' },
  { id: 'aff-2', text: 'My body deserves gentle care and attentive listening.', category: 'Presence' },
  { id: 'aff-3', text: 'Pausing to rest is a valid and worthy choice.', category: 'Rest' },
  { id: 'aff-4', text: 'My feelings do not need permission to exist.', category: 'Kindness' },
  { id: 'aff-5', text: 'I am allowed to take things one quiet step at a time.', category: 'Presence' },
  { id: 'aff-6', text: 'I do not have to earn comfort or stillness.', category: 'Rest' },
  { id: 'aff-7', text: 'I can celebrate small moments of relief and joy.', category: 'Kindness' },
  { id: 'aff-8', text: 'Today can be gentle, even if it is busy.', category: 'Presence' },
];

export const LOVE_LETTERS = [
  {
    id: 'letter-1',
    title: 'A quiet reminder',
    body: 'You deserve love and kindness—especially from the voice inside your own mind. Let today feel a little softer around the edges.',
  },
  {
    id: 'letter-2',
    title: 'No perfection required',
    body: "You don't need to be perfect to be wonderful. The small ways you show up for yourself and others already matter.",
  },
  {
    id: 'letter-3',
    title: 'Room to breathe',
    body: 'Your feelings deserve space, whether today feels bright, ordinary, heavy, or calm. Nothing has to be rushed.',
  },
  {
    id: 'letter-4',
    title: 'At your own pace',
    body: 'You are allowed to take things slowly. Warm tea, quiet rooms, and unhurried mornings are yours to claim whenever you can.',
  },
];

export const COMPLIMENTS = [
  'The care you take in noticing how you feel is a quiet kind of wisdom.',
  'There is real grace in how gently you keep going.',
  'Your presence brings warmth into spaces in ways you might not even notice.',
  'Giving yourself five minutes of peace today is a thoughtful gift.',
];

export const DEFAULT_SELF_CARE_ACTIVITIES: SelfCareActivity[] = [
  { id: 'sc-water', label: 'Drink water', completedDate: null, isCustom: false },
  { id: 'sc-break', label: 'Take a break', completedDate: null, isCustom: false },
  { id: 'sc-music', label: 'Listen to calming music', completedDate: null, isCustom: false },
  { id: 'sc-stretch', label: 'Stretch gently', completedDate: null, isCustom: false },
  { id: 'sc-rest', label: 'Rest', completedDate: null, isCustom: false },
  { id: 'sc-shower', label: 'Take a warm shower', completedDate: null, isCustom: false },
  { id: 'sc-journal', label: 'Write in the journal', completedDate: null, isCustom: false },
  { id: 'sc-outside', label: 'Spend time outside', completedDate: null, isCustom: false },
  { id: 'sc-breath', label: 'Practice breathing', completedDate: null, isCustom: false },
  { id: 'sc-joy', label: 'Do something enjoyable', completedDate: null, isCustom: false },
];

export const RELAX_TRACKS: MusicTrack[] = [
  {
    id: 'track-rain-window',
    title: 'Rain on the Glasshouse',
    category: 'Rain sounds',
    durationSeconds: 300,
    description: 'Soft, steady rainfall filtered for warm acoustic comfort.',
    preset: 'rain',
  },
  {
    id: 'track-ocean-tide',
    title: 'Evening Tide Swell',
    category: 'Ocean sounds',
    durationSeconds: 360,
    description: 'Slow, rhythmic coastal waves rising and receding.',
    preset: 'ocean',
  },
  {
    id: 'track-nature-breeze',
    title: 'Meadow Wind & Leaves',
    category: 'Nature sounds',
    durationSeconds: 300,
    description: 'Gentle afternoon air rustling through soft foliage.',
    preset: 'nature',
  },
  {
    id: 'track-soft-piano',
    title: 'Felt Piano in Cream',
    category: 'Soft piano',
    durationSeconds: 240,
    description: 'Warm, unhurried harmonic chords played softly.',
    preset: 'piano',
  },
  {
    id: 'track-instrumental-warmth',
    title: 'Lavender Twilight Strings',
    category: 'Instrumental relaxation',
    durationSeconds: 300,
    description: 'Airy sustained harmonic pads for reading or journaling.',
    preset: 'instrumental',
  },
  {
    id: 'track-sleep-cloud',
    title: 'Velvet Night Ambience',
    category: 'Sleep ambience',
    durationSeconds: 420,
    description: 'Deep, low-frequency pink noise warmth for winding down.',
    preset: 'sleep',
  },
  {
    id: 'track-meditation-bowl',
    title: 'Singing Bowl Stillness',
    category: 'Gentle meditation',
    durationSeconds: 300,
    description: 'Spacious resonant chimes spaced for slow breathing.',
    preset: 'meditation',
  },
];

export interface EducationArticle {
  id: string;
  title: string;
  readTime: string;
  summary: string;
  sections: { heading: string; body: string }[];
}

export const EDUCATION_ARTICLES: EducationArticle[] = [
  {
    id: 'edu-cycle',
    title: 'Understanding the menstrual cycle',
    readTime: '3 min read',
    summary:
      'A clear, respectful overview of the four overlapping phases of the menstrual cycle without one-size-fits-all assumptions.',
    sections: [
      {
        heading: 'How a cycle is counted',
        body: 'Day 1 of a menstrual cycle is the first day of menstrual bleeding (not light spotting). A cycle ends the day before your next period begins.',
      },
      {
        heading: 'The rhythm of phases',
        body: 'Cycles generally move through menstruation, the follicular phase, ovulation, and the luteal phase. How you feel across these phases is deeply individual—some people notice shifts in energy or focus, while others feel fairly steady all month.',
      },
    ],
  },
  {
    id: 'edu-flow',
    title: 'Menstrual flow and spotting',
    readTime: '3 min read',
    summary:
      'Understanding differences between light, medium, and heavy menstrual flow versus mid-cycle spotting.',
    sections: [
      {
        heading: 'Period flow vs. spotting',
        body: 'Menstrual flow usually requires a pad, tampon, cup, or period underwear and lasts several days. Spotting is much lighter—often a few drops—and can occur outside your period for many ordinary reasons.',
      },
      {
        heading: 'When heavy bleeding needs attention',
        body: 'Soaking through one or more pads or tampons every hour for several consecutive hours, passing large clots frequently, or feeling dizzy or unusually short of breath warrants speaking with a qualified healthcare clinician.',
      },
    ],
  },
  {
    id: 'edu-discomfort',
    title: 'Period discomfort and gentle support',
    readTime: '3 min read',
    summary:
      'Practical, non-dismissive information about menstrual cramping and when pain should be evaluated.',
    sections: [
      {
        heading: 'Everyday comfort measures',
        body: 'Mild to moderate cramping during the first day or two of bleeding is common. Warmth (like a heating pad), gentle movement, hydration, and rest can bring comfort for many people.',
      },
      {
        heading: 'Pain is not something you must simply endure',
        body: 'Severe pain that interferes with school, work, sleep, or daily life—or pain that worsens over time—is not something you have to dismiss as "just normal." A doctor or gynecologist can help investigate underlying causes.',
      },
    ],
  },
  {
    id: 'edu-variation',
    title: 'Cycle variation across life',
    readTime: '2 min read',
    summary:
      'Why 28 days is only a textbook average and healthy cycles naturally vary from person to person and month to month.',
    sections: [
      {
        heading: 'Beyond the 28-day myth',
        body: 'Typical adult menstrual cycles commonly range from about 21 to 35 days, and adolescent cycles can vary even more widely. Even a regular cycle often shifts by a few days due to travel, illness, stress, or sleep changes.',
      },
      {
        heading: 'Tracking for self-knowledge',
        body: 'Recording your own start dates helps reveal your personal baseline. Remember that calendar estimates cannot serve as reliable contraception or fertility guarantees.',
      },
    ],
  },
  {
    id: 'edu-symptoms',
    title: 'Tracking symptoms thoughtfully',
    readTime: '2 min read',
    summary:
      'How optional symptom notes can help you spot personal patterns and prepare for medical appointments.',
    sections: [
      {
        heading: 'Observations, not labels',
        body: 'Noting headaches, fatigue, bloating, or mood shifts helps you recognize your own patterns without assuming every feeling is caused by hormones.',
      },
      {
        heading: 'Bringing notes to a visit',
        body: 'If you ever speak with a clinician about pain, irregular bleeding, or fatigue, having dates and severity notes in hand can make the conversation much clearer.',
      },
    ],
  },
  {
    id: 'edu-sleep',
    title: 'Sleep and overall wellbeing',
    readTime: '2 min read',
    summary:
      'Exploring how rest, temperature, and winding down support comfort throughout the month.',
    sections: [
      {
        heading: 'Rest as foundational care',
        body: 'Body temperature and comfort can fluctuate slightly across a cycle. Keeping a cool, dark sleeping space and easing away from bright screens before bed often helps sleep feel steadier.',
      },
    ],
  },
  {
    id: 'edu-hygiene',
    title: 'Menstrual hygiene essentials',
    readTime: '3 min read',
    summary:
      'Clear, practical reminders for safe and comfortable use of period products.',
    sections: [
      {
        heading: 'Changing products regularly',
        body: 'Change pads every 4 to 6 hours (or more often on heavier days), change tampons every 4 to 8 hours using the lowest absorbency needed, and wash menstrual cups according to manufacturer guidance.',
      },
      {
        heading: 'Gentle care',
        body: 'Unscented, breathable products and plain warm water for external washing help avoid irritation.',
      },
    ],
  },
  {
    id: 'edu-medical',
    title: 'When to seek medical help',
    readTime: '3 min read',
    summary:
      'Clear signals that merit checking in with a qualified healthcare professional.',
    sections: [
      {
        heading: 'Signs worth discussing with a clinician',
        body: 'Consider booking a medical visit if periods suddenly stop for 3+ months, bleed for longer than 7–8 days regularly, occur closer together than 21 days or farther apart than 35 days consistently, cause severe pain, or involve bleeding after intercourse or between periods.',
      },
      {
        heading: 'Urgent care signs',
        body: 'Seek prompt medical care for sudden severe pelvic pain, fever with unusual discharge, or heavy bleeding accompanied by faintness or weakness.',
      },
    ],
  },
];
