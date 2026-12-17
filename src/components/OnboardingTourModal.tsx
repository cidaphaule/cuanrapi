import { useState } from 'react';
import { CheckCircle2, Compass, X } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';

interface OnboardingTourModalProps {
  t: TranslationDict;
  onClose: () => void;
}

export function OnboardingTourModal({ t, onClose }: OnboardingTourModalProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const steps = t.tour.steps;
  const current = steps[stepIdx];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#00072d]/70 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-2xl border border-[#0a2472]/25 dark:border-white/20 bg-[#eaf1ff] dark:bg-[#051650] p-6 md:p-7 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#0a2472]/10 dark:border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0a2472] text-white">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#00072d] dark:text-white">
                {t.tour.title}
              </h2>
              <p className="text-xs text-[#051650]/70 dark:text-[#eef3ff]/70">
                {t.tour.stepOf} {stepIdx + 1} / {steps.length}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close tour"
            className="rounded-lg p-1.5 text-[#051650]/60 dark:text-white/60 hover:bg-[#0a2472]/10 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="py-6">
          <h3 className="font-display text-xl font-bold text-[#00072d] dark:text-white">
            {current.title}
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-[#051650]/80 dark:text-[#eef3ff]/80">
            {current.body}
          </p>

          {/* Progress bar */}
          <div className="mt-6 flex gap-1.5">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  i <= stepIdx ? 'bg-[#0a2472] dark:bg-[#5eaf73]' : 'bg-[#0a2472]/15 dark:bg-white/15'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[#0a2472]/10 dark:border-white/10 pt-4">
          <button
            type="button"
            onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
            disabled={stepIdx === 0}
            className="rounded-lg px-4 py-2 text-sm font-medium text-[#051650] dark:text-white/80 hover:bg-[#0a2472]/5 disabled:opacity-35 cursor-pointer"
          >
            {t.tour.prev}
          </button>

          {stepIdx < steps.length - 1 ? (
            <button
              type="button"
              onClick={() => setStepIdx((s) => s + 1)}
              className="rounded-xl bg-[#0a2472] hover:bg-[#123499] dark:bg-[#1f47b2] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              {t.tour.next}
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#5eaf73] hover:bg-[#4e9961] px-5 py-2.5 text-sm font-semibold text-[#00072d] cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{t.tour.finish}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
