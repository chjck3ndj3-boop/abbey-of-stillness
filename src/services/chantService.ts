export interface SacredChantTrack {
  id: string;
  title: string;
  subtitle: string;
  stepMs: number;
  droneHz: number;
  melodyHz: number[];
}

export const SACRED_CHANT_TRACKS: SacredChantTrack[] = [
  {
    id: 'chant-lauds',
    title: 'Kinh Nhạc Ban Mai (Dawn Chant)',
    subtitle: 'Giai điệu bình minh thanh tịnh & tiếng ngân trầm',
    stepMs: 1350,
    droneHz: 146.83, // D3
    melodyHz: [293.66, 329.63, 349.23, 392.0, 440.0, 392.0, 349.23, 329.63, 293.66],
  },
  {
    id: 'chant-vespers',
    title: 'Kinh Nhạc Chiều Tà (Evening Kyrie)',
    subtitle: 'Nhịp tụng chậm rãi lúc hoàng hôn',
    stepMs: 1550,
    droneHz: 130.81, // C3
    melodyHz: [261.63, 293.66, 329.63, 349.23, 329.63, 293.66, 261.63, 246.94, 261.63],
  },
  {
    id: 'chant-compline',
    title: 'Kinh Nhạc Đêm Khuya (Night Salve)',
    subtitle: 'Âm vực trầm ấm cho giờ tĩnh nguyện ban đêm',
    stepMs: 1700,
    droneHz: 110.0, // A2
    melodyHz: [220.0, 246.94, 261.63, 293.66, 329.63, 293.66, 261.63, 246.94, 220.0],
  },
];