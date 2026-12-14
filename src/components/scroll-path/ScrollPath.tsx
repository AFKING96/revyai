import React, { memo, useEffect, useRef, useState } from 'react';

export interface PathCheckpoint {
  id: string;
  cx: number;
  cy: number;
}

export const SCROLL_PATH_IDS = {
  desktop: 'revy-scroll-journey-path',
  mobile: 'revy-scroll-journey-path-mobile',
} as const;

interface ComputedPath {
  width: number;
  height: number;
  breakpoint: 'desktop' | 'tablet' | 'mobile';
  d: string;
  checkpoints: PathCheckpoint[];
}

interface SectionBox {
  top: number;
  bottom: number;
  height: number;
}

interface Pt {
  x: number;
  y: number;
}

/**
 * Centripetal Catmull-Rom spline (alpha = 0.5) converted to SVG cubic Bézier (`C`)
 * segments. Guarantees smooth tangent continuity with zero loops, zero cusps,
 * zero flat straightaways, and proportional turning radiuses at any viewport width.
 */
function buildCentripetalSpline(pts: Pt[]): string {
  if (pts.length < 2) return '';
  const r = (n: number) => Math.round(n);
  const out: string[] = [`M ${r(pts[0].x)} ${r(pts[0].y)}`];

  const dist = (a: Pt, b: Pt) =>
    Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));

  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = i === 0 ? { x: 2 * pts[0].x - pts[1].x, y: 2 * pts[0].y - pts[1].y } : pts[i - 1];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 =
      i === pts.length - 2
        ? { x: 2 * p2.x - p1.x, y: 2 * p2.y - p1.y }
        : pts[i + 2];

    const d1 = Math.sqrt(dist(p0, p1));
    const d2 = Math.sqrt(dist(p1, p2));
    const d3 = Math.sqrt(dist(p2, p3));

    const t1x = (p2.x - p1.x) / d2 + (p1.x - p0.x) / d1;
    const t1y = (p2.y - p1.y) / d2 + (p1.y - p0.y) / d1;
    const t2x = (p3.x - p2.x) / d3 + (p2.x - p1.x) / d2;
    const t2y = (p3.y - p2.y) / d3 + (p2.y - p1.y) / d2;

    const scale1 = d2 / 3.4;
    const scale2 = d2 / 3.4;

    const cp1x = p1.x + t1x * scale1 * 0.5;
    const cp1y = p1.y + t1y * scale1 * 0.5;
    const cp2x = p2.x - t2x * scale2 * 0.5;
    const cp2y = p2.y - t2y * scale2 * 0.5;

    out.push(`C ${r(cp1x)} ${r(cp1y)}, ${r(cp2x)} ${r(cp2y)}, ${r(p2.x)} ${r(p2.y)}`);
  }

  return out.join(' ');
}

function measureSection(
  id: string,
  containerTop: number,
): SectionBox | null {
  const el = document.getElementById(id);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return {
    top: r.top - containerTop,
    bottom: r.bottom - containerTop,
    height: r.height,
  };
}

/**
 * Desktop (>= 1024px): Broad, continuous circular/oval flow across
 * 1366px, 1440px, 1600px, and 1920px viewports.
 */
function buildDesktopPath(
  W: number,
  H: number,
  s: Record<string, SectionBox>,
): ComputedPath {
  const contentW = Math.min(1152, W - 32);
  const left = (W - contentW) / 2;
  const right = left + contentW;

  const hero = s.hero;
  const stats = s.statistics;
  const about = s.about;
  const services = s.services;
  const steps = s['how-it-works'];
  const cta = s['final-cta'];

  const r = (n: number) => Math.round(n);
  const outerLeftX = r(Math.max(14, left - 20));
  const outerRightX = r(Math.min(W - 14, right + 28));

  const m0: PathCheckpoint = { id: 'hero-exit', cx: r(left + contentW * 0.48), cy: r(hero.bottom - 20) };
  const m1: PathCheckpoint = { id: 'stats-left', cx: outerLeftX, cy: r(stats.top + stats.height * 0.52) };
  const m2: PathCheckpoint = { id: 'about-top', cx: outerRightX, cy: r(about.top + about.height * 0.36) };
  const m3: PathCheckpoint = { id: 'about-bottom', cx: r(Math.min(W - 44, right - 90)), cy: r(services.top - 18) };
  const m4: PathCheckpoint = { id: 'services-left', cx: outerLeftX, cy: r(services.top + services.height * 0.44) };
  const m5: PathCheckpoint = { id: 'services-bottom', cx: r(left + 72), cy: r(steps.top - 12) };
  const m6: PathCheckpoint = { id: 'steps-bottom', cx: r(Math.min(W - 28, right - 18)), cy: r(cta.top - 4) };

  const waypoints: Pt[] = [
    { x: m0.cx, y: m0.cy },
    { x: m1.cx, y: m1.cy },
    { x: r(left + contentW * 0.48), y: r((stats.bottom + about.top) / 2 + 16) },
    { x: m2.cx, y: m2.cy },
    { x: m3.cx, y: m3.cy },
    { x: r(left + contentW * 0.36), y: r(services.top - 14) },
    { x: m4.cx, y: m4.cy },
    { x: m5.cx, y: m5.cy },
    { x: outerRightX, y: r(steps.top + 8) },
    { x: m6.cx, y: m6.cy },
  ];

  return {
    width: W,
    height: H,
    breakpoint: 'desktop',
    d: buildCentripetalSpline(waypoints),
    checkpoints: [m0, m1, m2, m3, m4, m5, m6],
  };
}

