import { AvatarPose, LightingMood } from '../types/game';
import { PrayerCircle } from '../types/circle';

const CIRCLE_KEY = 'aos_private_circle_v1';

export function createLocalCircle(
  code: string,
  label: string,
  hostName: string,
  mood: LightingMood = 'sunset'
): PrayerCircle {
  const cleanCode = code.trim().toUpperCase() || 'STILL-01';
  const circle: PrayerCircle = {
    code: cleanCode,
    label: label.trim() || 'Private Stillness Circle',
    mood,
    sharedIntention: 'Peace and strength for everyone gathered here',
    members: [
      {
        id: `local-${Date.now()}`,
        displayName: hostName.trim() || 'Pilgrim',
        role: 'host',
        pose: 'sitting',
        seatSlot: 0,
        lastActiveAt: Date.now(),
      },
    ],
    updatedAt: Date.now(),
  };
  localStorage.setItem(CIRCLE_KEY, JSON.stringify(circle));
  return circle;
}

export function loadLocalCircle(): PrayerCircle | null {
  try {
    const raw = localStorage.getItem(CIRCLE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PrayerCircle;
  } catch {
    return null;
  }
}

export function updateCircleMemberPose(pose: AvatarPose): PrayerCircle | null {
  const current = loadLocalCircle();
  if (!current || current.members.length === 0) return null;
  const updated: PrayerCircle = {
    ...current,
    updatedAt: Date.now(),
    members: current.members.map((m, idx) =>
      idx === 0 ? { ...m, pose, lastActiveAt: Date.now() } : m
    ),
  };
  localStorage.setItem(CIRCLE_KEY, JSON.stringify(updated));
  return updated;
}

export function updateCircleSharedIntention(sharedIntention: string): PrayerCircle | null {
  const current = loadLocalCircle();
  if (!current) return null;
  const updated: PrayerCircle = {
    ...current,
    sharedIntention: sharedIntention.trim() || 'Peace and quiet grace for everyone gathered here',
    updatedAt: Date.now(),
  };
  localStorage.setItem(CIRCLE_KEY, JSON.stringify(updated));
  return updated;
}

export function leaveLocalCircle(): void {
  localStorage.removeItem(CIRCLE_KEY);
}