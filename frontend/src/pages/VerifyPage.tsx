/*
 * Project Design & Development
 * Engineered by Eng. Eyad Ahmed
 * SpeedUp Software Solutions
 * © 2026 All Rights Reserved.
 */
import React, { useState, useRef, useEffect } from 'react';
import html2canvas from 'html2canvas';
import { useLanguage } from '../context/LanguageContext';
import { useStudentAuth } from '../context/StudentAuthContext';
import { storage } from '../services/storage';
import { Certificate, PublicVerificationResponse } from '../types';
import { getAssetUrl } from '../utils/assets';
import { AcademicCertificateDocument } from '../components/AcademicCertificateDocument';
import {
  CheckCircle2,
  XCircle,
  Download,
  FileDown,
  LogOut,
  Loader2,
  ShieldCheck,
  UserCheck,
  LogIn,
} from 'lucide-react';

interface VerifyPageProps {
  initialQuery?: string;
  navigate?: (path: string) => void;
}

function certToPublicResponse(cert: Certificate): PublicVerificationResponse {
  return {
    isFound: true,
    isValid: cert.status === 'Valid',
    status: cert.status,
    statusBadgeColor: cert.status === 'Valid' ? 'green' : 'red',
    messageAr:
      'تم التحقق بنجاح. نؤكد أن حامل رمز التحقق قد اجتاز الدورة التدريبية بنجاح، وأن تسجيله واعتماده مثبت لدى British Center for Languages.',
    messageEn:
      'Verification successful. We confirm that the bearer of this verification code has successfully passed the training course, and that their registration and accreditation are officially verified with British Center for Languages.',
    certificateNumber: cert.code || cert.certificateNumber,
    studentNameAr: cert.holder || cert.studentNameAr,
    studentNameEn: cert.holder || cert.studentNameEn,
    studentIdNumber: cert.studentIdNumber,
    courseNameAr: cert.courseNameAr || cert.program || '',
    courseNameEn: cert.courseNameEn || cert.program || '',
    issueDate: cert.issuedAt || cert.issueDate,
    expiryDate: cert.expiryDate,
    issuingOrganizationAr: cert.issuingOrganizationAr,
    issuingOrganizationEn: cert.issuingOrganizationEn,
    accreditingEntityAr: cert.accreditingEntityAr,
    accreditingEntityEn: cert.accreditingEntityEn,
  };
}

