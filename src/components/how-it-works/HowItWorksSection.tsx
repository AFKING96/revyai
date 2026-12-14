import React, { memo } from 'react';
import { m } from 'framer-motion';
import { Layers, MessageSquareMore, ShieldCheck } from 'lucide-react';
import { HOW_IT_WORKS_STEPS, type StepIconKey } from '@/data/services';
import { LimeHighlight } from '@/components/ui/LimeHighlight';

const STEP_ICONS: Record<StepIconKey, React.FC<{ className?: string }>> = {
  message: ({ className }) => (
    <MessageSquareMore className={className} strokeWidth={2} />
  ),
  layers: ({ className }) => <Layers className={className} strokeWidth={2} />,
  'shield-check': ({ className }) => (
    <ShieldCheck className={className} strokeWidth={2} />
  ),
};

const CurvedStepArrow: React.FC = () => (
  <>
    <svg
      viewBox="0 0 42 24"
      className="hidden h-6 w-10 shrink-0 text-[#171A38]/75 md:block"
      aria-hidden="true"
    >
      <path
        d="M38 14 C27 6, 15 6, 6 13 M11 8 L5 13.5 L12 17"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
    <svg
      viewBox="0 0 24 32"
      className="my-1 h-7 w-5 shrink-0 text-[#171A38]/65 md:hidden"
      aria-hidden="true"
    >
      <path
        d="M12 3 C15 11, 14 20, 12 27 M7 22 L12 28 L17 22"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </>
);

export const HowItWorksSection: React.FC = memo(() => {
  return (
    <section
      id="how-it-works"
      className="relative mx-auto max-w-6xl px-5 py-10 sm:px-8 md:py-12"
      style={{ contain: 'layout style' }}
    >
      <div className="relative z-20 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-7">
        {/* Right Column (RTL): Title Block */}
        <m.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="text-right lg:col-span-4"
        >
          <h2 className="text-3xl font-extrabold leading-[1.3] text-[#171A38] sm:text-[2.25rem]">
            <span>كيف يعمل </span>
            <LimeHighlight variant="steps">
              <span dir="ltr" className="inline-block">
                Revy
              </span>
            </LimeHighlight>
            <span>؟</span>
          </h2>
          <p className="mt-3 text-sm font-medium text-[#4A4D68] sm:text-base">
            من أول رسالة.. إلى إنجاز المهمة.
          </p>
        </m.div>

        {/* Left Column (RTL): Lavender Torn-Paper 3-Step Panel */}
        <m.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="paper-shadow lg:col-span-8"
        >
          <div
            className="lavender-paper-surface flex flex-col items-center justify-between gap-4 px-5 py-8 sm:px-8 md:flex-row md:gap-2 md:py-7"
            style={{ clipPath: 'url(#torn-steps-panel)' }}
          >
            {HOW_IT_WORKS_STEPS.map((step, idx) => {
              const Icon = STEP_ICONS[step.icon];
              return (
                <React.Fragment key={step.id}>
                  <div className="flex flex-1 flex-col items-center text-center md:items-start md:text-right">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl font-extrabold tracking-tight text-[#171A38] sm:text-[1.7rem]">
                        {step.number}
                      </span>
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl shadow-xs ${
                          idx === 2
                            ? 'bg-[#7224D6] text-white'
                            : 'border border-[#7224D6]/20 bg-white/85 text-[#7224D6]'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>

                    <h3 className="mt-3 text-[0.95rem] font-extrabold leading-snug text-[#171A38]">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#4A4D68]">
                      {step.description}
                    </p>
                  </div>

                  {idx < HOW_IT_WORKS_STEPS.length - 1 && <CurvedStepArrow />}
                </React.Fragment>
              );
            })}
          </div>
        </m.div>
      </div>
    </section>
  );
});

HowItWorksSection.displayName = 'HowItWorksSection';
