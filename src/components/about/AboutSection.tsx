import React, { memo } from 'react';
import { m } from 'framer-motion';
import revyLogo from '@/assets/logos/revyai-logo-horizontal.webp';
import revyIcon from '@/assets/logos/revyai-icon.webp';
import { LimeHighlight } from '@/components/ui/LimeHighlight';

export const AboutSection: React.FC = memo(() => {
  return (
    <section
      id="about"
      className="relative mx-auto max-w-6xl px-5 py-9 sm:px-8 md:py-12"
      style={{ contain: 'layout style' }}
    >
      <div className="relative z-20 grid grid-cols-1 items-center gap-12 md:grid-cols-12 md:gap-10">
        {/* Right Column (RTL): Heading + Supporting Text + Reserved Mascot Space */}
        <m.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="relative md:col-span-5"
        >
          {/* Three electric-lime rays near heading */}
          <svg
            viewBox="0 0 56 56"
            className="pointer-events-none absolute -top-6 -left-2 hidden h-14 w-14 sm:block"
            aria-hidden="true"
          >
            <path
              d="M12 44 L24 14 M26 46 L46 22 M34 50 L52 38"
              stroke="#DDF932"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
          </svg>

          <h2 className="text-4xl font-extrabold leading-[1.2] text-[#171A38] sm:text-[2.75rem]">
            <span className="block">ما هو</span>
            <span className="mt-1 inline-flex items-center gap-2">
              <LimeHighlight variant="about">
                <span dir="ltr" className="inline-block">
                  Revy AI
                </span>
              </LimeHighlight>
              <span>؟</span>
            </span>
          </h2>

          <p className="mt-5 max-w-sm text-base leading-[1.85] text-[#4A4D68] sm:text-[1.06rem]">
            مساعد ذكي يعمل مع فريقك لتقديم تجربة أسرع، أدق، وأكثر كفاءة لعملائك.
          </p>

          {/* Reserved visual space for future lazy-loaded Three.js Revy mascot integration */}
          <div
            data-mascot-slot="about"
            aria-hidden="true"
            className="hidden h-6 md:block"
          />
        </m.div>

        {/* Left Column (RTL): Floating AI Conversation Interface on Layered Paper */}
        <m.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="relative md:col-span-7"
        >
          <div className="relative mx-auto max-w-[470px] px-4 py-6">
            {/* Purple textured torn-paper backing */}
            <div
              className="paper-shadow-lg purple-paper-texture absolute inset-1 -rotate-[2deg]"
              style={{ clipPath: 'url(#torn-hero-backing)' }}
              aria-hidden="true"
            />

            {/* Secondary layered white card peeking out behind */}
            <div
              aria-hidden="true"
              className="paper-shadow absolute inset-x-8 top-8 bottom-8 -translate-x-6 translate-y-2 -rotate-[4.5deg] rounded-2xl border border-[#171A38]/8 bg-[#FAF9F6]"
            />

            {/* Main Floating AI Chat Card */}
            <div className="paper-shadow relative z-10 -rotate-[1.5deg] rounded-2xl border border-[#171A38]/10 bg-white/98 p-4 sm:p-5">
              {/* Chat Header */}
              <div className="mb-4 flex items-center justify-between border-b border-[#171A38]/8 pb-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#7224D6]" />
                  <span className="h-2 w-2 rounded-full bg-[#171A38]/20" />
                </div>
                <img
                  src={revyLogo}
                  alt="Revy AI"
                  width={423}
                  height={112}
                  loading="lazy"
                  decoding="async"
                  className="h-5 w-auto object-contain"
                />
              </div>

              {/* Conversation Bubbles */}
              <div className="space-y-3.5 text-sm leading-relaxed sm:text-[0.92rem]">
                {/* User Message */}
                <div className="flex justify-start">
                  <div className="max-w-[82%] rounded-2xl rounded-tr-sm bg-[#F1EFF6] px-4 py-2.5 font-medium text-[#171A38] shadow-xs">
                    ممكن أعرف سعر تحليل السكر؟
                  </div>
                </div>

                {/* Revy AI Reply */}
                <div className="flex items-end justify-end gap-2.5">
                  <div className="max-w-[84%] rounded-2xl rounded-tl-sm bg-[#D8F2EE] px-4 py-3 font-medium text-[#171A38] shadow-xs">
                    طبعًا، سعر تحليل السكر هو 250 جنيه، تحب أحجز لك موعد مناسب؟
                  </div>
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#6E02CC]/15 bg-white shadow-xs">
                    <img
                      src={revyIcon}
                      alt=""
                      width={160}
                      height={149}
                      loading="lazy"
                      decoding="async"
                      className="h-5 w-auto object-contain"
                    />
                  </div>
                </div>
              </div>

              {/* Bottom Interface Typing/Status Indicator */}
              <div className="mt-4 flex items-center justify-end gap-1.5 pt-1">
                <span className="h-1.5 w-1.5 rounded-full bg-[#7224D6]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#7224D6]/65" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#7224D6]/40" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#171A38]/25" />
              </div>
            </div>
          </div>
        </m.div>
      </div>
    </section>
  );
});

AboutSection.displayName = 'AboutSection';
