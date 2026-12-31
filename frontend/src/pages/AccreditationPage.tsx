/*
 * Project Design & Development
 * Engineered by Eng. Eyad Ahmed
 * SpeedUp Software Solutions
 * © 2026 All Rights Reserved.
 */
import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Award, Calendar, ShieldCheck, Building2, Hash, Maximize2, X } from 'lucide-react';
import accreditationCertEn from '../assets/uk-iet-level-a.jpg';
import accreditationCertAr from '../assets/uk-iet-level-a-ar.jpg';

export const AccreditationPage: React.FC = () => {
  const { lang } = useLanguage();
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const activeImg = lang === 'ar' ? accreditationCertAr : accreditationCertEn;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    if (lightboxOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', onKey);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxOpen]);

  const details = [
    {
      icon: Building2,
      labelAr: 'الجهة المانحة للاعتماد',
      labelEn: 'Accrediting Body',
      valueAr: 'UK International Education and Training – London',
      valueEn: 'UK International Education and Training – London',
    },
    {
      icon: Award,
      labelAr: 'التصنيف المعتمد',
      labelEn: 'Accreditation Classification',
      valueAr: 'مركز تدريب معتمد – المستوى A (Accredited Training Center – Level A)',
      valueEn: 'Accredited Training Center – Level A',
    },
    {
      icon: Hash,
      labelAr: 'رقم الشهادة',
      labelEn: 'Certificate Number',
      valueAr: 'UK 4612832',
      valueEn: 'UK 4612832',
    },
    {
      icon: Calendar,
      labelAr: 'فترة الاعتماد',
      labelEn: 'Accreditation Period',
      valueAr: 'نوفمبر 2026 – نوفمبر 2027 (Nov 2026 – Nov 2027)',
      valueEn: 'Nov 2026 – Nov 2027',
    },
  ];

  return (
    <div className="pt-24 min-h-screen bg-white dark:bg-[#07182D] text-[#102F5C] dark:text-[#F8F9FC] transition-colors duration-200">
      {/* Page Header */}
      <div className="py-14 sm:py-20 bg-[#F7F8FA] dark:bg-[#07182D] border-b border-gray-200 dark:border-[rgba(201,163,74,0.22)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-start space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-8 h-0.5 bg-[#C5A04B]" />
            <span className={lang === 'ar' ? 'label-ar text-[#C5A04B] dark:text-[#DFC075]' : 'label-latin text-[#C5A04B] dark:text-[#DFC075]'}>
              {lang === 'ar' ? 'الاعتماد الرسمي' : 'OFFICIAL ACCREDITATION'}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#102F5C] dark:text-white tracking-tight font-serif">
            {lang === 'ar' ? 'الاعتماد' : 'Accreditation'}
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-[#B8C5D6] max-w-2xl leading-relaxed font-normal">
            {lang === 'ar'
              ? 'شهادة اعتماد المركز البريطاني لتعليم اللغات كمركز تدريب معتمد – المستوى A من UK International Education and Training – لندن.'
              : 'Official accreditation certificate of British Center for Languages as an Accredited Training Center – Level A awarded by UK International Education and Training – London.'}
          </p>
        </div>
      </div>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Certificate Image (7 cols) */}
          <div className="lg:col-span-7 space-y-3">
            <div
              onClick={() => setLightboxOpen(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setLightboxOpen(true);
              }}
              className="group relative bg-[#FAF8F5] dark:bg-[#0A1F38] border-2 border-[#C5A04B]/45 hover:border-[#C5A04B] rounded-xs p-2 sm:p-4 shadow-2xl cursor-pointer transition-all overflow-hidden"
              title={lang === 'ar' ? 'اضغط لعرض الشهادة بالحجم الكامل' : 'Click to view certificate full size'}
            >
              <img
                src={activeImg}
                alt={
                  lang === 'ar'
                    ? 'شهادة اعتماد مركز تدريب المستوى A – UK 4612832'
                    : 'Accredited Training Center Level A Certificate – UK 4612832'
                }
                width={1200}
                height={1697}
                loading="lazy"
                className="w-full h-auto rounded-xs object-contain transition-transform duration-300 group-hover:scale-[1.01]"
              />
              <div className="absolute bottom-4 end-4 px-3 py-1.5 rounded-xs bg-[#08182E]/90 border border-[#C5A04B]/60 text-[#DFC075] text-xs font-bold inline-flex items-center gap-1.5 shadow-lg opacity-95 group-hover:opacity-100">
                <Maximize2 className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'عرض بالحجم الكامل' : 'View Full Size'}</span>
              </div>
            </div>
            <p className={`text-slate-500 dark:text-slate-400 text-center ${lang === 'ar' ? 'label-ar' : 'label-latin'}`}>
              {lang === 'ar'
                ? 'اضغط على الصورة لفتح الشهادة بالحجم الكامل'
                : 'Click the image to open the certificate in full size'}
            </p>
          </div>

          {/* Details Panel (5 cols) */}
          <div className="lg:col-span-5 space-y-6 text-start">
            <div className="bg-[#F7F8FA] dark:bg-[#152B49] border border-gray-200 dark:border-[rgba(197,160,75,0.28)] rounded-xs p-6 sm:p-8 shadow-lg space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-gray-200 dark:border-white/10">
                <div className="w-10 h-10 rounded-xs bg-[#C5A04B]/15 border border-[#C5A04B]/40 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-[#C5A04B] dark:text-[#DFC075]" />
                </div>
                <div>
                  <span className={`block text-[#C5A04B] dark:text-[#DFC075] ${lang === 'ar' ? 'label-ar' : 'label-latin'}`}>
                    {lang === 'ar' ? 'بيانات الشهادة المعتمدة' : 'Certificate Particulars'}
                  </span>
                  <h2 className="text-lg font-bold font-serif text-[#102F5C] dark:text-white">
                    {lang === 'ar' ? 'اعتماد مركز تدريب دولي' : 'International Center Accreditation'}
                  </h2>
                </div>
              </div>

              <div className="space-y-4">
                {details.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-xs bg-white dark:bg-[#08182E] border border-gray-200 dark:border-[rgba(197,160,75,0.2)] flex items-start gap-3"
                    >
                      <Icon className="w-4 h-4 text-[#C5A04B] dark:text-[#DFC075] shrink-0 mt-1" />
                      <div className="space-y-0.5 min-w-0">
                        <div className={`text-slate-500 dark:text-slate-400 ${lang === 'ar' ? 'label-ar' : 'label-latin'}`}>
                          {lang === 'ar' ? item.labelAr : item.labelEn}
                        </div>
                        <div className="text-sm font-bold text-[#102F5C] dark:text-white break-words">
                          {lang === 'ar' ? item.valueAr : item.valueEn}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-gray-200 dark:border-white/10 text-xs text-slate-600 dark:text-[#B8C5D6] leading-relaxed space-y-1">
                <div className="font-bold text-[#102F5C] dark:text-white">
                  {lang === 'ar' ? 'مديرة المركز:' : 'Center Director:'}{' '}
                  <span>{lang === 'ar' ? 'صفاء مسعود' : 'Safaa Masoud Mohamed Mahmoud'}</span>
                </div>
                <div className="label-latin text-slate-500 dark:text-slate-400">
                  UKRLP 10099520 • https://UKRLP.CO.UK
                </div>
              </div>

              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="w-full py-3 px-5 rounded-xs bg-[#C5A04B] hover:bg-[#DFC075] text-[#08182E] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-md"
              >
                <Maximize2 className="w-4 h-4" />
                <span>{lang === 'ar' ? 'فتح الشهادة بالحجم الكامل' : 'Open Certificate Full Size'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Size Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="fixed top-4 end-4 z-50 p-2.5 rounded-xs bg-[#08182E] border border-[#C5A04B]/60 text-white hover:bg-[#C5A04B] hover:text-[#08182E] transition-colors cursor-pointer"
            aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
          <div
            className="max-w-5xl w-full max-h-[92vh] overflow-auto flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeImg}
              alt={
                lang === 'ar'
                  ? 'شهادة اعتماد مركز تدريب المستوى A – UK 4612832'
                  : 'Accredited Training Center Level A Certificate – UK 4612832'
              }
              width={1200}
              height={1697}
              className="w-full max-w-3xl h-auto rounded-xs shadow-2xl border border-[#C5A04B]/40"
            />
          </div>
        </div>
      )}
    </div>
  );
};
