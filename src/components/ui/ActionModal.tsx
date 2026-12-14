import React, { useState } from 'react';
import { AnimatePresence, domAnimation, LazyMotion, m } from 'framer-motion';
import { CheckCircle2, Play, X } from 'lucide-react';

export type ModalKind = 'video' | 'demo' | 'contact' | null;

interface ActionModalProps {
  kind: ModalKind;
  contextTitle?: string;
  onClose: () => void;
}

export const ActionModal: React.FC<ActionModalProps> = ({
  kind,
  contextTitle,
  onClose,
}) => {
  const [submitted, setSubmitted] = useState(false);

  const handleClose = () => {
    setSubmitted(false);
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <LazyMotion features={domAnimation} strict>
      <AnimatePresence>
      {kind && (
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171A38]/50 p-4"
          onClick={handleClose}
        >
          <m.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl border border-[#171A38]/10 bg-[#FAF8F4] p-6 text-right shadow-2xl"
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="إغلاق"
              className="absolute top-4 left-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#171A38]/12 bg-white text-[#171A38] hover:bg-[#F1EFF6]"
            >
              <X className="h-4 w-4" />
            </button>

            {kind === 'video' ? (
              <div>
                <h3 className="text-xl font-extrabold text-[#171A38]">
                  شاهد كيف يعمل Revy AI
                </h3>
                <p className="mt-1.5 text-sm text-[#4A4D68]">
                  جولة سريعة في تجربة الرد التلقائي وحجز المواعيد للقطاع الصحي.
                </p>
                <div className="mt-4 flex aspect-video flex-col items-center justify-center rounded-xl bg-gradient-to-br from-[#53168F] to-[#7C2AE8] p-6 text-center text-white">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#DDF932] text-[#171A38] shadow-lg">
                    <Play className="h-6 w-6 fill-[#171A38]" />
                  </div>
                  <p className="mt-3 text-sm font-bold">
                    الفيديو التعريفي قيد التجهيز للإطلاق الرسمي
                  </p>
                </div>
              </div>
            ) : submitted ? (
              <div className="py-6 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#7224D6]" />
                <h3 className="mt-3 text-xl font-extrabold text-[#171A38]">
                  تم استلام طلبك بنجاح
                </h3>
                <p className="mt-1.5 text-sm text-[#4A4D68]">
                  سيتواصل معك فريق Revy AI في أقرب وقت لتنسيق التفاصيل.
                </p>
                <button
                  type="button"
                  onClick={handleClose}
                  className="mt-5 cursor-pointer rounded-full bg-[#7224D6] px-6 py-2.5 text-sm font-bold text-white"
                >
                  حسناً
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <h3 className="text-xl font-extrabold text-[#171A38]">
                  {kind === 'demo' ? 'اطلب عرض توضيحي' : 'تواصل معنا'}
                </h3>
                <p className="text-sm text-[#4A4D68]">
                  {contextTitle
                    ? `تعرّف على حلول Revy AI لقطاع ${contextTitle}.`
                    : 'أدخل بياناتك وسيتواصل معك فريقنا المتخصص.'}
                </p>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#171A38]">
                    الاسم الكامل
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="د. أحمد محمود"
                    className="w-full rounded-xl border border-[#171A38]/15 bg-white px-3.5 py-2.5 text-sm text-[#171A38] focus:border-[#7224D6] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#171A38]">
                    اسم المؤسسة الطبية
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="معمل / عيادة / مستشفى"
                    className="w-full rounded-xl border border-[#171A38]/15 bg-white px-3.5 py-2.5 text-sm text-[#171A38] focus:border-[#7224D6] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#171A38]">
                    رقم الهاتف أو البريد الإلكتروني
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="name@clinic.com"
                    className="w-full rounded-xl border border-[#171A38]/15 bg-white px-3.5 py-2.5 text-sm text-[#171A38] focus:border-[#7224D6] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="mt-2 w-full cursor-pointer rounded-full bg-gradient-to-l from-[#4F158E] to-[#6E21C2] py-3 text-sm font-bold text-white shadow-md transition hover:opacity-95"
                >
                  إرسال الطلب
                </button>
              </form>
            )}
          </m.div>
        </m.div>
      )}
      </AnimatePresence>
    </LazyMotion>
  );
};

export default ActionModal;