/**
 * Tablet (768px - 1023px): Smooth oval curves tuned for 2x2 Services layout.
 */
function buildTabletPath(
  W: number,
  H: number,
  s: Record<string, SectionBox>,
): ComputedPath {
  const leftX = 12;
  const rightX = W - 12;
  const r = (n: number) => Math.round(n);

  const hero = s.hero;
  const stats = s.statistics;
  const about = s.about;
  const services = s.services;
  const steps = s['how-it-works'];
  const cta = s['final-cta'];

  const m0: PathCheckpoint = { id: 't-hero', cx: r(W * 0.48), cy: r(hero.bottom - 14) };
  const m1: PathCheckpoint = { id: 't-stats', cx: leftX, cy: r(stats.top + stats.height * 0.5) };
  const m2: PathCheckpoint = { id: 't-about', cx: rightX, cy: r(about.top + about.height * 0.45) };
  const m3: PathCheckpoint = { id: 't-services', cx: leftX, cy: r(services.top + services.height * 0.4) };
  const m4: PathCheckpoint = { id: 't-steps', cx: r(rightX - 10), cy: r(cta.top - 4) };

  const waypoints: Pt[] = [
    { x: m0.cx, y: m0.cy },
    { x: m1.cx, y: m1.cy },
    { x: r(W * 0.5), y: r(stats.bottom + 10) },
    { x: m2.cx, y: m2.cy },
    { x: r(W * 0.5), y: r(services.top - 8) },
    { x: m3.cx, y: m3.cy },
    { x: r(W * 0.5), y: r(steps.top - 10) },
    { x: rightX, y: r(steps.top + steps.height * 0.45) },
    { x: m4.cx, y: m4.cy },
  ];

  return {
    width: W,
    height: H,
    breakpoint: 'tablet',
    d: buildCentripetalSpline(waypoints),
    checkpoints: [m0, m1, m2, m3, m4],
  };
}

/**
 * Mobile (< 768px): Horizontal sweeps in inter-section gaps; vertical runs in outer 10px margin.
 */
function buildMobilePath(
  W: number,
  H: number,
  s: Record<string, SectionBox>,
): ComputedPath {
  const leftX = 10;
  const rightX = W - 10;
  const r = (n: number) => Math.round(n);
  const KAPPA = 0.55228;

  const hero = s.hero;
  const stats = s.statistics;
  const about = s.about;
  const services = s.services;
  const steps = s['how-it-works'];
  const cta = s['final-cta'];

  const m0 = { id: 'm-hero', cx: r(W * 0.5), cy: r(hero.bottom - 12) };
  const m1 = { id: 'm-stats', cx: leftX, cy: r(stats.top + stats.height * 0.5) };
  const m2 = { id: 'm-about', cx: rightX, cy: r(about.top + about.height * 0.45) };
  const m3 = { id: 'm-services', cx: leftX, cy: r(services.top + services.height * 0.35) };
  const m4 = { id: 'm-steps', cx: r(rightX - 6), cy: r(cta.top - 4) };

  const g1 = r(stats.bottom + 8);
  const g2 = r(services.top - 8);
  const g3 = r(steps.top - 8);

  const d = [
    `M ${m0.cx} ${m0.cy}`,
    `C ${r(m0.cx - (m0.cx - leftX) * KAPPA)} ${r(hero.bottom - 2)}, ${leftX} ${r(stats.top + 10)}, ${m1.cx} ${m1.cy}`,
    `C ${leftX} ${r(stats.bottom - 4)}, ${r(leftX + 24)} ${g1}, ${r(W * 0.5)} ${g1}`,
    `C ${r(rightX - 24)} ${g1}, ${rightX} ${r(about.top + 12)}, ${m2.cx} ${m2.cy}`,
    `C ${rightX} ${r(about.bottom - 12)}, ${r(rightX - 24)} ${g2}, ${r(W * 0.5)} ${g2}`,
    `C ${r(leftX + 24)} ${g2}, ${leftX} ${r(services.top + 20)}, ${m3.cx} ${m3.cy}`,
    `C ${leftX} ${r(services.bottom - 20)}, ${r(leftX + 24)} ${g3}, ${r(W * 0.5)} ${g3}`,
    `C ${r(rightX - 24)} ${g3}, ${rightX} ${r(steps.top + 20)}, ${rightX} ${r(steps.top + steps.height * 0.5)}`,
    `C ${rightX} ${r(steps.bottom - 12)}, ${r(m4.cx + 12)} ${m4.cy}, ${m4.cx} ${m4.cy}`,
  ].join(' ');

  return {
    width: W,
    height: H,
    breakpoint: 'mobile',
    d,
    checkpoints: [m0, m1, m2, m3, m4],
  };
}

