export interface SacredChantTrack {
  id: string;
  title: string;
  subtitle: string;
  tempoMs: number;
  chords: number[][];
}

export const SACRED_CHANT_TRACKS: SacredChantTrack[] = [
  {
    id: 'chant-lauds',
    title: 'Dawn Antiphon (Kinh Nhạc Sáng)',
    subtitle: 'Gentle fifths & soft fourths for morning stillness',
    tempoMs: 3600,
    chords: [
      [146.83, 220.0, 293.66],
      [164.81, 246.94, 329.63],
      [174.61, 261.63, 349.23],
      [146.83, 220.0, 293.66],
    ],
  },
  {
    id: 'chant-vespers',
    title: 'Evening Kyrie (Kinh Nhạc Chiều)',
    subtitle: 'Slow contemplative cadence at dusk',
    tempoMs: 4200,
    chords: [
      [130.81, 196.0, 261.63],
      [110.0, 164.81, 220.0],
      [146.83, 220.0, 293.66],
      [130.81, 196.0, 246.94],
    ],
  },
  {
    id: 'chant-compline',
    title: 'Night Salve (Kinh Nhạc Đêm Trăng)',
    subtitle: 'Low resonant voices for late-night quietness',
    tempoMs: 4600,
    chords: [
      [110.0, 164.81, 220.0],
      [98.0, 146.83, 196.0],
      [123.47, 185.0, 246.94],
      [110.0, 164.81, 220.0],
    ],
  },
];