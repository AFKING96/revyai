import React, { memo } from 'react';
import { ArrowLeft, Play } from 'lucide-react';
import revyLogo from '@/assets/logos/revyai-logo-horizontal.webp';
import heroLabImg from '@/assets/images/hero-lab.webp';
import { LimeHighlight } from '@/components/ui/LimeHighlight';

interface HeroSectionProps {
  onWatchVideo?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = memo(({ onWatchVideo }) => {
  const scrollToHowItWorks = () => {
    const el = document.getElementById('how-it-works');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="hero"
      className="relative mx-auto max-w-6xl px-5 pt-6 pb-8 sm:px-8 sm:pt-7 md:pb-10"
    >
      {/* Top-left Official REVY AI Logo (Horizontal, transparent, no container) */}
      <div className="relative z-20 mb-6 flex justify-end md:mb-5">
        <a
          href="#hero"
          aria-label="Revy AI"
          className="inline-block focus:outline-none"
        >
          <img
            src={revyLogo}
            alt="Revy AI"
            width={423}
            height={112}
            loading="eager"
            decoding="sync"
            className="h-9 w-auto object-contain sm:h-11"
          />
        </a>
      </div>

      {/* Two-Column Editorial Hero Composition */}
      <div className="relative z-20 grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-8">
        {/* Right Column (RTL): Headline, Supporting Text, CTAs */}
        <div className="order-1 md:col-span-6 lg:col-span-6">
          <h1 className="hero-enter text-[2.65rem] font-extrabold leading-[1.14] tracking-tight text-[#17142F] sm:text-5xl lg:text-[3.55rem]">
            <span className="block">شريكك الذكي</span>
            <span className="block">في الرعاية</span>
            <span className="mt-1 inline-block">
              <LimeHighlight variant="hero">الصحية.</LimeHighlight>
            </span>
          </h1>

          <p className="hero-enter-delay-1 mt-5 max-w-md text-base leading-[1.85] font-normal text-[#4A4D68] sm:text-[1.06rem]">
            منصة ذكاء اصطناعي تساعد المعامل والمستشفيات والعيادات على التواصل مع
            العملاء، وتقديم المعلومات وحجز المواعيد على مدار الساعة.
          </p>

          <div className="hero-enter-delay-2 mt-7 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={scrollToHowItWorks}
              className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-gradient-to-l from-[#4F158E] to-[#6E21C2] px-6 py-3 text-sm font-bold text-white shadow-[0_10px_24px_rgba(91,24,154,0.28)] transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 sm:px-7 sm:py-3.5 sm:text-[0.95rem]"
            >
              <span>اكتشف كيف يعمل</span>
              <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" />
            </button>

            <button
              type="button"
              onClick={onWatchVideo}
              className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#171A38]/12 bg-[#FAF8F4] px-5 py-3 text-sm font-bold text-[#17142F] shadow-[0_6px_18px_rgba(23,26,56,0.06)] transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#6E02CC]/30 hover:bg-white sm:px-6 sm:py-3.5 sm:text-[0.95rem]"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full border-[1.75px] border-[#6E02CC] text-[#6E02CC] transition-transform duration-200 group-hover:scale-105">
                <Play className="h-3 w-3 fill-[#6E02CC]" />
              </span>
              <span>شاهد الفيديو</span>
            </button>
          </div>
        </div>

        {/* Left Column (RTL): Torn-Paper Laboratory Photographic Collage */}
        <div className="relative order-2 md:col-span-6 lg:col-span-6">
          <div className="relative mx-auto max-w-[520px] px-3 py-4">
            {/* Hand-drawn 4-point sparkle star near top-right of collage */}
            <svg
              viewBox="0 0 36 36"
              className="pointer-events-none absolute -top-2 right-2 z-20 h-8 w-8 text-[#17142F]/75"
              aria-hidden="true"
            >
              <path
                d="M18 3 L20.8 14.2 L32 17 L20.8 19.8 L18 31 L15.2 19.8 L4 17 L15.2 14.2 Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </svg>

            {/* Three electric-lime marker rays pointing toward headline */}
            <svg
              viewBox="0 0 48 64"
              className="pointer-events-none absolute top-14 -right-6 z-20 hidden h-16 w-12 sm:block"
              aria-hidden="true"
            >
              <path
                d="M8 18 L34 6 M6 34 L38 30 M10 50 L34 56"
                stroke="#DDF932"
                strokeWidth="6"
                strokeLinecap="round"
              />
            </svg>

            {/* Purple textured paper layer behind the photo */}
            <div
              className="paper-shadow-lg purple-paper-texture absolute inset-2 -rotate-[2.5deg] translate-y-1"
              style={{ clipPath: 'url(#torn-hero-backing)' }}
              aria-hidden="true"
            />

            {/* Main torn-paper laboratory photograph (LCP element: immediate paint, eager + fetchPriority high) */}
            <div className="paper-shadow relative z-10 rotate-[1.2deg]">
              <div
                className="overflow-hidden bg-[#E5E2DC]"
                style={{ clipPath: 'url(#torn-hero-photo)' }}
              >
                <img
                  src={heroLabImg}
                  alt="مختبر طبي ومجهر مع أنابيب اختبار"
                  width={960}
                  height={540}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="h-[260px] w-full object-cover object-center sm:h-[310px] md:h-[330px]"
                />
              </div>

              {/* Small electric-lime paper tape accent at top-left */}
              <div
                aria-hidden="true"
                className="absolute -top-2 left-8 z-20 h-6 w-20 -rotate-[16deg] bg-[#DDF932]/95 shadow-sm"
                style={{
                  clipPath:
                    'polygon(3% 10%, 96% 0%, 100% 85%, 94% 95%, 2% 100%, 0% 20%)',
                }}
              />
            </div>

            {/* Small hand-drawn black doodle strokes at bottom-left */}
            <svg
              viewBox="0 0 60 28"
              className="pointer-events-none absolute -bottom-2 left-2 z-20 h-7 w-14 text-[#17142F]"
              aria-hidden="true"
            >
              <path
                d="M8 22 L28 8 M20 24 L42 10 M34 22 L50 14"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
});

HeroSection.displayName = 'HeroSection';
