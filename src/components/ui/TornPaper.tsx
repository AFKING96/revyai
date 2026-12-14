import React from 'react';

/**
 * Reusable organic torn-paper SVG clipPaths and decorative masks.
 * Rendered once at the root of the app so any section can reference them via CSS clip-path.
 */
export const TornPaperDefs: React.FC = () => (
  <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
    <defs>
      {/* Hero laboratory photo torn-paper silhouette */}
      <clipPath id="torn-hero-photo" clipPathUnits="objectBoundingBox">
        <path d="M 0.03,0.08 L 0.14,0.03 L 0.25,0.06 L 0.36,0.02 L 0.48,0.05 L 0.62,0.01 L 0.76,0.04 L 0.89,0.02 L 0.97,0.07 L 0.99,0.22 L 0.96,0.38 L 0.99,0.55 L 0.95,0.72 L 0.98,0.88 L 0.92,0.95 L 0.78,0.98 L 0.64,0.94 L 0.50,0.98 L 0.35,0.94 L 0.20,0.98 L 0.07,0.94 L 0.02,0.84 L 0.04,0.68 L 0.01,0.50 L 0.05,0.34 L 0.01,0.19 Z" />
      </clipPath>

      {/* Purple backing paper behind hero photo */}
      <clipPath id="torn-hero-backing" clipPathUnits="objectBoundingBox">
        <path d="M 0.01,0.12 L 0.12,0.04 L 0.28,0.01 L 0.45,0.04 L 0.63,0.01 L 0.82,0.05 L 0.96,0.02 L 0.99,0.18 L 0.96,0.36 L 0.99,0.56 L 0.95,0.74 L 0.99,0.90 L 0.86,0.98 L 0.68,0.95 L 0.51,0.99 L 0.34,0.95 L 0.16,0.99 L 0.03,0.93 L 0.01,0.75 L 0.04,0.56 L 0.01,0.36 Z" />
      </clipPath>

      {/* Horizontal statistics torn-paper strip */}
      <clipPath id="torn-stats-strip" clipPathUnits="objectBoundingBox">
        <path d="M 0.005,0.10 L 0.04,0.03 L 0.09,0.09 L 0.15,0.02 L 0.22,0.08 L 0.29,0.03 L 0.37,0.09 L 0.45,0.02 L 0.53,0.08 L 0.61,0.02 L 0.69,0.09 L 0.77,0.03 L 0.85,0.08 L 0.92,0.02 L 0.97,0.08 L 0.995,0.14 L 0.992,0.88 L 0.96,0.95 L 0.89,0.91 L 0.81,0.97 L 0.73,0.91 L 0.65,0.97 L 0.57,0.91 L 0.49,0.97 L 0.41,0.91 L 0.33,0.97 L 0.25,0.91 L 0.17,0.97 L 0.09,0.91 L 0.03,0.96 L 0.005,0.89 Z" />
      </clipPath>

      {/* Service card photo torn top */}
      <clipPath id="torn-service-photo" clipPathUnits="objectBoundingBox">
        <path d="M 0.02,0.10 L 0.14,0.03 L 0.28,0.08 L 0.42,0.02 L 0.58,0.07 L 0.72,0.02 L 0.86,0.07 L 0.97,0.04 L 0.99,0.88 L 0.88,0.94 L 0.74,0.89 L 0.58,0.95 L 0.42,0.90 L 0.26,0.96 L 0.12,0.90 L 0.01,0.95 Z" />
      </clipPath>

      {/* Service card body torn paper */}
      <clipPath id="torn-service-card" clipPathUnits="objectBoundingBox">
        <path d="M 0.02,0.03 L 0.18,0.01 L 0.38,0.03 L 0.58,0.01 L 0.78,0.03 L 0.98,0.01 L 0.99,0.28 L 0.97,0.56 L 0.99,0.82 L 0.97,0.97 L 0.82,0.99 L 0.64,0.97 L 0.44,0.99 L 0.24,0.97 L 0.04,0.99 L 0.01,0.84 L 0.03,0.54 L 0.01,0.26 Z" />
      </clipPath>

      {/* Lavender How Revy Works panel */}
      <clipPath id="torn-steps-panel" clipPathUnits="objectBoundingBox">
        <path d="M 0.01,0.08 L 0.08,0.02 L 0.18,0.06 L 0.30,0.02 L 0.44,0.06 L 0.58,0.02 L 0.72,0.06 L 0.86,0.02 L 0.97,0.06 L 0.995,0.22 L 0.99,0.78 L 0.97,0.95 L 0.84,0.92 L 0.70,0.98 L 0.56,0.93 L 0.42,0.98 L 0.28,0.92 L 0.14,0.98 L 0.02,0.93 L 0.005,0.68 L 0.015,0.38 Z" />
      </clipPath>

      {/* Final CTA top torn edge */}
      <clipPath id="torn-cta-section" clipPathUnits="objectBoundingBox">
        <path d="M 0,0.09 L 0.04,0.03 L 0.09,0.08 L 0.14,0.02 L 0.20,0.07 L 0.26,0.02 L 0.32,0.08 L 0.38,0.02 L 0.45,0.07 L 0.52,0.01 L 0.58,0.07 L 0.65,0.02 L 0.72,0.07 L 0.79,0.02 L 0.86,0.08 L 0.93,0.02 L 1,0.07 L 1,1 L 0,1 Z" />
      </clipPath>
    </defs>
  </svg>
);
