/*
 * Project Design & Development
 * Engineered by Eng. Eyad Ahmed
 * SpeedUp Software Solutions
 * © 2026 All Rights Reserved.
 */
import React, { useState, useRef, useEffect } from 'react';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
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
  Maximize2,
  ZoomIn,
  ZoomOut,
  X,
} from 'lucide-react';

interface VerifyPageProps {
  initialQuery?: string;
  navigate?: (path: string) => void;
}

const CERT_BASE_W = 1120;
const CERT_BASE_H = 792;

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

function dataUrlToBlob(dataUrl: string): Blob {
  const parts = dataUrl.split(',');
  const mimeMatch = parts[0].match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/png';
  const binary = atob(parts[1]);
  const arr = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    arr[i] = binary.charCodeAt(i);
  }
  return new Blob([arr], { type: mime });
}

export const VerifyPage: React.FC<VerifyPageProps> = () => {
  const { lang } = useLanguage();
  const { student, isStudentSignedIn, signOutStudent, openAuthModal } = useStudentAuth();
  const certificateRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<HTMLDivElement | null>(null);
  const pinchDistRef = useRef<number | null>(null);
  const pinchStartZoomRef = useRef<number>(1);

  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [downloadingPng, setDownloadingPng] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [issuedCert, setIssuedCert] = useState<Certificate | null>(null);
  const [alreadyIssuedNotice, setAlreadyIssuedNotice] = useState(false);

  // Full-screen zoom modal state
  const [fullViewOpen, setFullViewOpen] = useState(false);
  const [zoom, setZoom] = useState(1);

  const getFailMessage = () =>
    lang === 'ar'
      ? 'تعذر تحميل الشهادة، جرب تاني'
      : 'Failed to download certificate, please try again.';

  // Restore existing certificate for signed-in student
  useEffect(() => {
    if (isStudentSignedIn && student) {
      const existing = storage.getCertificateForStudent(student.id, student.studentIdNumber);
      setIssuedCert(existing);
      setAlreadyIssuedNotice(!!existing);
      setErrorMsg(null);
      setDownloadError(null);
    } else {
      setIssuedCert(null);
      setAlreadyIssuedNotice(false);
      setCode('');
      setErrorMsg(null);
      setDownloadError(null);
    }
  }, [isStudentSignedIn, student?.id]);

  // Compute fit zoom whenever viewer opens
  const fitToViewport = () => {
    const availW = Math.max(280, window.innerWidth - 32);
    const fitScale = Math.min(1, Math.max(0.32, Number((availW / CERT_BASE_W).toFixed(2))));
    setZoom(fitScale);
    if (viewerRef.current) {
      viewerRef.current.scrollTo({ top: 0, left: 0 });
    }
  };

  useEffect(() => {
    if (!fullViewOpen) return;
    fitToViewport();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullViewOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [fullViewOpen]);

  // Pinch-to-zoom handlers for mobile touch
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchDistRef.current = Math.hypot(dx, dy);
      pinchStartZoomRef.current = zoom;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchDistRef.current && pinchDistRef.current > 0) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const currentDist = Math.hypot(dx, dy);
      const ratio = currentDist / pinchDistRef.current;
      const nextZoom = Math.min(2.5, Math.max(0.3, Number((pinchStartZoomRef.current * ratio).toFixed(2))));
      setZoom(nextZoom);
    }
  };

  const handleTouchEnd = () => {
    pinchDistRef.current = null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isStudentSignedIn || !student) return;

    const trimmed = code.trim();
    if (!trimmed) return;

    setLoading(true);
    setErrorMsg(null);
    setDownloadError(null);
    setAlreadyIssuedNotice(false);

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

  // Wait for fonts & all certificate images before capturing
  const waitForAssetsReady = async (node: HTMLElement) => {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready.catch(() => {});
    }
    const imgs = Array.from(node.querySelectorAll('img'));
    await Promise.all(
      imgs.map(async (img) => {
        try {
          if (!img.complete) {
            await new Promise<void>((resolve) => {
              img.addEventListener('load', () => resolve(), { once: true });
              img.addEventListener('error', () => resolve(), { once: true });
              window.setTimeout(resolve, 3000);
            });
          }
          if (typeof img.decode === 'function') {
            await img.decode().catch(() => {});
          }
        } catch {}
      })
    );
  };

  // Capture crisp PNG using html-to-image (supports modern oklch/oklab CSS colors natively)
  const captureCertificatePng = async (): Promise<string> => {
    const node = certificateRef.current;
    if (!node) {
      throw new Error('Certificate node ref is null');
    }

    await waitForAssetsReady(node);

    const baseOpts = {
      cacheBust: true,
      pixelRatio: 2,
      width: CERT_BASE_W,
      height: CERT_BASE_H,
      backgroundColor: '#FFFFFF',
      style: {
        transform: 'none',
        transformOrigin: 'top left',
        margin: '0',
      },
    };

    // First try with embedded fonts; if cross-origin Google Fonts throws SecurityError, retry with skipFonts
    try {
      return await toPng(node, baseOpts);
    } catch {
      return await toPng(node, { ...baseOpts, skipFonts: true });
    }
  };

  const triggerBlobDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    // Delay revocation so slower mobile/desktop browsers complete the save
    window.setTimeout(() => URL.revokeObjectURL(url), 10000);
  };

  const handleDownloadPng = async () => {
    if (!issuedCert) return;
    setDownloadingPng(true);
    setDownloadError(null);
    try {
      const dataUrl = await captureCertificatePng();
      if (!dataUrl || dataUrl.length < 100) {
        throw new Error('Generated PNG data URL is empty');
      }
      const blob = dataUrlToBlob(dataUrl);
      const safeCode = (issuedCert.code || issuedCert.certificateNumber || 'certificate').replace(/[^a-zA-Z0-9-_]/g, '');
      triggerBlobDownload(blob, `BCL-Certificate-${safeCode}.png`);
    } catch {
      setDownloadError(getFailMessage());
    } finally {
      setDownloadingPng(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!issuedCert) return;
    setDownloadingPdf(true);
    setDownloadError(null);
    try {
      const dataUrl = await captureCertificatePng();
      if (!dataUrl || dataUrl.length < 100) {
        throw new Error('Generated PNG data URL is empty');
      }
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
        compress: true,
      });
      pdf.addImage(dataUrl, 'PNG', 0, 0, 297, 210, undefined, 'FAST');
      const safeCode = (issuedCert.code || issuedCert.certificateNumber || 'certificate').replace(/[^a-zA-Z0-9-_]/g, '');
      pdf.save(`BCL-Certificate-${safeCode}.pdf`);
    } catch {
      setDownloadError(getFailMessage());
    } finally {
      setDownloadingPdf(false);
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
    <div className="pt-28 pb-20 min-h-screen bg-[#07172B] px-4 sm:px-6 relative overflow-x-hidden transition-colors duration-200">
      <div className="max-w-6xl mx-auto space-y-8 relative z-10">
        {/* Signed-in Student Header Bar */}
        <div className="no-print bg-[#0A1F38]/95 border border-[#C5A04B]/40 rounded-xs p-4 sm:p-5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-white">
          <div className="flex items-center gap-3 text-start">
            <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center shrink-0">
              <UserCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className={lang === 'ar' ? 'label-ar text-[#DFC075]' : 'label-latin text-[#DFC075]'}>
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
              className="w-full h-[46px] px-4 rounded-xs bg-[#071424] border border-[#C5A04B]/40 text-white placeholder-slate-400 text-center text-base sm:text-lg font-medium tracking-wider focus:outline-none focus:border-[#DFC075] focus:ring-1 focus:ring-[#DFC075] transition-all shadow-inner"
              autoComplete="off"
              spellCheck="false"
              required
            />

            <button
              type="submit"
              disabled={loading || !code.trim()}
              className="w-full h-[46px] px-6 rounded-xs bg-[#C5A04B] hover:bg-[#DFC075] text-[#08182E] font-bold text-base transition-all duration-200 shadow-md disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2 font-serif"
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
          <div className="space-y-4 animate-in fade-in duration-300">
            {/* Success Confirmation Banner + Action Buttons */}
            <div className="no-print p-4 sm:p-5 rounded-xs bg-emerald-950/60 border border-emerald-500/60 text-emerald-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-lg">
              <div className="flex items-start gap-3 text-start">
                <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="text-sm sm:text-base font-bold leading-relaxed">
                    {lang === 'ar'
                      ? 'تم التحقق بنجاح. نؤكد أن حامل رمز التحقق قد اجتاز الدورة التدريبية بنجاح، وأن تسجيله واعتماده مثبت لدى British Center for Languages.'
                      : 'Verification successful. We confirm that the bearer of this verification code has successfully passed the training course, and that their registration and accreditation are officially verified with British Center for Languages.'}
                  </p>
                  {alreadyIssuedNotice && (
                    <p className={lang === 'ar' ? 'label-ar text-emerald-300' : 'label-latin text-emerald-300'}>
                      {lang === 'ar'
                        ? 'تم عرض شهادتك الصادرة مسبقاً (شهادة واحدة لكل طالب).'
                        : 'Displaying your previously issued certificate (one certificate per student).'}
                    </p>
                  )}
                </div>
              </div>

              {/* Download & Full View Actions */}
              <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                <button
                  type="button"
                  onClick={() => setFullViewOpen(true)}
                  className="px-4 py-2.5 rounded-xs bg-[#08182E] hover:bg-[#152B49] text-[#DFC075] border border-[#C5A04B]/50 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-md"
                >
                  <Maximize2 className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'عرض بالحجم الكامل' : 'View full size'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={downloadingPdf}
                  className="px-4 py-2.5 rounded-xs bg-[#C5A04B] hover:bg-[#DFC075] text-[#08182E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-md disabled:opacity-60"
                >
                  {downloadingPdf ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[#08182E]" />
                  ) : (
                    <FileDown className="w-4 h-4" />
                  )}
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

            {/* Visible Download Error Banner (Directly next to download buttons) */}
            {downloadError && (
              <div
                role="alert"
                className="no-print p-4 rounded-xs bg-rose-950/75 border border-rose-500/70 text-rose-100 flex items-center gap-3 text-start shadow-lg"
              >
                <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                <p className="text-sm font-bold">{downloadError}</p>
              </div>
            )}

            {/* Mobile-readable horizontal scroll container (no page-level overflow) */}
            <div className="w-full max-w-full overflow-x-auto bg-white/5 border border-[#C5A04B]/35 rounded-xs p-2 sm:p-4 shadow-2xl">
              <div className="min-w-[820px] sm:min-w-0">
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
            <p className={`sm:hidden text-center text-slate-400 ${lang === 'ar' ? 'label-ar' : 'label-latin'}`}>
              {lang === 'ar'
                ? 'اسحب أفقياً لعرض كامل الشهادة أو اضغط «عرض بالحجم الكامل»'
                : 'Scroll horizontally to inspect the full certificate or tap View full size'}
            </p>
          </div>
        )}
      </div>

      {/* Full-Screen Pan + Pinch-Zoom Viewer (Every edge reachable at 390px) */}
      {fullViewOpen && issuedCert && (
        <div
          className="fixed inset-0 z-[120] bg-black/95 flex flex-col no-print"
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'ar' ? 'معاينة الشهادة بالحجم الكامل' : 'Full-Size Certificate Preview'}
        >
          {/* Toolbar */}
          <div className="shrink-0 px-3 sm:px-5 py-2.5 bg-[#08182E] border-b border-[#C5A04B]/35 flex items-center justify-between gap-2 text-white">
            <span className={`truncate ${lang === 'ar' ? 'label-ar text-[#DFC075]' : 'label-latin text-[#DFC075]'}`}>
              {lang === 'ar' ? 'معاينة الشهادة' : 'Certificate'}
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.3, Number((z - 0.15).toFixed(2))))}
                className="w-8 h-8 flex items-center justify-center rounded-xs bg-[#152B49] hover:bg-[#1E3A5F] border border-white/15 cursor-pointer"
                aria-label="Zoom out"
              >
                <ZoomOut className="w-4 h-4 text-[#DFC075]" />
              </button>
              <span className="text-xs font-mono px-1.5 min-w-[44px] text-center">{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.15).toFixed(2))))}
                className="w-8 h-8 flex items-center justify-center rounded-xs bg-[#152B49] hover:bg-[#1E3A5F] border border-white/15 cursor-pointer"
                aria-label="Zoom in"
              >
                <ZoomIn className="w-4 h-4 text-[#DFC075]" />
              </button>
              <button
                type="button"
                onClick={fitToViewport}
                className="h-8 px-2.5 rounded-xs bg-[#C5A04B] hover:bg-[#DFC075] text-[#08182E] text-xs font-bold cursor-pointer"
              >
                {lang === 'ar' ? 'ملاءمة' : 'Fit'}
              </button>
              <button
                type="button"
                onClick={() => setFullViewOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-xs bg-rose-900/75 hover:bg-rose-700 border border-rose-500/40 cursor-pointer ms-1"
                aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>

          {/* Bidirectional scrollable + pinch-zoomable stage (dir="ltr" so top-left origin reaches all 4 edges) */}
          <div
            ref={viewerRef}
            dir="ltr"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className="flex-1 overflow-auto p-4 touch-pan-x touch-pan-y"
            style={{ WebkitOverflowScrolling: 'touch' }}
          >
            <div
              className="relative mx-auto"
              style={{
                width: `${CERT_BASE_W * zoom}px`,
                height: `${CERT_BASE_H * zoom}px`,
              }}
            >
              <div
                style={{
                  width: `${CERT_BASE_W}px`,
                  height: `${CERT_BASE_H}px`,
                  transform: `scale(${zoom})`,
                  transformOrigin: 'top left',
                }}
              >
                <AcademicCertificateDocument
                  certificate={certToPublicResponse(issuedCert)}
                  isSample={false}
                  responsive={false}
                  lang={lang}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
