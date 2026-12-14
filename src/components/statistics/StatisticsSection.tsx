import React, { memo, useEffect, useRef } from 'react';
import { animate, m, useInView } from 'framer-motion';
import { BarChart3, Clock, FlaskConical, MapPin } from 'lucide-react';
import {
  STATISTICS_DATA,
  type StatIconKey,
  type StatisticItem,
} from '@/data/statistics';

const STAT_ICONS: Record<StatIconKey, React.FC<{ className?: string }>> = {
  clock: ({ className }) => <Clock className={className} strokeWidth={1.9} />,
  chart: ({ className }) => (
    <BarChart3 className={className} strokeWidth={1.9} />
  ),
  flask: ({ className }) => (
    <FlaskConical className={className} strokeWidth={1.9} />
  ),
  pin: ({ className }) => <MapPin className={className} strokeWidth={1.9} />,
};

interface AnimatedStatValueProps {
  item: StatisticItem;
  inView: boolean;
}

const AnimatedStatValue: React.FC<AnimatedStatValueProps> = memo(
  ({ item, inView }) => {
    const spanRef = useRef<HTMLSpanElement | null>(null);

    useEffect(() => {
      if (!inView || !spanRef.current) return;
      const el = spanRef.current;

      const controls = animate(0, item.value, {
        duration: 0.9,
        ease: [0.22, 1, 0.36, 1],
        onUpdate(latest) {
          const rounded = Math.round(latest);
          if (item.displayOverride) {
            el.textContent = `${rounded}/7`;
          } else {
            el.textContent = `${item.prefix ?? ''}${rounded}${item.suffix ?? ''}`;
          }
        },
      });

      return () => controls.stop();
    }, [inView, item.displayOverride, item.prefix, item.suffix, item.value]);

    const initialText = item.displayOverride
      ? item.displayOverride
      : `${item.prefix ?? ''}${item.value}${item.suffix ?? ''}`;

    return (
      <span ref={spanRef} dir="ltr" className="tabular-nums">
        {initialText}
      </span>
    );
  },
);

AnimatedStatValue.displayName = 'AnimatedStatValue';

export const StatisticsSection: React.FC = memo(() => {
  const ref = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: 0.35 });

  return (
    <section
      id="statistics"
      ref={ref}
      aria-label="إحصائيات المنصة"
      className="relative mx-auto max-w-6xl px-4 py-4 sm:px-8"
      style={{ contain: 'layout style' }}
    >
      <m.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="paper-shadow relative z-20"
      >
        <div
          className="warm-paper-surface grid grid-cols-2 gap-y-5 px-4 py-6 sm:px-8 md:grid-cols-4 md:gap-y-0 md:py-5"
          style={{ clipPath: 'url(#torn-stats-strip)' }}
        >
          {STATISTICS_DATA.map((item, idx) => {
            const Icon = STAT_ICONS[item.icon];
            const showDivider = idx < STATISTICS_DATA.length - 1;

            return (
              <div
                key={item.id}
                className={`flex items-center justify-center gap-3.5 px-3 py-1 ${
                  showDivider ? 'md:border-l md:border-[#171A38]/12' : ''
                }`}
              >
                <div className="text-center">
                  <div className="text-2xl font-extrabold tracking-tight text-[#171A38] sm:text-[1.85rem]">
                    <AnimatedStatValue item={item} inView={isInView} />
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-[#4A4D68] sm:text-[0.82rem]">
                    {item.label}
                  </div>
                </div>
                <Icon className="h-7 w-7 shrink-0 text-[#7224D6] sm:h-8 sm:w-8" />
              </div>
            );
          })}
        </div>
      </m.div>
    </section>
  );
});

StatisticsSection.displayName = 'StatisticsSection';