export const VerifyPage: React.FC<VerifyPageProps> = () => {
  const { lang } = useLanguage();
  const { student, isStudentSignedIn, signOutStudent, openAuthModal } = useStudentAuth();
  const certificateRef = useRef<HTMLDivElement | null>(null);

  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [downloadingPng, setDownloadingPng] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [issuedCert, setIssuedCert] = useState<Certificate | null>(null);
  const [alreadyIssuedNotice, setAlreadyIssuedNotice] = useState(false);

  // If signed-in student already has a certificate, restore it on mount/switch
  useEffect(() => {
    if (isStudentSignedIn && student) {
      const existing = storage.getCertificateForStudent(student.id, student.studentIdNumber);
      setIssuedCert(existing);
      setAlreadyIssuedNotice(!!existing);
      setErrorMsg(null);
    } else {
      setIssuedCert(null);
      setAlreadyIssuedNotice(false);
      setCode('');
      setErrorMsg(null);
    }
  }, [isStudentSignedIn, student?.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isStudentSignedIn || !student) return;

    const trimmed = code.trim();
    if (!trimmed) return;

    setLoading(true);
    setErrorMsg(null);
    setAlreadyIssuedNotice(false);

    // Small UX delay
    await new Promise((resolve) => setTimeout(resolve, 250));

    const res = storage.issueCertificateForStudent(
      {
        id: student.id,
        studentIdNumber: student.studentIdNumber,
        fullName: student.fullName,
      },
      trimmed
    );

    if (!res.success) {
      setErrorMsg(lang === 'ar' ? res.errorAr : res.errorEn);
      setLoading(false);
      return;
    }

    setIssuedCert(res.certificate);
    setAlreadyIssuedNotice(res.alreadyIssued);
    setLoading(false);
  };

  const handleDownloadPdf = () => {
    window.print();
  };

  const handleDownloadPng = async () => {
    if (!certificateRef.current || !issuedCert) return;
    setDownloadingPng(true);
    try {
      const node = certificateRef.current;
      const canvas = await html2canvas(node, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#FFFFFF',
        width: 1120,
        height: 792,
        windowWidth: 1120,
        windowHeight: 792,
        onclone: (clonedDoc) => {
          const el = clonedDoc.querySelector<HTMLElement>('[data-certificate-node="true"]');
          if (el) {
            el.style.transform = 'none';
            el.style.width = '1120px';
            el.style.height = '792px';
          }
        },
      });
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `BCL-Certificate-${issuedCert.code || issuedCert.certificateNumber}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('PNG export failed:', err);
    } finally {
      setDownloadingPng(false);
    }
  };

  // GATE: No student signed in -> show single sign-in button opening the shared modal
  if (!isStudentSignedIn || !student) {
    return (
      <div className="pt-28 pb-20 min-h-screen bg-[#07172B] flex flex-col items-center justify-center px-4 sm:px-6 relative overflow-hidden transition-colors duration-200">
        <div className="w-full max-w-xl mx-auto bg-[#0A1F38]/95 border border-[#C5A04B]/35 rounded-xs p-8 sm:p-12 shadow-2xl text-center space-y-6 relative z-10">
          <div className="flex justify-center">
            <img
              src={getAssetUrl('assets/logo-trimmed.webp')}
              alt="British Center for Languages"
              width={96}
              height={96}
              className="h-16 sm:h-20 w-auto object-contain drop-shadow-md"
              onError={(e) => {
                (e.target as HTMLImageElement).src = getAssetUrl('assets/logo-trimmed.png');
              }}
            />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold font-serif text-white">
              {lang === 'ar' ? 'التحقق من الاعتماد' : 'Accreditation Verification'}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-md mx-auto">
              {lang === 'ar'
                ? 'يرجى تسجيل الدخول بحساب الطالب أولاً للتحقق من الرمز وإصدار شهادتك المعتمدة.'
                : 'Please sign in with your student account first to verify your code and issue your accredited certificate.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="px-7 py-3.5 rounded-xs bg-[#C5A04B] hover:bg-[#DFC075] text-[#08182E] font-bold text-sm sm:text-base shadow-lg transition-all inline-flex items-center justify-center gap-2 cursor-pointer font-serif"
          >
            <LogIn className="w-5 h-5" />
            <span>{lang === 'ar' ? 'سجل دخول للتحقق' : 'Sign in to verify'}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-20 min-h-screen bg-[#07172B] px-4 sm:px-6 relative overflow-hidden transition-colors duration-200">
      <div className="max-w-5xl mx-auto space-y-8 relative z-10">
        {/* Signed-in Student Header Bar */}
        <div className="no-print bg-[#0A1F38]/95 border border-[#C5A04B]/40 rounded-xs p-4 sm:p-5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-white">
          <div className="flex items-center gap-3 text-start">
            <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center shrink-0">
              <UserCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="text-[11px] font-mono text-[#DFC075] uppercase">
                {lang === 'ar' ? 'الطالب المسجل حالياً' : 'Signed-In Student'}
              </div>
              <div className="text-base font-bold font-serif text-white">{student.fullName}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={signOutStudent}
            className="px-3.5 py-2 rounded-xs bg-[#152B49] hover:bg-rose-900/60 text-slate-200 hover:text-white border border-white/15 hover:border-rose-500/50 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors self-start sm:self-auto"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}</span>
          </button>
        </div>

        {/* Verification Form Card */}
        <div className="no-print w-full max-w-xl mx-auto bg-[#0A1F38]/95 border border-[#C5A04B]/35 rounded-xs p-6 sm:p-10 shadow-2xl text-center">
          <div className="mb-5 flex justify-center">
            <img
              src={getAssetUrl('assets/logo-trimmed.webp')}
              alt="British Center for Languages"
              width={96}
              height={96}
              className="h-16 sm:h-20 w-auto object-contain drop-shadow-md"
              onError={(e) => {
                (e.target as HTMLImageElement).src = getAssetUrl('assets/logo-trimmed.png');
              }}
            />
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-white tracking-wide mb-2">
            {lang === 'ar' ? 'التحقق من الاعتماد' : 'Accreditation Verification'}
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-md mx-auto leading-relaxed mb-6">
            {lang === 'ar'
              ? 'أدخل رمز التحقق الخاص بك للتأكد من حالة اعتمادك وإصدار شهادتك.'
              : 'Enter your verification code to confirm your accreditation and issue your certificate.'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder={lang === 'ar' ? 'أدخل رمز التحقق' : 'Enter verification code'}
              className="w-full px-4 py-3.5 rounded-xs bg-[#071424] border border-[#C5A04B]/40 text-white placeholder-slate-400 text-center text-base sm:text-lg font-medium tracking-wider focus:outline-none focus:border-[#DFC075] focus:ring-1 focus:ring-[#DFC075] transition-all shadow-inner"
              autoComplete="off"
              spellCheck="false"
              required
            />

            <button
              type="submit"
              disabled={loading || !code.trim()}
              className="w-full py-3.5 px-6 rounded-xs bg-[#C5A04B] hover:bg-[#DFC075] text-[#08182E] font-bold text-base transition-all duration-200 shadow-md disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2 font-serif"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin text-[#08182E]" />
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5" />
                  <span>{lang === 'ar' ? 'تحقق الآن' : 'Verify Now'}</span>
                </>
              )}
            </button>
          </form>

          {errorMsg && (
            <div className="mt-6 p-4 rounded-xs bg-rose-950/60 border border-rose-500/60 text-rose-100 flex items-start gap-3 text-start shadow-lg">
              <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <p className="text-sm font-medium leading-relaxed">{errorMsg}</p>
            </div>
          )}
        </div>

        {/* Issued Certificate Display */}
        {issuedCert && (
          <div className="space-y-5 animate-in fade-in duration-300">
            {/* Success Confirmation Banner */}
            <div className="no-print p-4 sm:p-5 rounded-xs bg-emerald-950/60 border border-emerald-500/60 text-emerald-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
              <div className="flex items-start gap-3 text-start">
                <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="text-sm sm:text-base font-bold leading-relaxed">
                    {lang === 'ar'
                      ? 'تم التحقق بنجاح. نؤكد أن حامل رمز التحقق قد اجتاز الدورة التدريبية بنجاح، وأن تسجيله واعتماده مثبت لدى British Center for Languages.'
                      : 'Verification successful. We confirm that the bearer of this verification code has successfully passed the training course, and that their registration and accreditation are officially verified with British Center for Languages.'}
                  </p>
                  {alreadyIssuedNotice && (
                    <p className="text-xs text-emerald-300 font-mono">
                      {lang === 'ar'
                        ? 'تم عرض شهادتك الصادرة مسبقاً (شهادة واحدة لكل طالب).'
                        : 'Displaying your previously issued certificate (one certificate per student).'}
                    </p>
                  )}
                </div>
              </div>

              {/* Download Actions */}
              <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="px-4 py-2.5 rounded-xs bg-[#C5A04B] hover:bg-[#DFC075] text-[#08182E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-md"
                >
                  <FileDown className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'تحميل PDF' : 'Download PDF'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  disabled={downloadingPng}
                  className="px-4 py-2.5 rounded-xs bg-[#102F5C] hover:bg-[#173A63] text-white border border-[#C5A04B]/60 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-md disabled:opacity-60"
                >
                  {downloadingPng ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[#DFC075]" />
                  ) : (
                    <Download className="w-4 h-4 text-[#DFC075]" />
                  )}
                  <span>{lang === 'ar' ? 'تحميل PNG' : 'Download PNG'}</span>
                </button>
              </div>
            </div>

            {/* Certificate Rendered with Attached Design Template */}
            <div className="bg-white/5 border border-[#C5A04B]/35 rounded-xs p-2 sm:p-4 shadow-2xl overflow-hidden">
              <AcademicCertificateDocument
                ref={certificateRef}
                certificate={certToPublicResponse(issuedCert)}
                isSample={false}
                responsive={true}
                lang={lang}
                className="w-full"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
