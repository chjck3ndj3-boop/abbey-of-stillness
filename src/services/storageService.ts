import { PrayerCandle, RosaryProgress } from '../types/game';

const CANDLES_KEY = 'aos_candles_v1';
const ROSARY_KEY = 'aos_beads_v1';
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

function sanitizeCandleText(input?: string): string {
  if (!input) return '';
  if (/Ãƒ|Ã¢|â€¦|â€œ|â€|Â|Ã°/.test(input)) {
    return 'Peace and quiet grace';
  }
  return input;
}

export function loadActiveCandles(): PrayerCandle[] {
  try {
    const raw = localStorage.getItem(CANDLES_KEY);
    if (!raw) return [];
    const parsed: PrayerCandle[] = JSON.parse(raw);
    const now = Date.now();
    const valid = parsed.filter((c) => c.expiresAt > now);
    localStorage.setItem(CANDLES_KEY, JSON.stringify(valid));
    return valid;
  } catch {
    return [];
  }
}

export function saveCandle(slotIndex: number, intention: string, anonymous: boolean): PrayerCandle[] {
  const current = loadActiveCandles().filter((c) => c.slotIndex !== slotIndex);
  const now = Date.now();
  const nextCandle: PrayerCandle = {
    id: `${now}-${slotIndex}`,
    slotIndex,
    intention: intention.trim() || 'Peace and quiet grace',
    anonymous,
    createdAt: now,
    expiresAt: now + ONE_DAY_MS,
    amenCount: 1,
  };
  const updated = [...current, nextCandle];
  localStorage.setItem(CANDLES_KEY, JSON.stringify(updated));
  return updated;
}

export function loadRosaryProgress(): RosaryProgress {
  try {
    const raw = localStorage.getItem(ROSARY_KEY);
    if (!raw) return { beadsCompleted: 0, rosariesCompleted: 0, lastUpdated: Date.now() };
    return JSON.parse(raw);
  } catch {
    return { beadsCompleted: 0, rosariesCompleted: 0, lastUpdated: Date.now() };
  }
}

export function incrementRosaryBead(): RosaryProgress {
  const prev = loadRosaryProgress();
  const nextBeads = prev.beadsCompleted + 1;
  const completedRosary = nextBeads % 50 === 0 ? 1 : 0;
  const next: RosaryProgress = {
    beadsCompleted: nextBeads,
    rosariesCompleted: prev.rosariesCompleted + completedRosary,
    lastUpdated: Date.now(),
  };
  localStorage.setItem(ROSARY_KEY, JSON.stringify(next));
  return next;
}
