/*
 * Project Design & Development
 * Engineered by Eng. Eyad Ahmed
 * SpeedUp Software Solutions
 * © 2026 All Rights Reserved.
 */
import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { StudentAuthPanel } from '../components/StudentAuthPanel';
import { ShieldCheck } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { lang } = useLanguage();

  return (
    <div className="pt-24 min-h-screen bg-slate-50 dark:bg-[#07172B] text-[#102F5C] dark:text-[#F8F9FC] transition-colors duration-200">
      {/* Header */}
      <section className="py-12 sm:py-16 bg-[#F7F8FA] dark:bg-[#08182E] border-b border-gray-200 dark:border-[rgba(201,163,74,0.22)]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xs bg-[#102F5C]/10 dark:bg-[#152B49] border border-[#C5A04B]/40 mx-auto">
            <ShieldCheck className="w-4 h-4 text-[#C5A04B] dark:text-[#DFC075]" />
            <span className="text-xs font-mono font-bold text-[#C5A04B] dark:text-[#DFC075] uppercase">
              {lang === 'ar' ? 'تسجيل الطلاب' : 'STUDENT REGISTRATION'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold font-serif text-[#102F5C] dark:text-white">
            {lang === 'ar' ? 'تسجيل الطالب وإصدار الشهادة' : 'Student Registration & Certificate Access'}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-[#B8C5D6] max-w-2xl mx-auto">
            {lang === 'ar'
              ? 'أنشئ حسابك أو سجل دخولك لتتمكن من إدخال رمز التحقق الموحد وإصدار شهادتك المعتمدة باسمك الكامل.'
              : 'Create your student account or sign in to enter your unified verification code and issue your accredited certificate in your full name.'}
          </p>
        </div>
      </section>

      {/* Registration / Login Panel */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <StudentAuthPanel defaultTab="register" redirectToVerify={true} />
      </section>
    </div>
  );
};
