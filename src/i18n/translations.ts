export type AppLang = 'en' | 'vi' | 'es' | 'fr';

const LANG_KEY = 'aos_lang_v1';

export const LANG_SPEECH_LOCALE: Record<AppLang, string> = {
  en: 'en-US',
  vi: 'vi-VN',
  es: 'es-ES',
  fr: 'fr-FR',
};

export const LANG_LABELS: Record<AppLang, string> = {
  en: 'EN',
  vi: 'VI',
  es: 'ES',
  fr: 'FR',
};

export function detectInitialLang(): AppLang {
  try {
    const saved = localStorage.getItem(LANG_KEY) as AppLang | null;
    if (saved && ['en', 'vi', 'es', 'fr'].includes(saved)) return saved;
  } catch {
    // Bỏ qua nếu không đọc được storage
  }
  if (typeof navigator !== 'undefined') {
    const nav = navigator.language.toLowerCase();
    if (nav.startsWith('vi')) return 'vi';
    if (nav.startsWith('es')) return 'es';
    if (nav.startsWith('fr')) return 'fr';
  }
  return 'en';
}

export function saveLang(lang: AppLang): void {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // Bỏ qua nếu không lưu được storage
  }
}

export interface UIStrings {
  morning: string;
  dusk: string;
  night: string;
  resetView: string;
  quietMode: string;
  showControls: string;
  walk: string;
  sit: string;
  kneel: string;
  book: string;
  pray: string;
  beads: string;
  sound: string;
  hours: string;
  circle: string;
  close: string;
  hintDefault: string;
  hintWalking: string;
  hintKneeling: string;
  hintNearPew: string;
  hintCameraReset: string;
  hintCandleLit: string;
  hintConfessional: string;
  candleModalTitle: string;
  candlePlaceholder: string;
  cancel: string;
  lightCandle: string;
  activeCandleTitle: string;
  holdInStillness: string;
  confessionalTitle: string;
  storedLocally: string;
  confessionalDesc: string;
  confessionalPlaceholder: string;
  clearNote: string;
  finishStepOut: string;
  prayerBeadsTitle: string;
  beadsQuote: string;
  beadsLabel: string;
  roundsLabel: string;
  nextBead: string;
  bookTitle: string;
  bookSubtitle: string;
  readAloud: string;
  stopReading: string;
  openInPrayerFrame: string;
  frameTitle: string;
  frameHintDefault: string;
  speakPrayer: string;
  stopSpeaking: string;
  listenBack: string;
  stopPlayback: string;
  framePlaceholder: string;
  clear: string;
  holdSilently: string;
  offerWithCandle: string;
  webglFallbackTitle: string;
  webglFallbackDesc: string;
  reloadSanctuary: string;
  // AudioMixer
  ambientBell: string;
  sanctuaryBell: string;
  ringBell: string;
  unmute: string;
  mute: string;
  organPad: string;
  softRain: string;
  // LiturgySchedulePanel
  dailyHours: string;
  leave: string;
  step: string;
  min: string;
  // PrayerCirclePanel
  privateSpaceTitle: string;
  privateSpaceDesc: string;
  circleNamePlaceholder: string;
  roomCode: string;
  yourName: string;
  openPrivateCorner: string;
  gatheredCircle: string;
  you: string;
  sharedCircleIntention: string;
  sharedPrayerPlaceholder: string;
  saveSharedIntention: string;
  code: string;
  moodLabel: string;
}

