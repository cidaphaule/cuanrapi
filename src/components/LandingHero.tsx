import { useState } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import {
  CuanRapiLogoMark,
  CuanRapiWordmark,
  LanyardArcStrip,
  LanyardLeafAccent,
  LanyardStarTile,
  LanyardStarburst,
} from './CuanRapiBrand';
import { UmkmAnimatedVideoSlider } from './UmkmAnimatedVideoSlider';
import type { TranslationDict } from '../i18n/translations';

interface LandingHeroProps {
  t: TranslationDict;
  isLoggedIn: boolean;
  onStartBookkeeping: () => void;
  onOpenModules: () => void;
  onOpenAiStudio: () => void;
}

const HERO_BUILDING_BG = '/src/assets/images/hero_modern_business_building_1797481755325.jpg';
const BANK_IMG = '/src/assets/images/accounting_desk_no_people_1797481755335.jpg';
const FASHION_IMG = '/src/assets/images/umkm_fashion_boutique_1797009336837.jpg';
const KULINER_IMG = '/src/assets/images/umkm_kuliner_studio_1797009335156.jpg';
const LANYARD_ASSET =
  '/assets/aistudio/Biru_dan_Hijau_Neon_Modern_Tali_Lanyard_ID_Card_Siap_Cetak_2ea3aa8f.png';

