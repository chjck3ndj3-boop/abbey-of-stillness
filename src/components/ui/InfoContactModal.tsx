import { useState } from 'react';
import { AppLang } from '../../i18n/translations';

interface InfoContactModalProps {
  open: boolean;
  lang: AppLang;
  onClose: () => void;
}

const COPY: Record<
  AppLang,
  {
    title: string;
    infoTab: string;
    contactTab: string;
    close: string;
    aboutHeading: string;
    aboutBody: string;
    privacyHeading: string;
    privacyBody: string;
    controlsHeading: string;
    controlsBody: string;
    contactHeading: string;
    contactBody: string;
    emailLabel: string;
    siteLabel: string;
    qrLabel: string;
    copyLink: string;
    copied: string;
  }
> = {
  en: {
    title: 'About & Contact',
    infoTab: 'Info',
    contactTab: 'Contact',
    close: 'Close',
    aboutHeading: 'Abbey of Stillness (Beta)',
    aboutBody:
      'A calm 3D browser sanctuary with real-time lighting (Morning, Dusk, Moonlight Night), gentle ambient sound & sacred chant, 24-hour candles, prayer beads, scripture readings, and voice/text prayer.',
    privacyHeading: 'Privacy-First & Ad-Free',
    privacyBody:
      'Built without invasive ad trackers. Personal reflection notes and progress stay locally on your device in browser storage.',
    controlsHeading: 'Controls',
    controlsBody:
      'Drag to orbit camera, use WASD / Arrow keys or mobile TouchPad to walk, tap pews or press Sit/Kneel, and toggle Quiet Mode for distraction-free stillness.',
    contactHeading: 'Get in Touch / Beta Feedback',
    contactBody:
      'Found a mobile touch issue, translation overflow, or have quiet feedback during the 5-day beta? Reach out directly:',
    emailLabel: 'Email',
    siteLabel: 'Live Sanctuary',
    qrLabel: 'Mobile QR Code',
    copyLink: 'Copy Link',
    copied: 'Copied',
  },
  vi: {
    title: 'Thông Tin & Liên Hệ',
    infoTab: 'Thông tin',
    contactTab: 'Liên hệ',
    close: 'Đóng',
    aboutHeading: 'Abbey of Stillness (Bản Beta)',
    aboutBody:
      'Không gian 3D tĩnh lặng ngay trên trình duyệt với ánh sáng theo thời gian thực (Sáng, Hoàng hôn, Đêm trăng), âm thanh nền & kinh nhạc, nến 24h, lần hạt, kinh sách và cầu nguyện giọng nói/văn bản.',
    privacyHeading: 'Ưu Tiên Riêng Tư & Không Quảng Cáo Làm Phiền',
    privacyBody:
      'Không nhúng trình theo dõi quảng cáo xâm phạm. Các ghi chú suy niệm/xét mình và tiến độ cá nhân lưu cục bộ trên thiết bị của bạn.',
    controlsHeading: 'Hướng Dẫn Thao Tác',
    controlsBody:
      'Kéo/vuốt để xoay góc nhìn, dùng phím mũi tên / WASD hoặc TouchPad trên điện thoại để đi bộ, chạm ghế hoặc bấm Ngồi/Quỳ, và bật Tĩnh lặng (Quiet Mode) khi cần không gian tinh gọn.',
    contactHeading: 'Liên Hệ & Gửi Phản Hồi Beta',
    contactBody:
      'Nếu gặp điểm vướng trên điện thoại, lỗi hiển thị đa ngôn ngữ hoặc có cảm nhận thực tế trong đợt Beta 5 ngày, bạn có thể liên hệ trực tiếp qua:',
    emailLabel: 'Email',
    siteLabel: 'Trang trải nghiệm',
    qrLabel: 'Mã QR mở trên điện thoại',
    copyLink: 'Sao chép link',
    copied: 'Đã sao chép',
  },
  es: {
    title: 'Información y Contacto',
    infoTab: 'Información',
    contactTab: 'Contacto',
    close: 'Cerrar',
    aboutHeading: 'Abbey of Stillness (Beta)',
    aboutBody:
      'Un santuario 3D tranquilo en el navegador con iluminación en tiempo real (Mañana, Ocaso, Noche de luna), sonido ambiental y canto, velas 24h, cuentas, lecturas y oración por voz o texto.',
    privacyHeading: 'Privacidad Primero y Sin Anuncios Invasivos',
    privacyBody:
      'Sin rastreadores publicitarios invasivos. Las notas personales de reflexión y el progreso se guardan localmente en tu dispositivo.',
    controlsHeading: 'Controles',
    controlsBody:
      'Arrastra para girar la cámara, usa WASD / flechas o el panel táctil en móvil para caminar, toca un banco o usa Sentarse/Arrodillarse, y activa Modo quietud.',
    contactHeading: 'Contacto y Comentarios de la Beta',
    contactBody:
      'Si notas algún fallo en móvil, desborde de texto o quieres compartir tu experiencia durante la beta de 5 días, escríbenos:',
    emailLabel: 'Correo',
    siteLabel: 'Sitio en vivo',
    qrLabel: 'Código QR móvil',
    copyLink: 'Copiar enlace',
    copied: 'Copiado',
  },
  fr: {
    title: 'À Propos & Contact',
    infoTab: 'Infos',
    contactTab: 'Contact',
    close: 'Fermer',
    aboutHeading: 'Abbey of Stillness (Bêta)',
    aboutBody:
      'Un sanctuaire 3D paisible dans le navigateur avec lumière en temps réel (Matin, Crépuscule, Nuit claire), ambiance sonore et chant, bougies 24h, grains de prière, lectures et prière vocale/écrite.',
    privacyHeading: 'Confidentialité d’Abord & Sans Publicité Intrusive',
    privacyBody:
      'Aucun traceur publicitaire intrusif. Les notes personnelles de recueillement et la progression restent locales sur votre appareil.',
    controlsHeading: 'Commandes',
    controlsBody:
      'Glissez pour orienter la caméra, utilisez WASD / flèches ou le pavé tactile sur mobile pour marcher, touchez un banc ou utilisez S’asseoir/S’agenouiller, et activez le Mode silence.',
    contactHeading: 'Contact & Retours Bêta',
    contactBody:
      'Un souci tactile sur mobile, un texte tronqué ou un retour calme durant la bêta de 5 jours ? Contactez-nous directement :',
    emailLabel: 'E-mail',
    siteLabel: 'Lien direct',
    qrLabel: 'QR Code mobile',
    copyLink: 'Copier le lien',
    copied: 'Copié',
  },
};