/**
 * Helper for future Three.js mascot integration:
 * Returns { x, y } in SVG pixel coordinates for a normalized scroll progress [0..1].
 */
export function getScrollPathPointAtProgress(
  progress: number,
  isMobile = false,
): { x: number; y: number } | null {
  const pathId = isMobile ? SCROLL_PATH_IDS.mobile : SCROLL_PATH_IDS.desktop;
  const pathEl = document.getElementById(pathId) as SVGPathElement | null;
  if (!pathEl) return null;

  const clamped = Math.max(0, Math.min(1, progress));
  const totalLength = pathEl.getTotalLength();
  const pt = pathEl.getPointAtLength(clamped * totalLength);
  return { x: pt.x, y: pt.y };
}

export const ScrollPath: React.FC = memo(() => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const maskRectRef = useRef<SVGRectElement | null>(null);
  const [computed, setComputed] = useState<ComputedPath | null>(null);

  useEffect(() => {
    let scrollRafId = 0;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const updateMaskProgress = () => {
      scrollRafId = 0;
      const rectEl = maskRectRef.current;
      if (!rectEl) return;
      if (prefersReduced) {
        rectEl.setAttribute('transform', 'scale(1, 1)');
        return;
      }
      const docH = Math.max(1, document.documentElement.scrollHeight);
      const visibleRatio = (window.scrollY + window.innerHeight * 0.92) / docH;
      const scaleY = Math.min(1, Math.max(0.28, visibleRatio));
      rectEl.setAttribute('transform', `scale(1, ${scaleY.toFixed(4)})`);
    };

    const onScroll = () => {
      if (!scrollRafId) {
        scrollRafId = requestAnimationFrame(updateMaskProgress);
      }
    };

    updateMaskProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (scrollRafId) cancelAnimationFrame(scrollRafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [computed]);

  useEffect(() => {
    let rafId = 0;

    const recalculate = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const container = containerRef.current;
        if (!container) return;

        const rect = container.getBoundingClientRect();
        const W = Math.round(rect.width);
        const H = Math.round(rect.height);
        if (W <= 0 || H <= 0) return;

        const ids = [
          'hero',
          'statistics',
          'about',
          'services',
          'how-it-works',
          'final-cta',
        ];
        const boxes: Record<string, SectionBox> = {};
        for (const id of ids) {
          const box = measureSection(id, rect.top);
          if (!box) return;
          boxes[id] = box;
        }

        const next =
          W < 768
            ? buildMobilePath(W, H, boxes)
            : W < 1024
              ? buildTabletPath(W, H, boxes)
              : buildDesktopPath(W, H, boxes);
        setComputed(next);
      });
    };

    recalculate();

    const ro = new ResizeObserver(recalculate);
    if (containerRef.current) {
      ro.observe(containerRef.current);
    }
    const mainEl = document.querySelector('main');
    if (mainEl) {
      ro.observe(mainEl);
    }

    window.addEventListener('resize', recalculate, { passive: true });
    if (document.fonts?.ready) {
      document.fonts.ready.then(recalculate).catch(() => {});
    }

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('resize', recalculate);
    };
  }, []);

  const isSmall = computed?.breakpoint === 'mobile';

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      data-scroll-path-container
      className="pointer-events-none absolute inset-0 z-[15]"
    >
      {computed && (
        <svg
          width={computed.width}
          height={computed.height}
          viewBox={`0 0 ${computed.width} ${computed.height}`}
          className="block h-full w-full"
        >
          <defs>
            <mask id="revy-scroll-reveal-mask">
              <rect
                ref={maskRectRef}
                x="0"
                y="0"
                width={computed.width}
                height={computed.height}
                fill="white"
                transform="scale(1, 0.24)"
              />
            </mask>
          </defs>

          {/* Subtle base dashed guide */}
          <path
            d={computed.d}
            fill="none"
            stroke="#6E02CC"
            strokeOpacity={isSmall ? 0.2 : 0.24}
            strokeWidth={isSmall ? 1.9 : 2.2}
            strokeDasharray={isSmall ? '6 6' : '7 7'}
            strokeLinecap="round"
          />

          {/* Progressive scroll-drawn dashed journey path */}
          <path
            id={isSmall ? SCROLL_PATH_IDS.mobile : SCROLL_PATH_IDS.desktop}
            d={computed.d}
            fill="none"
            stroke="#6E02CC"
            strokeOpacity={isSmall ? 0.65 : 0.78}
            strokeWidth={isSmall ? 1.9 : 2.2}
            strokeDasharray={isSmall ? '6 6' : '7 7'}
            strokeLinecap="round"
            mask="url(#revy-scroll-reveal-mask)"
          />

          {computed.checkpoints.map((cp) => (
            <circle
              key={cp.id}
              cx={cp.cx}
              cy={cp.cy}
              r={isSmall ? 6.5 : 7.5}
              fill="#DDF932"
              stroke="#17142F"
              strokeWidth={isSmall ? 1.6 : 1.9}
            />
          ))}
        </svg>
      )}
    </div>
  );
});

ScrollPath.displayName = 'ScrollPath';
