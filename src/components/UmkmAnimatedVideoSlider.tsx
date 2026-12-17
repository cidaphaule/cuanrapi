import { useEffect, useState } from 'react';
import {
  Bot,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
  Video,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { TranslationDict } from '../i18n/translations';

interface UmkmAnimatedVideoSliderProps {
  t: TranslationDict;
}

const SLIDE_DURATION_MS = 5500;

export function UmkmAnimatedVideoSlider({ t }: UmkmAnimatedVideoSliderProps) {
  const slides = t.hero.videoSlides;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setProgress(0);
  }, [activeIndex]);

  useEffect(() => {
    if (!isPlaying || slides.length === 0) return;
    const tickMs = 100;
    const step = (tickMs / SLIDE_DURATION_MS) * 100;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev + step >= 100) {
          setActiveIndex((idx) => (idx + 1) % slides.length);
          return 0;
        }
        return prev + step;
      });
    }, tickMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, slides.length]);

  const currentSlide = slides[activeIndex] ?? slides[0];
  if (!currentSlide) return null;

  const goPrev = () => {
    setActiveIndex((idx) => (idx - 1 + slides.length) % slides.length);
    setProgress(0);
  };

  const goNext = () => {
    setActiveIndex((idx) => (idx + 1) % slides.length);
    setProgress(0);
  };

  return (
    <div className="relative flex-1 min-h-[290px] overflow-hidden rounded-xl border border-white/25 bg-gradient-to-br from-[#06123a] via-[#120D54] to-[#0a2472] text-white flex flex-col justify-between shadow-lg">
      {/* Top Player Status & Controls Bar */}
      <div className="relative z-10 flex items-center justify-between gap-2 border-b border-white/15 bg-[#00072d]/55 px-4 py-2.5 backdrop-blur-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`h-2 w-2 rounded-full shrink-0 ${
              isPlaying ? 'bg-[#5eaf73] animate-pulse' : 'bg-[#FFC700]'
            }`}
          />
          <span className="text-[10px] font-bold tracking-wider text-[#FFC700] truncate">
            {t.hero.videoControls.liveAnimationBadge}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={goPrev}
            aria-label={t.hero.videoControls.prev}
            title={t.hero.videoControls.prev}
            className="rounded-lg border border-white/20 bg-white/10 hover:bg-white/20 p-1.5 text-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? t.hero.videoControls.pause : t.hero.videoControls.play}
            title={isPlaying ? t.hero.videoControls.pause : t.hero.videoControls.play}
            className="inline-flex items-center gap-1 rounded-lg bg-[#FFC700] hover:bg-[#eab308] px-2.5 py-1 text-[11px] font-bold text-[#120D54] transition-colors cursor-pointer"
          >
            {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            <span>{isPlaying ? t.hero.videoControls.pause : t.hero.videoControls.play}</span>
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label={t.hero.videoControls.next}
            title={t.hero.videoControls.next}
            className="rounded-lg border border-white/20 bg-white/10 hover:bg-white/20 p-1.5 text-white transition-colors cursor-pointer"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Animated Scene Viewport */}
      <div className="relative flex-1 px-4 py-4 flex flex-col justify-between overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide.id}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-3"
          >
            {/* Dynamic Motion Graphic Scene per Slide */}
            <div className="relative h-32 w-full overflow-hidden rounded-lg border border-white/15 bg-[#00072d]/70 p-3 flex items-center justify-between gap-3">
              {activeIndex === 0 && (
                <>
                  {/* Animated MSME Storefront + Rising Profit Chart */}
                  <div className="flex items-center gap-3">
                    <motion.div
                      animate={isPlaying ? { y: [0, -4, 0] } : undefined}
                      transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                      className="flex h-14 w-14 items-center justify-center rounded-xl border border-[#FFC700]/40 bg-[#FFC700]/15 text-[#FFC700]"
                    >
                      <Store className="h-7 w-7" />
                    </motion.div>
                    <motion.div
                      animate={isPlaying ? { scale: [1, 1.07, 1] } : undefined}
                      transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
                      className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#5eaf73]/40 bg-[#5eaf73]/15 text-[#5eaf73]"
                    >
                      <Coffee className="h-6 w-6" />
                    </motion.div>
                  </div>

                  {/* Animated Rising Bar Chart */}
                  <div className="flex items-end gap-2 h-20 pr-2">
                    {[38, 56, 48, 76, 94].map((h, i) => (
                      <motion.div
                        key={i}
                        initial={{ height: 12 }}
                        animate={{ height: `${h}%` }}
                        transition={{ duration: 0.7, delay: i * 0.1 }}
                        className={`w-3.5 rounded-t-md ${
                          i === 4 ? 'bg-[#FFC700]' : i >= 2 ? 'bg-[#5eaf73]' : 'bg-[#60a5fa]'
                        }`}
                      />
                    ))}
                    <motion.div
                      animate={isPlaying ? { y: [0, -5, 0] } : undefined}
                      transition={{ duration: 1.8, repeat: Infinity }}
                      className="ml-1 flex h-8 w-8 items-center justify-center rounded-full bg-[#5eaf73] text-[#00072d]"
                    >
                      <TrendingUp className="h-4 w-4" />
                    </motion.div>
                  </div>
                </>
              )}

              {activeIndex === 1 && (
                /* Step 1 Animation: Company Login + CAPTCHA verification */
                <div className="flex w-full items-center justify-between gap-3">
                  <div className="space-y-1.5 flex-1">
                    <div className="h-5 rounded bg-white/15 px-2 flex items-center text-[10px] font-mono-num text-white/85">
                      PT Kopi Nusantara
                    </div>
                    <div className="flex items-center gap-2">
                      <motion.div
                        animate={isPlaying ? { opacity: [0.7, 1, 0.7] } : undefined}
                        transition={{ duration: 1.8, repeat: Infinity }}
                        className="rounded border border-[#FFC700]/60 bg-[#123499] px-2.5 py-1 font-mono-num text-xs font-extrabold tracking-widest text-[#FFC700]"
                      >
                        482915
                      </motion.div>
                      <span className="text-[10px] text-[#5eaf73] font-semibold">CAPTCHA OK</span>
                    </div>
                  </div>
                  <motion.div
                    animate={isPlaying ? { scale: [1, 1.08, 1] } : undefined}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#5eaf73]/50 bg-[#5eaf73]/20 text-[#5eaf73]"
                  >
                    <ShieldCheck className="h-7 w-7" />
                  </motion.div>
                </div>
              )}

              {activeIndex === 2 && (
                /* Step 2 Animation: Instant Nominal -> 6 Accounting Cycle */
                <div className="flex w-full items-center justify-between gap-3">
                  <motion.div
                    animate={isPlaying ? { x: [0, 4, 0] } : undefined}
                    transition={{ duration: 2.2, repeat: Infinity }}
                    className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2"
                  >
                    <Calculator className="h-5 w-5 text-[#FFC700]" />
                    <span className="font-mono-num text-xs font-bold text-white">Rp 250.000</span>
                  </motion.div>
                  <div className="flex flex-1 flex-wrap justify-end gap-1.5">
                    {['Jurnal', 'Buku Besar', 'Neraca', 'Laba Rugi'].map((step, idx) => (
                      <motion.span
                        key={step}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.12 }}
                        className="rounded-md bg-[#5eaf73]/20 border border-[#5eaf73]/50 px-2 py-0.5 text-[10px] font-semibold text-[#5eaf73]"
                      >
                        {step}
                      </motion.span>
                    ))}
                  </div>
                </div>
              )}

              {activeIndex === 3 && (
                /* Step 3 Animation: Streaming AI Tutor & 2-Way Founder Call */
                <div className="flex w-full items-center justify-between gap-3">
                  <motion.div
                    animate={isPlaying ? { y: [0, -3, 0] } : undefined}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="flex-1 rounded-xl border border-white/20 bg-[#123499]/70 p-2.5 space-y-1"
                  >
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#FFC700]">
                      <Bot className="h-3.5 w-3.5" />
                      <span>AI Streaming...</span>
                    </div>
                    <div className="h-1.5 w-4/5 rounded bg-white/40" />
                    <div className="h-1.5 w-3/5 rounded bg-[#5eaf73]/70" />
                  </motion.div>
                  <motion.div
                    animate={isPlaying ? { scale: [1, 1.07, 1] } : undefined}
                    transition={{ duration: 2.2, repeat: Infinity }}
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#FFC700]/50 bg-[#FFC700]/20 text-[#FFC700]"
                  >
                    <Video className="h-7 w-7" />
                  </motion.div>
                </div>
              )}
            </div>

            {/* Slide Title, Step Badge & Caption */}
            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#5eaf73]">
                <Sparkles className="h-3.5 w-3.5 text-[#FFC700]" />
                <span>{currentSlide.stepLabel}</span>
              </p>
              <h2 className="font-display text-base md:text-lg font-bold leading-snug text-white">
                {currentSlide.title}
              </h2>
              <p className="text-xs leading-relaxed text-white/80">
                {currentSlide.caption}
              </p>
            </div>

            {/* Highlights Strip */}
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {currentSlide.highlights.map((item) => (
                <span
                  key={item}
                  className="rounded-md border border-white/20 bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white/95"
                >
                  {item}
                </span>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Bottom Progress Bar & Clickable Slide Selector */}
        <div className="mt-4 space-y-2 pt-2 border-t border-white/15">
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full bg-[#FFC700] transition-all duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-num text-[10px] font-semibold text-white/75">
              {t.hero.videoControls.slideLabel} {activeIndex + 1} / {slides.length}
            </span>
            <div className="flex items-center gap-1.5">
              {slides.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    setProgress(0);
                  }}
                  aria-label={`${t.hero.videoControls.slideLabel} ${idx + 1}: ${slide.title}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === activeIndex
                      ? 'w-6 bg-[#FFC700]'
                      : 'w-2 bg-white/35 hover:bg-white/65'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