export function LandingHero({
  t,
  isLoggedIn,
  onStartBookkeeping,
  onOpenModules,
  onOpenAiStudio,
}: LandingHeroProps) {
  const marqueePhrase = t.hero.marqueeText;
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});

  const markFailed = (key: string) =>
    setFailedImgs((prev) => ({
      ...prev,
      [key]: true,
    }));

  return (
    <div className="space-y-16 pb-20">
      {/* Modern Business Building Hero with --color-1 (#120D54) Semi-Transparent Overlay & Lanyard Elements */}
      <section className="relative overflow-hidden rounded-2xl border border-[#120D54]/40 dark:border-white/15 bg-[#120D54] text-white shadow-xl">
        {/* Background Photo: Modern Business District + --color-1 Dark Semi-Transparent Scrim */}
        {!failedImgs.heroBg && (
          <img
            src={HERO_BUILDING_BG}
            alt="Lingkungan Bisnis Modern CuanRapi"
            referrerPolicy="no-referrer"
            onError={() => markFailed('heroBg')}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(125deg, color-mix(in srgb, var(--color-1) 90%, transparent) 0%, color-mix(in srgb, var(--color-1) 80%, transparent) 55%, color-mix(in srgb, var(--color-1) 72%, transparent) 100%)',
          }}
        />

        {/* Lanyard-Inspired Architectural Ribbon & Marquee */}
        <div className="relative z-10 overflow-hidden border-b border-white/15 bg-[#0038A8]/90 py-2.5">
          <div className="animate-marquee flex items-center gap-10">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="flex items-center gap-6 whitespace-nowrap">
                <div className="flex items-center overflow-hidden rounded-sm">
                  <LanyardStarTile className="h-6 w-6" />
                  <LanyardStarTile className="h-6 w-6" />
                </div>
                <LanyardArcStrip className="h-6 w-16 shrink-0" />
                <LanyardLeafAccent className="h-5 w-5 shrink-0" />
                <span className="text-xs sm:text-sm font-semibold tracking-wide text-white">
                  {t.hero.lanyardTagline}
                </span>
                <LanyardLeafAccent flip className="h-5 w-5 shrink-0" />
                <LanyardStarburst className="h-6 w-6 shrink-0" />
                <span className="inline-flex items-center gap-2">
                  <CuanRapiLogoMark className="h-6 w-6" />
                  <CuanRapiWordmark className="text-base" />
                </span>
                <LanyardLeafAccent className="h-5 w-5 shrink-0" />
                <span className="text-xs sm:text-sm font-medium text-white/95">
                  {t.hero.lanyardSolution}
                </span>
                <LanyardStarburst className="h-6 w-6 shrink-0" />
              </div>
            ))}
          </div>
        </div>

        {/* Two-Column Asymmetric Split */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 min-w-0 flex flex-col justify-between p-5 sm:p-8 md:p-12 lg:p-14 border-b lg:border-b-0 lg:border-r border-white/15">
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-[#FFC700] backdrop-blur-xs">
                  <CuanRapiLogoMark className="h-4 w-4" />
                  <span>{t.hero.lanyardTagline}</span>
                </span>
                <p className="text-xs font-semibold tracking-wider text-white/85">
                  {t.hero.editorialKicker}
                </p>
              </div>

              <motion.h1
                key={marqueePhrase}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="font-display text-[clamp(2.25rem,4.2vw,3.85rem)] font-extrabold tracking-tight text-white leading-[1.08] text-balance"
              >
                <CuanRapiWordmark className="mr-3" />
                <span className="block mt-2 text-[clamp(1.35rem,2.3vw,2rem)] font-semibold text-white/95">
                  {t.hero.lanyardSolution}
                </span>
              </motion.h1>

              <p className="max-w-xl text-base md:text-lg text-white/85 leading-relaxed">
                {t.hero.subtitle}
              </p>

              {/* Primary Banking CTA + Editorial Secondary Links */}
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onStartBookkeeping}
                  className="inline-flex items-center gap-2.5 rounded-xl bg-[#FFC700] hover:bg-[#eab308] px-6 py-3.5 text-sm font-bold text-[#120D54] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-md"
                >
                  <span>{isLoggedIn ? t.nav.bookkeeping : t.hero.ctaPrimary}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={onOpenModules}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 px-4 py-3 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <BookOpen className="h-4 w-4 text-[#FFC700]" />
                  <span>{t.hero.ctaSecondary}</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenAiStudio}
                  className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-semibold text-[#5eaf73] hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{t.hero.ctaAiStudio}</span>
                </button>
              </div>
            </div>

            {/* Institutional Ledger Trust Strip */}
            <div className="mt-8 sm:mt-10 grid grid-cols-3 gap-2 sm:gap-4 border-t border-white/15 pt-5 sm:pt-6">
              <div className="min-w-0">
                <p className="font-mono-num text-sm sm:text-lg md:text-xl font-bold text-white break-words">
                  {t.hero.pillar01Num}
                </p>
                <p className="mt-1 text-[11px] sm:text-xs text-white/75 leading-snug">
                  {t.hero.pillar01Label}
                </p>
              </div>
              <div className="min-w-0 border-l border-white/15 pl-2 sm:pl-4">
                <p className="font-mono-num text-sm sm:text-lg md:text-xl font-bold text-[#FFC700] break-words">
                  {t.hero.pillar02Num}
                </p>
                <p className="mt-1 text-[11px] sm:text-xs text-white/75 leading-snug">
                  {t.hero.pillar02Label}
                </p>
              </div>
              <div className="min-w-0 border-l border-white/15 pl-2 sm:pl-4">
                <p className="font-mono-num text-sm sm:text-lg md:text-xl font-bold text-[#5eaf73] break-words">
                  {t.hero.pillar03Num}
                </p>
                <p className="mt-1 text-[11px] sm:text-xs text-white/75 leading-snug">
                  {t.hero.pillar03Label}
                </p>
              </div>
            </div>
          </div>

          {/* Right Animated UMKM Video Slider + Lanyard Visual Band */}
          <div className="lg:col-span-5 min-w-0 relative flex flex-col justify-between bg-[#120D54]/60 p-4 sm:p-6 md:p-8 gap-5">
            <UmkmAnimatedVideoSlider t={t} />

            {/* Official Lanyard Identity Strip */}
            <div className="rounded-xl border border-white/20 bg-[#0038A8]/90 p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-white/90">
                <span className="inline-flex items-center gap-1.5">
                  <LanyardStarburst className="h-4 w-4" />
                  <span>
                    {t.hero.lanyardIdentityLabel} <CuanRapiWordmark />
                  </span>
                </span>
                <span className="text-[#FFC700]">{t.hero.lanyardTagline}</span>
              </div>
              <div className="overflow-hidden rounded-lg border border-white/20 bg-[#0038A8]">
                <img
                  src={LANYARD_ASSET}
                  alt="Lanyard CuanRapi — Grow Plan Profit"
                  className="w-full h-11 object-cover object-center"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section Header: Editorial UMKM Lookbook & Banking Infrastructure */}
      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#0a2472]/20 dark:border-white/15 pb-4">
          <div>
            <p className="text-xs font-semibold text-[#123499] dark:text-[#5eaf73]">
              {t.hero.editorialSectionSub}
            </p>
            <h2 className="mt-1 font-display text-2xl md:text-3xl font-bold text-[#00072d] dark:text-white tracking-tight">
              {t.hero.kpiSectionTitle}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#120D54] px-3 py-1 text-xs font-semibold">
            <CuanRapiWordmark />
            <span className="text-white/80">· {t.hero.advisoryTag}</span>
          </span>
        </div>

        {/* Asymmetric Editorial Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Card 01: Private Banking Precision (Accounting Desk without people) */}
          <article
            onClick={onStartBookkeeping}
            className="md:col-span-7 group rounded-2xl border border-[#0a2472]/20 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/75 overflow-hidden flex flex-col cursor-pointer transition-colors hover:border-[#123499]"
          >
            <div className="relative aspect-16/9 w-full overflow-hidden bg-[#120D54]">
              {!failedImgs.bank ? (
                <img
                  src={BANK_IMG}
                  alt={t.hero.gallery01Title}
                  referrerPolicy="no-referrer"
                  onError={() => markFailed('bank')}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-white font-display text-xl p-6">
                  {t.hero.gallery01Title}
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#120D54]/70 via-transparent to-transparent" />
            </div>
            <div className="p-6 md:p-7 flex-1 flex flex-col justify-between gap-4">
              <div>
                <h3 className="font-display text-xl md:text-2xl font-bold text-[#00072d] dark:text-white">
                  {t.hero.gallery01Title}
                </h3>
                <p className="mt-2 text-sm text-[#051650]/85 dark:text-[#eef3ff]/80 leading-relaxed">
                  {t.hero.gallery01Desc}
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#123499] dark:text-[#5eaf73]">
                <span>{isLoggedIn ? t.nav.bookkeeping : t.hero.ctaPrimary}</span>
                <ArrowUpRight className="h-4 w-4" />
              </div>
            </div>
          </article>

          {/* Card 02: ZARA-inspired Fashion & Craft Atelier (Portrait Card) */}
          <article
            onClick={onOpenModules}
            className="md:col-span-5 group rounded-2xl border border-[#0a2472]/20 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/75 overflow-hidden flex flex-col cursor-pointer transition-colors hover:border-[#123499]"
          >
            <div className="relative aspect-4/3 w-full overflow-hidden bg-[#051650]">
              {!failedImgs.fashion ? (
                <img
                  src={FASHION_IMG}
                  alt={t.hero.gallery02Title}
                  referrerPolicy="no-referrer"
                  onError={() => markFailed('fashion')}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-white font-display text-xl p-6">
                  {t.hero.gallery02Title}
                </div>
              )}
            </div>
            <div className="p-6 md:p-7 flex-1 flex flex-col justify-between gap-4">
              <div>
                <h3 className="font-display text-xl font-bold text-[#00072d] dark:text-white">
                  {t.hero.gallery02Title}
                </h3>
                <p className="mt-2 text-sm text-[#051650]/85 dark:text-[#eef3ff]/80 leading-relaxed">
                  {t.hero.gallery02Desc}
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#123499] dark:text-[#5eaf73]">
                <span>{t.hero.ctaSecondary}</span>
                <ArrowUpRight className="h-4 w-4" />
              </div>
            </div>
          </article>

          {/* Card 03: Culinary Studio & Packaging UMKM */}
          <article className="md:col-span-5 rounded-2xl border border-[#0a2472]/20 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/75 overflow-hidden flex flex-col">
            <div className="relative aspect-4/3 w-full overflow-hidden bg-[#123499]">
              {!failedImgs.kuliner ? (
                <img
                  src={KULINER_IMG}
                  alt={t.hero.gallery03Title}
                  referrerPolicy="no-referrer"
                  onError={() => markFailed('kuliner')}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-white font-display text-xl p-6">
                  {t.hero.gallery03Title}
                </div>
              )}
            </div>
            <div className="p-6 md:p-7 flex-1">
              <h3 className="font-display text-xl font-bold text-[#00072d] dark:text-white">
                {t.hero.gallery03Title}
              </h3>
              <p className="mt-2 text-sm text-[#051650]/85 dark:text-[#eef3ff]/80 leading-relaxed">
                {t.hero.gallery03Desc}
              </p>
            </div>
          </article>

          {/* Card 04: Royal Navy Institutional Advisory & Curated Practice Hub */}
          <article className="md:col-span-7 rounded-2xl border border-[#120D54] dark:border-white/15 bg-gradient-to-br from-[#120D54] via-[#0a2472] to-[#051650] text-white p-5 sm:p-8 md:p-10 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <p className="text-xs font-semibold tracking-wider text-[#FFC700]">
                <CuanRapiWordmark /> · {t.hero.advisoryTag}
              </p>
              <h3 className="font-display text-2xl md:text-3xl font-bold leading-snug text-balance">
                {t.hero.gallery04Title}
              </h3>
              <p className="max-w-xl text-sm md:text-base text-white/85 leading-relaxed">
                {t.hero.gallery04Desc}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-white/15 pt-6">
              <div>
                <p className="font-semibold text-sm text-white">{t.hero.highlight1Title}</p>
                <p className="mt-1 text-xs text-white/75 leading-relaxed">
                  {t.hero.highlight1Desc}
                </p>
              </div>
              <div>
                <p className="font-semibold text-sm text-white">{t.hero.highlight3Title}</p>
                <p className="mt-1 text-xs text-white/75 leading-relaxed">
                  {t.hero.highlight3Desc}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenAiStudio}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFC700] hover:bg-[#eab308] px-4 sm:px-5 py-3 text-xs md:text-sm font-bold text-[#120D54] transition-colors max-w-full whitespace-normal sm:whitespace-nowrap text-center cursor-pointer"
              >
                <Sparkles className="h-4 w-4 shrink-0" />
                <span>{t.hero.ctaAiStudio}</span>
              </button>

              <button
                type="button"
                onClick={onStartBookkeeping}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 hover:bg-white/20 px-4 sm:px-5 py-3 text-xs md:text-sm font-semibold text-white transition-colors max-w-full whitespace-normal sm:whitespace-nowrap text-center cursor-pointer"
              >
                <span>{isLoggedIn ? t.nav.bookkeeping : t.hero.ctaPrimary}</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
