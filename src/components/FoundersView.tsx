import { useEffect, useState, type ChangeEvent } from 'react';
import { BarChart3, Upload, UserCheck, Users } from 'lucide-react';
import { FounderConsoleView } from './FounderConsoleView';
import { FounderLoginCard } from './FounderLoginCard';
import type { TranslationDict } from '../i18n/translations';
import type { FounderSession } from '../types';

interface FounderMember {
  id: 'jafar' | 'davina' | 'nadya' | 'annisa';
  name: string;
  initials: string;
  defaultPhoto: string;
}

const FOUNDERS: FounderMember[] = [
  {
    id: 'jafar',
    name: 'M. Jafar Armansyah',
    initials: 'JA',
    defaultPhoto: '/assets/aistudio/M_Jafar_dbd61c6c.jpeg',
  },
  {
    id: 'davina',
    name: 'Davina Alegra Saragih',
    initials: 'DA',
    defaultPhoto: '/assets/aistudio/Gemini_Generated_Image_091ff0f61ca02844_cadf0b63.jpeg',
  },
  {
    id: 'nadya',
    name: 'Nadya Shavira Maulida',
    initials: 'NS',
    defaultPhoto: '/assets/aistudio/WhatsApp_Image_2026-12-16_at_20.32.56__3__5956bdac.jpeg',
  },
  {
    id: 'annisa',
    name: 'Annisa Zami',
    initials: 'AZ',
    defaultPhoto: '/assets/aistudio/WhatsApp_Image_2026-12-16_at_20.32.56__2__aed5706e.jpeg',
  },
];

interface FoundersViewProps {
  t: TranslationDict;
  founderSession: FounderSession | null;
  initialTab?: 'profile' | 'console';
  onFounderAuthenticated: (session: FounderSession) => void;
  onFounderLogout: () => void;
}

