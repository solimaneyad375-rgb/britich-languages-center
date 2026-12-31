/*
 * Project Design & Development
 * Engineered by Eng. Eyad Ahmed
 * SpeedUp Software Solutions
 * © 2026 All Rights Reserved.
 */
import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useStudentAuth } from '../context/StudentAuthContext';
import { StudentAuthPanel } from './StudentAuthPanel';

export const StudentAuthModal: React.FC = () => {
  const { lang, isRtl } = useLanguage();
  const { isAuthModalOpen, authModalTab, closeAuthModal } = useStudentAuth();
  const modalRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isAuthModalOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus the first input field when the modal opens
    const timer = window.setTimeout(() => {
      const firstInput = modalRef.current?.querySelector<HTMLInputElement>('input:not([type="hidden"])');
      firstInput?.focus();
    }, 50);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAuthModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isAuthModalOpen, closeAuthModal]);

  if (!isAuthModalOpen) return null;

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto overflow-x-hidden no-print"
      onClick={closeAuthModal}
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ar' ? 'تسجيل حساب جديد أو دخول الطالب' : 'Student Registration or Sign In'}
    >
      <div
        ref={modalRef}
        className="relative w-full max-w-[480px] my-auto rounded-xs shadow-2xl overflow-x-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close X button sitting cleanly above the card top-end corner */}
        <button
          type="button"
          onClick={closeAuthModal}
          className="mb-2 ms-auto flex items-center justify-center w-8 h-8 rounded-xs bg-[#08182E] text-slate-200 hover:text-white hover:bg-rose-700 border border-[#C5A04B]/40 transition-colors cursor-pointer shadow-md"
          aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
        >
          <X className="w-4 h-4" />
        </button>

        <StudentAuthPanel
          key={authModalTab}
          defaultTab={authModalTab}
          redirectToVerify={true}
          onSuccess={closeAuthModal}
        />
      </div>
    </div>
  );
};
