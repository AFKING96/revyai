export type StatIconKey = 'clock' | 'chart' | 'flask' | 'pin';

export interface StatisticItem {
  id: string;
  value: number;
  prefix?: string;
  suffix?: string;
  displayOverride?: string;
  label: string;
  icon: StatIconKey;
}

/**
 * Editable statistics data for Section 02.
 * Note: Reference values to be verified by the business before public launch.
 */
export const STATISTICS_DATA: StatisticItem[] = [
  {
    id: 'support',
    value: 24,
    displayOverride: '24/7',
    label: 'دعم وتشغيل',
    icon: 'clock',
  },
  {
    id: 'satisfaction',
    value: 98,
    suffix: '%',
    label: 'رضا العملاء',
    icon: 'chart',
  },
  {
    id: 'labs',
    value: 15,
    prefix: '+',
    label: 'معمل',
    icon: 'flask',
  },
  {
    id: 'branches',
    value: 50,
    prefix: '+',
    label: 'فرع',
    icon: 'pin',
  },
];
