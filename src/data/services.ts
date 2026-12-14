import clinicsImg from '@/assets/images/service-clinics.webp';
import insuranceImg from '@/assets/images/service-insurance.webp';
import labsImg from '@/assets/images/service-labs.webp';
import hospitalsImg from '@/assets/images/service-hospitals.webp';

export type ServiceIconKey = 'stethoscope' | 'shield' | 'flask' | 'heart-pulse';

export interface HealthcareServiceItem {
  id: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  width: number;
  height: number;
  icon: ServiceIconKey;
  hasLimeTape?: boolean;
  paperRotation: number;
}

/**
 * Editable healthcare service cards for Section 04 (RTL order: Hospitals -> Labs -> Insurance -> Clinics).
 */
export const HEALTHCARE_SERVICES: HealthcareServiceItem[] = [
  {
    id: 'hospitals',
    title: 'المستشفيات',
    description: 'تحسين تجربة المرضى وتخفيف الضغط على الفريق.',
    image: hospitalsImg,
    imageAlt: 'شاشة مراقبة طبية في المستشفى',
    width: 600,
    height: 450,
    icon: 'heart-pulse',
    paperRotation: 1.5,
  },
  {
    id: 'labs',
    title: 'المعامل الطبية',
    description: 'تقديم الأسعار، تعليمات التحاليل، وحجز المواعيد تلقائيًا.',
    image: labsImg,
    imageAlt: 'أنابيب اختبار في معمل طبي',
    width: 600,
    height: 400,
    icon: 'flask',
    paperRotation: -1.4,
  },
  {
    id: 'insurance',
    title: 'شركات التأمين',
    description: 'الرد على الاستفسارات وتسهيل الموافقات.',
    image: insuranceImg,
    imageAlt: 'مستندات وموافقات التأمين الطبي',
    width: 600,
    height: 450,
    icon: 'shield',
    paperRotation: 1.2,
  },
  {
    id: 'clinics',
    title: 'العيادات',
    description: 'التواصل مع المرضى وإدارة المواعيد بسهولة.',
    image: clinicsImg,
    imageAlt: 'غرفة استشارة طبية حديثة في عيادة',
    width: 600,
    height: 400,
    icon: 'stethoscope',
    hasLimeTape: true,
    paperRotation: -1.6,
  },
];

export type StepIconKey = 'message' | 'layers' | 'shield-check';

export interface HowItWorksStep {
  id: string;
  number: string;
  title: string;
  description: string;
  icon: StepIconKey;
}

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    id: 'receive',
    number: '01',
    title: 'استقبال رسالة العميل',
    description: 'يستقبل Revy رسالة العميل.',
    icon: 'message',
  },
  {
    id: 'understand',
    number: '02',
    title: 'فهم الطلب والوصول للمعلومة',
    description: 'يفهم طلب العميل ويصل إلى المعلومات المتاحة.',
    icon: 'layers',
  },
  {
    id: 'respond',
    number: '03',
    title: 'الرد فورًا أو تنفيذ الإجراء',
    description: 'يقدم الرد المناسب أو ينفذ الإجراء المطلوب.',
    icon: 'shield-check',
  },
];