export function FoundersView({
  t,
  founderSession,
  initialTab = 'profile',
  onFounderAuthenticated,
  onFounderLogout,
}: FoundersViewProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'console'>(
    founderSession ? 'console' : initialTab
  );
  const [photos, setPhotos] = useState<Record<string, string>>({});

  useEffect(() => {
    setActiveTab(founderSession ? 'console' : initialTab);
  }, [founderSession, initialTab]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('cuanrapi_founder_photos');
      if (saved) setPhotos(JSON.parse(saved));
    } catch {
      // Ignore storage error
    }
  }, []);

  const handlePhotoUpload = (id: string, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const updated = { ...photos, [id]: result };
      setPhotos(updated);
      try {
        localStorage.setItem('cuanrapi_founder_photos', JSON.stringify(updated));
      } catch {
        // Ignore quota exceeded
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-12 pb-12">
      {/* Header & View Switcher */}
      <div className="border-b border-[#0a2472]/15 dark:border-white/10 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-[#00072d] dark:text-white tracking-tight">
            {t.founders.title}
          </h1>
          <p className="mt-2 max-w-3xl text-base text-[#051650]/75 dark:text-[#eef3ff]/75">
            {t.founders.subtitle}
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650] p-1 shrink-0 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'profile'
                ? 'bg-[#0a2472] text-white dark:bg-[#1f47b2]'
                : 'text-[#051650] dark:text-white/80 hover:text-[#00072d]'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>{t.founderPortal.profileTab}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('console')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'console'
                ? 'bg-[#0a2472] text-white dark:bg-[#5eaf73] dark:text-[#00072d]'
                : 'text-[#051650] dark:text-white/80 hover:text-[#00072d]'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span>{t.founderPortal.consoleTab}</span>
          </button>
        </div>
      </div>

      {activeTab === 'console' ? (
        founderSession ? (
          <FounderConsoleView
            t={t}
            founderSession={founderSession}
            onFounderLogout={onFounderLogout}
          />
        ) : (
          <FounderLoginCard onFounderAuthenticated={onFounderAuthenticated} />
        )
      ) : (
        <>
          {/* Direct Entry Callout to Founder Login & ACC Tools */}
          <div className="rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/85 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#123499] dark:text-[#5eaf73]">
                {t.founders.portalCalloutKicker}
              </p>
              <p className="mt-1 text-sm text-[#051650]/85 dark:text-[#eef3ff]/85">
                {t.founders.portalCalloutDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('console')}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0a2472] hover:bg-[#123499] dark:bg-[#5eaf73] dark:text-[#00072d] px-5 py-2.5 text-xs font-bold text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BarChart3 className="h-4 w-4" />
              <span>
                {founderSession ? t.founders.portalOpenBtn : t.founders.portalLoginBtn}
              </span>
            </button>
          </div>

          {/* Founder Portraits Grid (4 Uploaded Official Photos in Exact Order) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FOUNDERS.map((member) => {
              const photo = photos[member.id] || member.defaultPhoto;
              const roleInfo = t.founders.roles[member.id];
              return (
                <div
                  key={member.id}
                  className="flex flex-col rounded-xl border border-[#0a2472]/15 dark:border-white/15 bg-white dark:bg-[#051650]/75 overflow-hidden shadow-xs"
                >
                  <div className="relative aspect-[3/4] bg-gradient-to-br from-[#0a2472] via-[#123499] to-[#00072d] flex flex-col items-center justify-center p-6 text-white overflow-hidden">
                    <img
                      src={photo}
                      alt={member.name}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 h-full w-full object-cover object-top"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#00072d]/65 to-transparent" />

                    <label className="relative z-10 mt-auto ml-auto inline-flex items-center gap-1.5 rounded-lg bg-[#00072d]/80 hover:bg-[#00072d] px-3 py-1.5 text-xs font-medium text-white backdrop-blur-xs cursor-pointer transition-colors">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{t.founders.uploadPhoto}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handlePhotoUpload(member.id, e)}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#00072d] dark:text-white">
                        {member.name}
                      </h2>
                      <p className="mt-1 text-xs font-medium text-[#123499] dark:text-[#5eaf73]">
                        {roleInfo?.role}
                      </p>
                    </div>
                    <p className="mt-3 pt-3 border-t border-[#0a2472]/10 dark:border-white/10 text-xs text-[#051650]/70 dark:text-[#eef3ff]/70">
                      {roleInfo?.division}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Organizational Chart */}
          <section className="rounded-xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/70 p-6 md:p-8">
            <h2 className="font-display text-2xl font-bold text-[#00072d] dark:text-white mb-6">
              {t.founders.orgTitle}
            </h2>

            <div className="flex flex-col items-center space-y-6">
              {/* Top Executive Node */}
              <div className="w-full max-w-sm rounded-xl border-2 border-[#0a2472] dark:border-[#5eaf73] bg-[#0a2472] dark:bg-[#123499] p-4 text-center text-white">
                <div className="inline-flex items-center gap-1.5 text-xs text-white/80">
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>{t.founders.roles.jafar.division}</span>
                </div>
                <p className="mt-1 font-display text-lg font-bold">M. Jafar Armansyah</p>
                <p className="text-xs text-white/80">{t.founders.roles.jafar.role}</p>
              </div>

              <div className="h-6 w-px bg-[#0a2472]/30 dark:bg-white/25" />

              {/* 3 Functional Leadership Nodes */}
              <div className="grid w-full grid-cols-1 md:grid-cols-3 gap-5">
                {(['davina', 'nadya', 'annisa'] as const).map((fid) => {
                  const f = FOUNDERS.find((item) => item.id === fid)!;
                  const roleInfo = t.founders.roles[fid];
                  return (
                    <div
                      key={fid}
                      className="rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-[#f6f8ff] dark:bg-[#00072d]/60 p-5 text-center"
                    >
                      <p className="text-xs font-medium text-[#123499] dark:text-[#5eaf73]">
                        {roleInfo.division}
                      </p>
                      <p className="mt-1 font-display text-base font-bold text-[#00072d] dark:text-white">
                        {f.name}
                      </p>
                      <p className="mt-1 text-xs text-[#051650]/75 dark:text-[#eef3ff]/75">
                        {roleInfo.role}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Visi & Misi Perusahaan */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/70 p-6">
              <div className="flex items-center justify-between border-b border-[#0a2472]/10 dark:border-white/10 pb-3">
                <h3 className="font-display text-xl font-bold text-[#00072d] dark:text-white">
                  {t.founders.visionTitle}
                </h3>
                <span className="text-xs font-semibold text-[#123499] dark:text-[#5eaf73]">
                  CuanRapi
                </span>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#051650]/90 dark:text-[#eef3ff]/85">
                {t.founders.visionText}
              </p>
            </div>

            <div className="rounded-xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/70 p-6">
              <div className="flex items-center justify-between border-b border-[#0a2472]/10 dark:border-white/10 pb-3">
                <h3 className="font-display text-xl font-bold text-[#00072d] dark:text-white">
                  {t.founders.missionTitle}
                </h3>
                <span className="text-xs font-semibold text-[#123499] dark:text-[#5eaf73]">
                  CuanRapi
                </span>
              </div>
              <div className="mt-4 text-sm leading-relaxed text-[#051650]/90 dark:text-[#eef3ff]/85 whitespace-pre-line">
                {t.founders.missionText}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
