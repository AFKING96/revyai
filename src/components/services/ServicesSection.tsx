import React, { memo } from 'react';
import { m } from 'framer-motion';
import {
  ArrowLeft,
  FlaskConical,
  HeartPulse,
  Shield,
  Stethoscope,
} from 'lucide-react';
import {
  HEALTHCARE_SERVICES,
  type HealthcareServiceItem,
  type ServiceIconKey,
} from '@/data/services';
import { LimeHighlight } from '@/components/ui/LimeHighlight';

const SERVICE_ICONS: Record<ServiceIconKey, React.FC<{ className?: string }>> =
  {
    stethoscope: ({ className }) => (
      <Stethoscope className={className} strokeWidth={2} />
    ),
    shield: ({ className }) => <Shield className={className} strokeWidth={2} />,
    flask: ({ className }) => (
      <FlaskConical className={className} strokeWidth={2} />
    ),
    'heart-pulse': ({ className }) => (
      <HeartPulse className={className} strokeWidth={2} />
    ),
  };

interface ServiceCardProps {
  service: HealthcareServiceItem;
  index: number;
  onSelectService?: (service: HealthcareServiceItem) => void;
}

const ServiceCard: React.FC<ServiceCardProps> = memo(
  ({ service, index, onSelectService }) => {
    const Icon = SERVICE_ICONS[service.icon];

    return (
      <m.article
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45, delay: index * 0.06, ease: 'easeOut' }}
        className="group relative flex flex-col pt-2"
      >
        {/* Subtle purple torn-paper backing peeking behind the card */}
        <div
          aria-hidden="true"
          className="purple-paper-texture absolute top-0 right-2 left-2 h-36 opacity-85 transition-transform duration-300 group-hover:-translate-y-1"
          style={{
            clipPath: 'url(#torn-service-photo)',
            transform: `rotate(${service.paperRotation}deg)`,
          }}
        />

        {/* Main Warm Off-White Torn-Paper Card (single-pass drop shadow) */}
        <div className="paper-shadow relative z-10 flex h-full flex-col transition-transform duration-300 group-hover:-translate-y-1">
          <div
            className="warm-paper-surface flex h-full flex-col pb-5"
            style={{ clipPath: 'url(#torn-service-card)' }}
          >
            {/* Top Torn-Paper Photo */}
            <div className="relative">
              <div
                className="overflow-hidden bg-[#E5E2DC]"
                style={{ clipPath: 'url(#torn-service-photo)' }}
              >
                <img
                  src={service.image}
                  alt={service.imageAlt}
                  width={service.width}
                  height={service.height}
                  loading="lazy"
                  decoding="async"
                  className="h-36 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              {/* Optional Electric-Lime Tape Accent (Clinics Card) */}
              {service.hasLimeTape && (
                <div
                  aria-hidden="true"
                  className="absolute -top-2 left-5 z-20 h-5 w-16 -rotate-[14deg] bg-[#DDF932]/95 shadow-xs"
                  style={{
                    clipPath:
                      'polygon(3% 10%, 96% 0%, 100% 85%, 94% 95%, 2% 100%, 0% 20%)',
                  }}
                />
              )}

              {/* Floating White Icon Container */}
              <div className="absolute -bottom-4 left-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-[#171A38]/8 bg-white shadow-[0_6px_14px_rgba(23,26,56,0.1)] transition-transform duration-300 group-hover:scale-105">
                <Icon className="h-5 w-5 text-[#7224D6]" />
              </div>
            </div>

            {/* Card Content */}
            <div className="mt-6 flex flex-1 flex-col justify-between px-4 text-right">
              <div>
                <h3 className="text-lg font-extrabold text-[#171A38]">
                  {service.title}
                </h3>
                <p className="mt-1.5 text-[0.84rem] leading-[1.7] text-[#4A4D68]">
                  {service.description}
                </p>
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => onSelectService?.(service)}
                  aria-label={`اكتشف حلول ${service.title}`}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#171A38]/12 bg-white/80 text-[#171A38] transition-colors duration-200 group-hover:border-[#7224D6] group-hover:bg-[#7224D6] group-hover:text-white"
                >
                  <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </m.article>
    );
  },
);

ServiceCard.displayName = 'ServiceCard';

interface ServicesSectionProps {
  onSelectService?: (service: HealthcareServiceItem) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = memo(
  ({ onSelectService }) => {
    return (
      <section
        id="services"
        className="relative mx-auto max-w-6xl px-5 py-10 sm:px-8 md:py-12"
        style={{ contain: 'layout style' }}
      >
        {/* Centered Section Heading */}
        <m.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="relative z-20 mb-10 text-center md:mb-12"
        >
          <h2 className="text-3xl font-extrabold text-[#171A38] sm:text-4xl">
            <span>حلول ذكية </span>
            <LimeHighlight variant="services">لكل قطاع صحي.</LimeHighlight>
          </h2>
        </m.div>

        {/* Four Service Cards */}
        <div className="relative z-20 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {HEALTHCARE_SERVICES.map((service, index) => (
            <ServiceCard
              key={service.id}
              service={service}
              index={index}
              onSelectService={onSelectService}
            />
          ))}
        </div>
      </section>
    );
  },
);

ServicesSection.displayName = 'ServicesSection';
