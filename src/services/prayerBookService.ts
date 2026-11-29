export interface PrayerBookEntry {
  id: string;
  title: string;
  category: 'Morning' | 'Stillness' | 'Evening' | 'Night';
  passage: string;
  prayer: string;
}

export const PRAYER_BOOK_ENTRIES: PrayerBookEntry[] = [
  {
    id: 'book-morning-01',
    title: 'Light in the Quiet Hour',
    category: 'Morning',
    passage: '“Be still, and know that I am God.” — Psalm 46:10',
    prayer:
      'As morning light touches these stones, steady my hurried thoughts. Grant me patience in what I cannot rush, kindness in what I speak, and quiet trust in what unfolds today.',
  },
  {
    id: 'book-stillness-02',
    title: 'Beneath the Cloister Arch',
    category: 'Stillness',
    passage: '“Come to me, all you who are weary and burdened, and I will give you rest.” — Matthew 11:28',
    prayer:
      'I lay down the weight of worry at this threshold. Let the silence around me become space to breathe, listen deeply, and receive unhurried peace.',
  },
  {
    id: 'book-evening-03',
    title: 'Vespers of Gratitude',
    category: 'Evening',
    passage: '“Give thanks in all circumstances.” — 1 Thessalonians 5:18',
    prayer:
      'Gather the fragments of this day—the small mercies, the quiet endurance, and the lessons gently learned. Soften any harshness left behind before dusk deepens.',
  },
  {
    id: 'book-night-04',
    title: 'Candlelit Compline',
    category: 'Night',
    passage: '“In peace I will lie down and sleep, for you alone make me dwell in safety.” — Psalm 4:8',
    prayer:
      'Guard this sanctuary and every restless heart tonight. Keep watch over those I love and those walking in solitude, until morning returns in calm.',
  },
];