export const TRANSLATIONS: Record<AppLang, UIStrings> = {
  en: {
    morning: 'Morning',
    dusk: 'Dusk',
    night: 'Night',
    resetView: 'Reset View',
    quietMode: 'Quiet Mode',
    showControls: 'Show Controls',
    walk: 'Walk',
    sit: 'Sit',
    kneel: 'Kneel',
    book: 'Book',
    pray: 'Pray',
    beads: 'Beads',
    sound: 'Sound',
    hours: 'Hours',
    circle: 'Circle',
    close: 'Close',
    hintDefault: 'Drag to look around • Tap any pew to sit • WASD / Pad to walk',
    hintWalking: 'Walking freely in the nave.',
    hintKneeling: 'Kneeling in quiet prayer.',
    hintNearPew: 'Walk closer to a wooden pew or tap a bench directly to sit.',
    hintCameraReset: 'Camera reset to main nave view.',
    hintCandleLit: 'Candle lit for 24 hours. Tap any flame to read an intention.',
    hintConfessional: 'Quiet examination & personal reflection.',
    candleModalTitle: 'Light a Candle (24h)',
    candlePlaceholder: 'Write a short intention (up to 120 chars, or leave blank for silent prayer)...',
    cancel: 'Cancel',
    lightCandle: 'Light Candle',
    activeCandleTitle: 'Active Candle Intention',
    holdInStillness: 'Hold in Stillness',
    confessionalTitle: 'Quiet Examination & Reflection',
    storedLocally: 'Stored locally only',
    confessionalDesc: 'Take a calm moment to reflect inwardly, let go of what weighs on you, and rest in quiet peace.',
    confessionalPlaceholder: 'Private reflection notes (never uploaded to any server)...',
    clearNote: 'Clear Note',
    finishStepOut: 'Finish & Step Out',
    prayerBeadsTitle: 'Prayer Beads',
    beadsQuote: '“May stillness steady the mind and warmth remain in the heart.”',
    beadsLabel: 'Beads',
    roundsLabel: 'Rounds',
    nextBead: 'Next Bead',
    bookTitle: 'Prayer & Scripture Book',
    bookSubtitle: 'Quiet readings for seated or kneeling stillness',
    readAloud: 'Read Aloud',
    stopReading: 'Stop Reading',
    openInPrayerFrame: 'Open in Prayer Frame',
    frameTitle: 'Prayer Frame',
    frameHintDefault: 'Speak gently into your microphone or type your prayer below.',
    speakPrayer: 'Speak Prayer',
    stopSpeaking: 'Stop Speaking',
    listenBack: 'Listen Back',
    stopPlayback: 'Stop Playback',
    framePlaceholder: 'Speak your prayer aloud or write what you wish to hold in stillness...',
    clear: 'Clear',
    holdSilently: 'Hold Silently',
    offerWithCandle: 'Offer with Candle',
    webglFallbackTitle: '3D Sanctuary Paused',
    webglFallbackDesc: 'Graphics context was interrupted on this device. Tap below to restore the chapel.',
    reloadSanctuary: 'Restore Sanctuary',
    // AudioMixer
    ambientBell: 'Ambient & Bell',
    sanctuaryBell: 'Sanctuary Bell',
    ringBell: 'Ring Bell',
    unmute: 'Unmute',
    mute: 'Mute',
    organPad: 'Organ Pad',
    softRain: 'Soft Rain',
    // LiturgySchedulePanel
    dailyHours: 'Daily Hours',
    leave: 'Leave',
    step: 'Step',
    min: 'min',
    // PrayerCirclePanel
    privateSpaceTitle: 'Private Family / Friends Space',
    privateSpaceDesc: 'Reserve a calm corner for family or friends to sit, kneel, and pray together in quietness.',
    circleNamePlaceholder: 'Circle name (e.g., Family Evening)',
    roomCode: 'Room code',
    yourName: 'Your name',
    openPrivateCorner: 'Open Private Corner',
    gatheredCircle: 'Gathered Circle',
    you: 'You',
    sharedCircleIntention: 'Shared Circle Intention',
    sharedPrayerPlaceholder: 'Shared prayer for family or friends...',
    saveSharedIntention: 'Save Shared Intention',
    code: 'Code',
    moodLabel: 'Mood',
  },
  vi: {
    morning: 'Sáng',
    dusk: 'Hoàng hôn',
    night: 'Đêm trăng',
    resetView: 'Góc nhìn gốc',
    quietMode: 'Tĩnh lặng',
    showControls: 'Hiện nút',
    walk: 'Đi bộ',
    sit: 'Ngồi',
    kneel: 'Quỳ',
    book: 'Kinh sách',
    pray: 'Cầu nguyện',
    beads: 'Lần hạt',
    sound: 'Âm thanh',
    hours: 'Giờ kinh',
    circle: 'Góc riêng',
    close: 'Đóng',
    hintDefault: 'Vuốt/kéo để nhìn quanh • Chạm ghế để ngồi • Dùng phím hoặc Pad để đi',
    hintWalking: 'Đang bước đi thong thả trong gian chính.',
    hintKneeling: 'Đang quỳ cầu nguyện trong tĩnh lặng.',
    hintNearPew: 'Hãy bước lại gần hàng ghế gỗ hoặc chạm trực tiếp lên ghế để ngồi.',
    hintCameraReset: 'Đã đưa góc nhìn về chính diện gian giáo đường.',
    hintCandleLit: 'Đã thắp nến trong 24 giờ. Chạm vào ngọn nến để xem lời nguyện.',
    hintConfessional: 'Góc xét mình & tĩnh tâm cá nhân (lưu cục bộ trên máy).',
    candleModalTitle: 'Thắp một ngọn nến (24h)',
    candlePlaceholder: 'Viết lời cầu nguyện ngắn (tối đa 120 ký tự, hoặc để trống để nguyện thầm)...',
    cancel: 'Hủy',
    lightCandle: 'Thắp nến',
    activeCandleTitle: 'Ý nguyện của ngọn nến',
    holdInStillness: 'Giữ trong tĩnh lặng',
    confessionalTitle: 'Góc Xét Mình & Suy Niệm',
    storedLocally: 'Chỉ lưu trên máy của bạn',
    confessionalDesc: 'Dành một khoảng lặng nhìn lại nội tâm, buông nhẹ ưu tư và nghỉ ngơi trong bình an.',
    confessionalPlaceholder: 'Ghi chú suy niệm riêng tư (không bao giờ gửi lên máy chủ)...',
    clearNote: 'Xóa ghi chú',
    finishStepOut: 'Hoàn tất & Bước ra',
    prayerBeadsTitle: 'Chuỗi Hạt Cầu Nguyện',
    beadsQuote: '“Nguyện sự tĩnh lặng giữ tâm trí vững vàng và hơi ấm ở lại trong tim.”',
    beadsLabel: 'Hạt',
    roundsLabel: 'Vòng',
    nextBead: 'Lần hạt tiếp',
    bookTitle: 'Sách Kinh & Suy Niệm',
    bookSubtitle: 'Các đoạn đọc ngắn khi ngồi hoặc quỳ tĩnh tâm',
    readAloud: 'Đọc thành tiếng',
    stopReading: 'Dừng đọc',
    openInPrayerFrame: 'Mở khung cầu nguyện',
    frameTitle: 'Khung Cầu Nguyện',
    frameHintDefault: 'Nói nhẹ vào micro hoặc gõ lời cầu nguyện của bạn bên dưới.',
    speakPrayer: 'Nói lời nguyện',
    stopSpeaking: 'Dừng nói',
    listenBack: 'Nghe lại',
    stopPlayback: 'Dừng nghe',
    framePlaceholder: 'Đọc lên lời cầu nguyện hoặc viết điều bạn muốn gửi gắm trong tĩnh lặng...',
    clear: 'Xóa',
    holdSilently: 'Giữ trong thầm lặng',
    offerWithCandle: 'Dâng kèm ngọn nến',
    webglFallbackTitle: 'Khung cảnh 3D tạm dừng',
    webglFallbackDesc: 'Bộ nhớ đồ họa trên thiết bị vừa bị ngắt. Chạm nút bên dưới để mở lại không gian.',
    reloadSanctuary: 'Mở lại không gian',
    // AudioMixer
    ambientBell: 'Âm Thanh & Chuông',
    sanctuaryBell: 'Chuông Thánh Đường',
    ringBell: 'Gõ Chuông',
    unmute: 'Bật âm',
    mute: 'Tắt âm',
    organPad: 'Đàn Organ Nền',
    softRain: 'Mưa Nhẹ',
    // LiturgySchedulePanel
    dailyHours: 'Các Giờ Kinh Trong Ngày',
    leave: 'Rời khỏi',
    step: 'Bước',
    min: 'phút',
    // PrayerCirclePanel
    privateSpaceTitle: 'Góc Riêng Tư Gia Đình & Bạn Bè',
    privateSpaceDesc: 'Dành một góc yên ường cho gia đình hoặc bạn bè cùng ngồi, quỳ và nguyện trong sự tĩnh lặng.',
    circleNamePlaceholder: 'Tên góc tinh nguyện (vd: Tối gia đình)',
    roomCode: 'Mã phòng',
    yourName: 'Tên của bạn',
    openPrivateCorner: 'Mở Góc Riêng Tư',
    gatheredCircle: 'Nhóm Đã Hội Ngộ',
    you: 'Bạn',
    sharedCircleIntention: 'Ý Nguyện Chung Của Nhóm',
    sharedPrayerPlaceholder: 'Lời nguyện chung cho gia đình hoặc bạn bè...',
    saveSharedIntention: 'Lưu Ý Nguyện Chung',
    code: 'Mã',
    moodLabel: 'Không khí',
  },
  es: {
    morning: 'Mañana',
    dusk: 'Ocaso',
    night: 'Noche',
    resetView: 'Centrar vista',
    quietMode: 'Modo quietud',
    showControls: 'Mostrar controles',
    walk: 'Caminar',
    sit: 'Sentarse',
    kneel: 'Arrodillarse',
    book: 'Libro',
    pray: 'Orar',
    beads: 'Cuentas',
    sound: 'Sonido',
    hours: 'Horas',
    circle: 'Círculo',
    close: 'Cerrar',
    hintDefault: 'Arrastra para mirar • Toca un banco para sentarte • Camina con teclado o panel',
    hintWalking: 'Caminando en silencio por la nave.',
    hintKneeling: 'Arrodillado en oración silenciosa.',
    hintNearPew: 'Acércate a un banco de madera o tócalo directamente para sentarte.',
    hintCameraReset: 'Vista restablecida a la nave principal.',
    hintCandleLit: 'Vela encendida por 24 horas. Toca cualquier llama para leer su intención.',
    hintConfessional: 'Examen interior y reflexión personal.',
    candleModalTitle: 'Encender una vela (24h)',
    candlePlaceholder: 'Escribe una breve intención (máx. 120 caracteres, o déjalo en blanco)...',
    cancel: 'Cancelar',
    lightCandle: 'Encender vela',
    activeCandleTitle: 'Intención de la vela',
    holdInStillness: 'Guardar en quietud',
    confessionalTitle: 'Examen Interior y Reflexión',
    storedLocally: 'Guardado solo en este dispositivo',
    confessionalDesc: 'Tómate un momento de calma para mirar hacia dentro y descansar en paz.',
    confessionalPlaceholder: 'Notas privadas de reflexión (nunca se suben a ningún servidor)...',
    clearNote: 'Borrar nota',
    finishStepOut: 'Terminar y salir',
    prayerBeadsTitle: 'Cuentas de Oración',
    beadsQuote: '“Que la quietud serene la mente y la calidez permanezca en el corazón.”',
    beadsLabel: 'Cuentas',
    roundsLabel: 'Rondas',
    nextBead: 'Siguiente cuenta',
    bookTitle: 'Libro de Oración y Lecturas',
    bookSubtitle: 'Lecturas breves para momentos de quietud',
    readAloud: 'Leer en voz alta',
    stopReading: 'Detener lectura',
    openInPrayerFrame: 'Abrir en marco de oración',
    frameTitle: 'Marco de Oración',
    frameHintDefault: 'Habla suavemente al micrófono o escribe tu oración abajo.',
    speakPrayer: 'Hablar oración',
    stopSpeaking: 'Detener voz',
    listenBack: 'Escuchar',
    stopPlayback: 'Detener audio',
    framePlaceholder: 'Pronuncia tu oración o escribe lo que deseas sostener en silencio...',
    clear: 'Limpiar',
    holdSilently: 'Guardar en silencio',
    offerWithCandle: 'Ofrecer con vela',
    webglFallbackTitle: 'Santuario 3D en pausa',
    webglFallbackDesc: 'Se interrumpió el contexto gráfico en este dispositivo. Toca abajo para restaurarlo.',
    reloadSanctuary: 'Restaurar santuario',
    // AudioMixer
    ambientBell: 'Ambiente y Campana',
    sanctuaryBell: 'Campana del Santuario',
    ringBell: 'Tocar Campana',
    unmute: 'Activar sonido',
    mute: 'Silenciar',
    organPad: 'Fondo de Órgano',
    softRain: 'Lluvia Suave',
    // LiturgySchedulePanel
    dailyHours: 'Horas Diarias',
    leave: 'Salir',
    step: 'Paso',
    min: 'min',
    // PrayerCirclePanel
    privateSpaceTitle: 'Espacio Privado Familiar / Amigos',
    privateSpaceDesc: 'Reserva un rincón tranquilo para que la familia o amigos se sienten, se arrodillen y recen juntos en silencio.',
    circleNamePlaceholder: 'Nombre del círculo (ej: Noche Familiar)',
    roomCode: 'Código de sala',
    yourName: 'Tu nombre',
    openPrivateCorner: 'Abrir Rincón Privado',
    gatheredCircle: 'Círculo Reunido',
    you: 'Tú',
    sharedCircleIntention: 'Intención Compartida del Círculo',
    sharedPrayerPlaceholder: 'Oración compartida para familia o amigos...',
    saveSharedIntention: 'Guardar Intención Compartida',
    code: 'Código',
    moodLabel: 'Ambiente',
  },
  fr: {
    morning: 'Matin',
    dusk: 'Crépuscule',
    night: 'Nuit',
    resetView: 'Recentrer',
    quietMode: 'Mode silence',
    showControls: 'Afficher boutons',
    walk: 'Marcher',
    sit: 'S’asseoir',
    kneel: 'S’agenouiller',
    book: 'Livre',
    pray: 'Prier',
    beads: 'Chapelet',
    sound: 'Son',
    hours: 'Heures',
    circle: 'Cercle',
    close: 'Fermer',
    hintDefault: 'Glissez pour regarder • Touchez un banc pour vous asseoir • Marchez librement',
    hintWalking: 'Marche paisible dans la nef.',
    hintKneeling: 'À genoux dans le silence de la prière.',
    hintNearPew: 'Approchez-vous d’un banc en bois ou touchez-le pour vous asseoir.',
    hintCameraReset: 'Vue réinitialisée sur la nef principale.',
    hintCandleLit: 'Bougie allumée pour 24h. Touchez une flamme pour lire son intention.',
    hintConfessional: 'Examen intérieur et recueillement personnel.',
    candleModalTitle: 'Allumer une bougie (24h)',
    candlePlaceholder: 'Écrivez une courte intention (120 car. max, ou laissez vide)...',
    cancel: 'Annuler',
    lightCandle: 'Allumer',
    activeCandleTitle: 'Intention de la bougie',
    holdInStillness: 'Garder en silence',
    confessionalTitle: 'Examen Intérieur & Recueillement',
    storedLocally: 'Enregistré uniquement sur cet appareil',
    confessionalDesc: 'Prenez un instant calme pour vous recueillir et déposer ce qui pèse sur votre cœur.',
    confessionalPlaceholder: 'Notes privées de réflexion (jamais envoyées sur un serveur)...',
    clearNote: 'Effacer',
    finishStepOut: 'Terminer et sortir',
    prayerBeadsTitle: 'Grains de Prière',
    beadsQuote: '« Que le silence apaise l’esprit et que la paix demeure dans le cœur. »',
    beadsLabel: 'Grains',
    roundsLabel: 'Tours',
    nextBead: 'Grain suivant',
    bookTitle: 'Livre de Prières & Lectures',
    bookSubtitle: 'Courtes lectures pour le recueillement',
    readAloud: 'Lire à voix haute',
    stopReading: 'Arrêter la lecture',
    openInPrayerFrame: 'Ouvrir dans le cadre de prière',
    frameTitle: 'Cadre de Prière',
    frameHintDefault: 'Parlez doucement dans le micro ou écrivez votre prière ci-dessous.',
    speakPrayer: 'Dire la prière',
    stopSpeaking: 'Arrêter',
    listenBack: 'Réécouter',
    stopPlayback: 'Arrêter l’écoute',
    framePlaceholder: 'Prononcez votre prière ou écrivez ce que vous souhaitez porter en silence...',
    clear: 'Effacer',
    holdSilently: 'Garder en silence',
    offerWithCandle: 'Offrir avec une bougie',
    webglFallbackTitle: 'Sanctuaire 3D en pause',
    webglFallbackDesc: 'Le contexte graphique a été interrompu sur cet appareil. Touchez ci-dessous pour reprendre.',
    reloadSanctuary: 'Reprendre',
    // AudioMixer
    ambientBell: 'Ambiance et Cloche',
    sanctuaryBell: 'Cloche du Sanctuaire',
    ringBell: 'Sonner la Cloche',
    unmute: 'Activer le son',
    mute: 'Couper le son',
    organPad: 'Fond d\'Orgue',
    softRain: 'Pluie Douce',
    // LiturgySchedulePanel
    dailyHours: 'Heures Quotidiennes',
    leave: 'Quitter',
    step: 'Étape',
    min: 'min',
    // PrayerCirclePanel
    privateSpaceTitle: 'Espace Privé Famille / Amis',
    privateSpaceDesc: 'Réservez un coin calme pour que la famille ou les amis s\'assoient, s\'agenouillent et prient ensemble dans le silence.',
    circleNamePlaceholder: 'Nom du cercle (ex: Soirée Familiale)',
    roomCode: 'Code de salle',
    yourName: 'Votre nom',
    openPrivateCorner: 'Ouvrir Coin Privé',
    gatheredCircle: 'Cercle Réuni',
    you: 'Vous',
    sharedCircleIntention: 'Intention Partagée du Cercle',
    sharedPrayerPlaceholder: 'Prière partagée pour la famille ou les amis...',
    saveSharedIntention: 'Enregistrer l\'Intention Partagée',
    code: 'Code',
    moodLabel: 'Ambiance',
  },
};