const CONTACT_EMAIL = 'phamquochung861@gmail.com';
const LIVE_URL = 'https://abbeyofstillness.netlify.app';
const QR_URL =
  'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=https://abbeyofstillness.netlify.app';

export function InfoContactModal({ open, lang, onClose }: InfoContactModalProps) {
  const [tab, setTab] = useState<'info' | 'contact'>('info');
  const [copied, setCopied] = useState(false);

  if (!open) return null;
  const c = COPY[lang];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(LIVE_URL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Bỏ qua nếu trình duyệt chặn clipboard
    }
  };

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-slate-900 p-4 text-xs text-white shadow-2xl space-y-3.5">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTab('info')}
              className={`rounded-lg px-2.5 py-1 font-medium transition ${
                tab === 'info'
                  ? 'bg-amber-500 text-black'
                  : 'bg-white/10 text-white/80 hover:bg-white/20'
              }`}
            >
              {c.infoTab}
            </button>
            <button
              type="button"
              onClick={() => setTab('contact')}
              className={`rounded-lg px-2.5 py-1 font-medium transition ${
                tab === 'contact'
                  ? 'bg-amber-500 text-black'
                  : 'bg-white/10 text-white/80 hover:bg-white/20'
              }`}
            >
              {c.contactTab}
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-white/10 px-2.5 py-1 text-white/80 hover:bg-white/20"
          >
            {c.close}
          </button>
        </div>

        {tab === 'info' ? (
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            <div className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-1">
              <div className="font-semibold text-amber-300">{c.aboutHeading}</div>
              <p className="text-white/80 leading-relaxed">{c.aboutBody}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-1">
              <div className="font-semibold text-emerald-300">{c.privacyHeading}</div>
              <p className="text-white/80 leading-relaxed">{c.privacyBody}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-1">
              <div className="font-semibold text-amber-200">{c.controlsHeading}</div>
              <p className="text-white/80 leading-relaxed">{c.controlsBody}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-2">
              <div className="font-semibold text-amber-300">{c.contactHeading}</div>
              <p className="text-white/80 leading-relaxed">{c.contactBody}</p>
              <div className="pt-1 space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-white/60">{c.emailLabel}:</span>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="text-amber-300 underline underline-offset-2"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-white/60">{c.siteLabel}:</span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="rounded-lg bg-white/15 px-2.5 py-1 text-white hover:bg-white/25"
                  >
                    {copied ? c.copied : c.copyLink}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
              <img
                src={QR_URL}
                alt={c.qrLabel}
                className="h-20 w-20 rounded-lg bg-white p-1 shrink-0"
              />
              <div className="space-y-1 text-[11px]">
                <div className="font-semibold text-white">{c.qrLabel}</div>
                <div className="text-white/65 break-all">{LIVE_URL}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}