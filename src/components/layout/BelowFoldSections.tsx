import React from 'react';
import { domAnimation, LazyMotion, MotionConfig } from 'framer-motion';
import { StatisticsSection } from '@/components/statistics/StatisticsSection';
import { AboutSection } from '@/components/about/AboutSection';
import { ServicesSection } from '@/components/services/ServicesSection';
import { HowItWorksSection } from '@/components/how-it-works/HowItWorksSection';
import { FinalCtaSection } from '@/components/cta/FinalCtaSection';
import type { HealthcareServiceItem } from '@/data/services';

interface BelowFoldSectionsProps {
  onSelectService: (service: HealthcareServiceItem) => void;
  onRequestDemo: () => void;
  onContact: () => void;
}

/**
 * Dynamically loaded below-the-fold sections + Framer Motion runtime.
 * Keeps Framer Motion and lower-page assets out of the initial critical JS bundle.
 */
export const BelowFoldSections: React.FC<BelowFoldSectionsProps> = ({
  onSelectService,
  onRequestDemo,
  onContact,
}) => {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <StatisticsSection />
        <AboutSection />
        <ServicesSection onSelectService={onSelectService} />
        <HowItWorksSection />
        <FinalCtaSection onRequestDemo={onRequestDemo} onContact={onContact} />
      </MotionConfig>
    </LazyMotion>
  );
};

export default BelowFoldSections;
