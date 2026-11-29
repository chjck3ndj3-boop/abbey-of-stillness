export type TrackKind = 'chant' | 'hymn';

export interface SacredTrack {
  id: string;
  kind: TrackKind;
  title: string;
  subtitle: string;
  stepMs: number;
  droneHz: number;
  melodyHz: number[];
  harmonyHz: number[];
}

export const SACRED_CHANT_TRACKS: SacredTrack[] = [
  {
    id: 'chant-lauds',
    kind: 'chant',
    title: 'Kinh Nhạc Ban Mai (Dawn Chant)',
    subtitle: 'Chuỗi câu tụng dài mở đầu ngày mới thanh tịnh',
    stepMs: 1450,
    droneHz: 146.83, // D3
    melodyHz: [
      293.66, 329.63, 349.23, 392.0, 440.0, 392.0, 349.23, 329.63,
      293.66, 349.23, 440.0, 523.25, 440.0, 392.0, 349.23, 293.66,
    ],
    harmonyHz: [
      220.0, 220.0, 220.0, 261.63, 293.66, 261.63, 220.0, 220.0,
      196.0, 220.0, 293.66, 349.23, 293.66, 261.63, 220.0, 220.0,
    ],
  },
  {
    id: 'hymn-sanctuary-light',
    kind: 'hymn',
    title: 'Thánh Ca Ánh Sáng Thánh Đường',
    subtitle: 'Hòa âm thánh ca 3 bè ngân vang, êm ái và dạt dào',
    stepMs: 1500,
    droneHz: 130.81, // C3
    melodyHz: [
      261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66, 261.63,
      392.0, 440.0, 523.25, 493.88, 440.0, 392.0, 329.63, 261.63,
    ],
    harmonyHz: [
      196.0, 246.94, 261.63, 293.66, 261.63, 246.94, 196.0, 196.0,
      261.63, 293.66, 329.63, 329.63, 293.66, 261.63, 246.94, 196.0,
    ],
  },
  {
    id: 'hymn-peace-of-evening',
    kind: 'hymn',
    title: 'Thánh Ca Bình An Chiều Tà',
    subtitle: 'Giai điệu thánh ca chậm rãi, ấm áp khi hoàng hôn xuống',
    stepMs: 1650,
    droneHz: 146.83, // D3
    melodyHz: [
      293.66, 369.99, 440.0, 493.88, 440.0, 369.99, 329.63, 293.66,
      329.63, 392.0, 440.0, 369.99, 329.63, 293.66, 246.94, 293.66,
    ],
    harmonyHz: [
      220.0, 246.94, 293.66, 329.63, 293.66, 246.94, 220.0, 220.0,
      220.0, 293.66, 293.66, 246.94, 220.0, 196.0, 185.0, 220.0,
    ],
  },
  {
    id: 'chant-compline',
    kind: 'chant',
    title: 'Kinh Nhạc Đêm Trăng Tĩnh Lặng',
    subtitle: 'Âm vực trầm sâu và ngân vang dài cho giờ nghỉ ngơi đêm khuya',
    stepMs: 1800,
    droneHz: 110.0, // A2
    melodyHz: [
      220.0, 261.63, 293.66, 329.63, 293.66, 261.63, 246.94, 220.0,
      261.63, 329.63, 392.0, 329.63, 293.66, 261.63, 246.94, 220.0,
    ],
    harmonyHz: [
      164.81, 196.0, 220.0, 246.94, 220.0, 196.0, 164.81, 164.81,
      196.0, 220.0, 261.63, 220.0, 196.0, 196.0, 164.81, 164.81,
    ],
  },
];