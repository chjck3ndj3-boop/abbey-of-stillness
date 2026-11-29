import { AvatarPose, LightingMood } from './game';

export type CircleMemberRole = 'host' | 'member';

export interface CircleMember {
  id: string;
  displayName: string;
  role: CircleMemberRole;
  pose: AvatarPose;
  seatSlot: number;
  lastActiveAt: number;
}

export interface PrayerCircle {
  code: string;
  label: string;
  mood: LightingMood;
  sharedIntention: string;
  members: CircleMember[];
  updatedAt: number;
}