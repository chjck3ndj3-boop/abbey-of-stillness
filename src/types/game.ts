export type LightingMood = 'morning' | 'sunset' | 'night';

export type AvatarPose = 'idle' | 'walking' | 'sitting' | 'kneeling' | 'confessing';

export type ConfessionalStatus = 'available' | 'in_session' | 'reflection';

export interface ConfessionEntry {
  id: string;
  examinationNote: string;
  actOfContrition: string;
  createdAt: number;
}

export type LiturgyType =
  | 'morning_mass'
  | 'adoration'
  | 'evening_prayer'
  | 'night_vigil';

export interface LiturgySession {
  id: string;
  type: LiturgyType;
  title: string;
  subtitle: string;
  recommendedMood: LightingMood;
  durationMinutes: number;
  stages: string[];
}

export interface PrayerCandle {
  id: string;
  slotIndex: number;
  intention: string;
  anonymous: boolean;
  createdAt: number;
  expiresAt: number;
  amenCount: number;
}

export interface RosaryProgress {
  beadsCompleted: number;
  rosariesCompleted: number;
  lastUpdated: number;
}

export interface AudioSettings {
  organVolume: number;
  rainVolume: number;
  bellVolume: number;
  muted: boolean;
}
