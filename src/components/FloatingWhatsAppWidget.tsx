import { useState } from 'react';
import { X } from 'lucide-react';
import type { Language } from '../types';

export const WHATSAPP_ADMIN_NUMBER = '6285286146206';

const WHATSAPP_PREFILL: Record<Language, string> = {
  id: 'Halo Admin/Founder Cuanrapi, saya ingin bertanya tentang fitur/layanan di Cuanrapi.',
  en: 'Hello Cuanrapi Admin/Founder, I would like to ask about the features/services on Cuanrapi.',
  zh: '您好，Cuanrapi 管理员/创始人，我想咨询关于 Cuanrapi 的功能和服务。',
};

const WHATSAPP_BUBBLE: Record<Language, string> = {
  id: 'Halo, ada yang bisa saya bantu?',
  en: 'Hi, how can I help you?',
  zh: '您好，有什么可以帮您的吗？',
};

interface FloatingWhatsAppWidgetProps {
  language: Language;
}

export function FloatingWhatsAppWidget({ language }: FloatingWhatsAppWidgetProps) {
  const [showBubble, setShowBubble] = useState(true);

  const prefilledMessage = WHATSAPP_PREFILL[language] ?? WHATSAPP_PREFILL.id;
  const bubbleLabel = WHATSAPP_BUBBLE[language] ?? WHATSAPP_BUBBLE.id;
  const whatsappHref = `https://wa.me/${WHATSAPP_ADMIN_NUMBER}?text=${encodeURIComponent(
    prefilledMessage
  )}`;

  return (
    <div className="no-print fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex items-end gap-2.5">
      {showBubble && (
        <div className="relative flex items-center gap-2 rounded-2xl border border-[#0a2472]/15 dark:border-white/20 bg-white dark:bg-[#051650] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#00072d] dark:text-white shadow-lg max-w-[230px] sm:max-w-xs">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline leading-snug"
          >
            {bubbleLabel}
          </a>
          <button
            type="button"
            onClick={() => setShowBubble(false)}
            aria-label="Tutup gelembung pesan WhatsApp"
            className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0a2472]/10 dark:bg-white/15 text-[#00072d] dark:text-white hover:bg-[#0a2472]/20 dark:hover:bg-white/25 transition-colors cursor-pointer"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat WhatsApp Admin/Founder CuanRapi"
        title="WhatsApp Admin/Founder CuanRapi"
        className="flex h-13 w-13 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-[#25D366]/40"
      >
        <svg
          viewBox="0 0 32 32"
          fill="currentColor"
          aria-hidden="true"
          className="h-7 w-7"
        >
          <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16.004c0 2.35.614 4.644 1.78 6.666L2.667 29.333l6.827-1.79A13.28 13.28 0 0 0 16.004 29.34c7.363 0 13.336-5.973 13.336-13.336 0-7.364-5.973-13.337-13.336-13.337Zm7.78 18.88c-.325.915-1.908 1.75-2.64 1.863-.69.103-1.564.147-2.523-.158-.581-.185-1.326-.43-2.28-.842-4.012-1.732-6.633-5.764-6.834-6.032-.2-.268-1.63-2.169-1.63-4.138 0-1.969 1.031-2.937 1.397-3.337.366-.4.8-.5 1.066-.5.266 0 .533.003.766.014.246.012.576-.093.901.688.333.8 1.133 2.769 1.233 2.97.1.2.166.434.033.7-.133.268-.2.435-.4.669-.2.234-.42.523-.6.702-.2.2-.408.416-.175.817.233.4 1.036 1.71 2.226 2.771 1.53 1.363 2.82 1.786 3.22 1.986.4.2.633.167.866-.1.233-.268 1-1.169 1.266-1.57.266-.4.533-.334.9-.2.367.134 2.333 1.102 2.733 1.302.4.2.666.3.766.467.1.167.1.969-.225 1.884Z" />
        </svg>
      </a>
    </div>
  );
}
