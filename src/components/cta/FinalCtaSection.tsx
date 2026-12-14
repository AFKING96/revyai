import React, { memo } from 'react';
import { m } from 'framer-motion';
import { ArrowLeft, Mail } from 'lucide-react';
import { LimeHighlight } from '@/components/ui/LimeHighlight';

interface FinalCtaSectionProps {
  onRequestDemo?: () => void;
  onContact?: () => void;
}

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = memo(
  ({ onRequestDemo, onContact }) => {
    return (
      <section
        id="final-cta"
        className="relative mt-8 pt-4"
        style={{ contain: 'layout style' }}
      >
        <div
          className="purple-cta-texture relative overflow-hidden pt-16 pb-14 text-white sm:pt-20 sm:pb-16"
          style={{ clipPath: 'url(#torn-cta-section)' }}
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-5 sm:px-8 md:grid-cols-12 md:gap-10">
            {/* Right Column (RTL): Headline with Electric-Lime Marker */}
            <m.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="relative md:col-span-6"
            >
              <h2 className="text-3xl font-extrabold leading-[1.3] sm:text-4xl lg:text-[2.65rem]">
                <span className="block">جاهز تطور تجربة</span>
                <span className="mt-2 inline-flex items-center gap-3">
                  <LimeHighlight variant="cta" className="text-[#171A38]">
                    عملائك؟
                  </LimeHighlight>

                  <svg
                    viewBox="0 0 92 48"
                    className="hidden h-11 w-20 shrink-0 sm:inline-block"
                    aria-hidden="true"
                  >
                    <path
                      d="M84 32 C66 42, 46 38, 38 22 M44 22 L37 20 L35 28"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M22 14 L8 8 M20 24 L4 26 M24 34 L12 42"
                      stroke="#DDF932"
                      strokeWidth="4.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h2>
            </m.div>

            {/* Left Column (RTL): Supporting Text & CTA Buttons */}
            <m.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.45, delay: 0.08, ease: 'easeOut' }}
              className="md:col-span-6"
            >
              <p className="max-w-lg text-base leading-[1.85] text-white/92 sm:text-[1.06rem]">
                انضم إلى المؤسسات التي تعتمد على{' '}
                <span dir="ltr" className="inline-block font-semibold">
                  Revy AI
                </span>{' '}
                في تقديم خدمة أسرع وأذكى.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={onRequestDemo}
                  className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-[#DDF932] px-6 py-3 text-sm font-extrabold text-[#171A38] shadow-[0_10px_24px_rgba(0,0,0,0.2)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#e7ff4d] sm:px-7 sm:py-3.5 sm:text-[0.95rem]"
                >
                  <span>اطلب عرض توضيحي</span>
                  <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" />
                </button>

                <button
                  type="button"
                  onClick={onContact}
                  className="inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#171A38] shadow-[0_10px_24px_rgba(0,0,0,0.16)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#FAF8F4] sm:px-6 sm:py-3.5 sm:text-[0.95rem]"
                >
                  <Mail className="h-4 w-4 text-[#171A38]" strokeWidth={2} />
                  <span>تواصل معنا</span>
                </button>
              </div>
            </m.div>
          </div>
        </div>
      </section>
    );
  },
);

FinalCtaSection.displayName = 'FinalCtaSection';
