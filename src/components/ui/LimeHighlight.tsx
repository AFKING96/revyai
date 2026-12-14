import React from 'react';

interface LimeHighlightProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'hero' | 'about' | 'services' | 'steps' | 'cta';
}

/**
 * Irregular hand-painted electric-lime marker highlight behind key words.
 */
export const LimeHighlight: React.FC<LimeHighlightProps> = ({
  children,
  className = '',
  variant = 'hero',
}) => {
  const paths: Record<NonNullable<LimeHighlightProps['variant']>, string> = {
    hero: 'M4 14 C28 6, 95 4, 188 7 C202 8, 206 16, 203 34 C201 50, 194 58, 178 58 C122 57, 45 60, 12 56 C2 55, 1 36, 4 14 Z',
    about: 'M6 12 C42 5, 132 4, 192 8 C203 9, 205 21, 201 40 C198 54, 186 58, 168 57 C110 56, 38 59, 10 54 C2 52, 2 28, 6 12 Z',
    services: 'M5 13 C55 5, 145 6, 195 9 C204 10, 205 24, 202 42 C199 54, 185 57, 164 56 C102 55, 36 58, 9 53 C2 51, 1 29, 5 13 Z',
    steps: 'M6 10 C48 4, 138 5, 194 9 C203 10, 204 22, 200 42 C197 54, 182 57, 158 56 C98 55, 35 57, 10 52 C3 50, 2 24, 6 10 Z',
    cta: 'M4 11 C40 3, 140 5, 194 7 C204 8, 206 20, 202 44 C199 56, 188 59, 168 58 C108 56, 36 60, 8 55 C1 53, 1 27, 4 11 Z',
  };

  return (
    <span className={`relative inline-block px-2.5 py-0.5 ${className}`}>
      <svg
        aria-hidden="true"
        viewBox="0 0 208 64"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -inset-x-2 -inset-y-1 h-[calc(100%+8px)] w-[calc(100%+16px)] -rotate-[1.2deg]"
      >
        <path d={paths[variant]} fill="#DDF932" />
      </svg>
      <span className="relative z-10">{children}</span>
    </span>
  );
};
