import { LiturgySession } from '../types/game';

export const LITURGY_SESSIONS: LiturgySession[] = [
  {
    id: 'morning-lauds-01',
    type: 'morning_mass',
    title: 'Morning Lauds',
    subtitle: 'Begin the day in soft light and quiet gratitude',
    recommendedMood: 'morning',
    durationMinutes: 20,
    stages: [
      'Opening bell & calm centering breath',
      'Quiet reading & gentle reflection',
      'Intentions for loved ones & the world',
      'Peaceful blessing for the day ahead',
    ],
  },
  {
    id: 'midday-adoration-02',
    type: 'adoration',
    title: 'Midday Stillness',
    subtitle: 'Uninterrupted silence and contemplative rest',
    recommendedMood: 'sunset',
    durationMinutes: 30,
    stages: [
      'Settling into silence before the altar',
      'Contemplative pause & personal prayer',
      'Silent solidarity with those in need',
      'Closing stillness & thanks',
    ],
  },
  {
    id: 'evening-vespers-03',
    type: 'evening_prayer',
    title: 'Evening Vespers & Beads',
    subtitle: 'Reflect on the day and release lingering tension',
    recommendedMood: 'sunset',
    durationMinutes: 25,
    stages: [
      'Dusk chime & evening reflection',
      'Guided prayer beads & mindful pacing',
      'Remembrance & gentle compassion',
      'Evening prayer of peace',
    ],
  },
  {
    id: 'night-compline-04',
    type: 'night_vigil',
    title: 'Night Vigil & Examination',
    subtitle: 'Candlelit hush, inner review, and restful release',
    recommendedMood: 'night',
    durationMinutes: 15,
    stages: [
      'Night candle glow & slow breathing',
      'Gentle examination of conscience & words',
      'Act of contrition & peaceful rest',
    ],
  },
];
