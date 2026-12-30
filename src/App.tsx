import React, { lazy, Suspense, useCallback, useState } from 'react';
import { TornPaperDefs } from '@/components/ui/TornPaper';
import { ScrollPath } from '@/components/scroll-path/ScrollPath';
import { HeroSection } from '@/components/hero/HeroSection';
import type { ModalKind } from '@/components/ui/ActionModal';
import type { HealthcareServiceItem } from '@/data/services';
import RevyLayer from '@/revy/RevyLayer';

const BelowFoldSections = lazy(
  () => import('@/components/layout/BelowFoldSections'),
);
const ActionModal = lazy(() => import('@/components/ui/ActionModal'));

export const App: React.FC = () => {
  const [modalKind, setModalKind] = useState<ModalKind>(null);
  const [modalContext, setModalContext] = useState<string | undefined>(
    undefined,
  );

  const openModal = useCallback((kind: ModalKind, context?: string) => {
    setModalContext(context);
    setModalKind(kind);
  }, []);

  const handleWatchVideo = useCallback(() => openModal('video'), [openModal]);
  const handleRequestDemo = useCallback(() => openModal('demo'), [openModal]);
  const handleContact = useCallback(() => openModal('contact'), [openModal]);
  const handleCloseModal = useCallback(() => setModalKind(null), []);
  const handleSelectService = useCallback(
    (service: HealthcareServiceItem) => {
      openModal('demo', service.title);
    },
    [openModal],
  );

  return (
    <div className="paper-grain-bg relative min-h-screen overflow-x-clip">
      <TornPaperDefs />

      {/* Website Sections (no root z-index trap so ScrollPath z-[15] and content z-20 interleave cleanly) */}
      <main className="relative">
        {/* 1. Hero (Critical above-the-fold, zero animation-library blocking) */}
        <HeroSection onWatchVideo={handleWatchVideo} />

        {/* 2–6. Below-the-fold sections loaded asynchronously */}
        <Suspense
          fallback={<div className="min-h-[1200px]" aria-hidden="true" />}
        >
          <BelowFoldSections
            onSelectService={handleSelectService}
            onRequestDemo={handleRequestDemo}
            onContact={handleContact}
          />
        </Suspense>
      </main>

      {/* Layer 2: Dedicated Independent SVG Journey Path (above section backgrounds, below interactive content/mascot) */}
      <ScrollPath />

      {/* Layer 3: Reserved Highest Layer for Future Three.js Revy Mascot */}
      <div
        id="revy-mascot-layer"
        data-mascot-layer
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30"
      >
        <RevyLayer />
      </div>

      {modalKind && (
        <Suspense fallback={null}>
          <ActionModal
            kind={modalKind}
            contextTitle={modalContext}
            onClose={handleCloseModal}
          />
        </Suspense>
      )}
    </div>
  );
};

export default App;
