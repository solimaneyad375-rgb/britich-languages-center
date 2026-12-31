/*
 * Project Design & Development
 * Engineered by Eng. Eyad Ahmed
 * SpeedUp Software Solutions
 * © 2026 All Rights Reserved.
 */
import React, { useRef, useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import QRCode from 'qrcode';
import { PublicVerificationResponse } from '../types';
import { getAssetUrl } from '../utils/assets';

interface AcademicCertificateDocumentProps {
  certificate?: PublicVerificationResponse;
  qrDataUrl?: string;
  className?: string;
  responsive?: boolean;
  isSample?: boolean;
  lang?: 'ar' | 'en';
}

/**
 * Official Issued Certificate Template
 * Faithfully matches the attached UK International Education & Training – London
 * accreditation certificate layout: dark navy/black diagonal corners with gold bevels,
 * white inner parchment body, left/right emblems, centered typography, dynamic fields
 * bound to student's full name, program, code, issue date, and status, and the dark
 * footer bar with quality assurance signatures, seals, and live QR code.
 */
export const AcademicCertificateDocument = forwardRef<HTMLDivElement, AcademicCertificateDocumentProps>(
  ({ certificate, qrDataUrl: propQrDataUrl, className = '', responsive = true, isSample = false, lang = 'ar' }, forwardedRef) => {
    const internalCertRef = useRef<HTMLDivElement | null>(null);
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [scale, setScale] = useState<number>(1);
    const [qrCodeUrl, setQrCodeUrl] = useState<string>(propQrDataUrl || '');

    useImperativeHandle(forwardedRef, () => internalCertRef.current as HTMLDivElement);

    const certCode = isSample ? 'SPECIMEN-SAMPLE' : certificate?.certificateNumber || '—';
    const holderName = isSample
      ? lang === 'ar'
        ? 'نموذج توضيحي للشهادة المعتمدة'
        : 'Sample Certificate Specimen'
      : certificate?.studentNameAr || certificate?.studentNameEn || '—';
    const programTitle = isSample
      ? lang === 'ar'
        ? 'تعليم اللغات والتدريب المهني المفتوح بمجالات اللغة'
        : 'Language Education and Open Vocational Training in Language Fields'
      : lang === 'ar'
        ? certificate?.courseNameAr || certificate?.courseNameEn || 'Language Education and Open Vocational Training in Language Fields'
        : certificate?.courseNameEn || certificate?.courseNameAr || 'Language Education and Open Vocational Training in Language Fields';

    const rawIssueDate = certificate?.issueDate || '';
    const formattedDate = rawIssueDate
      ? (() => {
        try {
          const d = new Date(rawIssueDate);
          if (isNaN(d.getTime())) return rawIssueDate;
          return d.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          });
        } catch {
          return rawIssueDate;
        }
      })()
      : '—';

    const statusLabelAr = certificate?.isValid === false ? 'غير معتمد' : 'معتمد وسارٍ';
    const statusLabelEn = certificate?.isValid === false ? 'Inactive' : 'Accredited & Valid';

    // Generate QR Code for the certificate code
    useEffect(() => {
      if (propQrDataUrl) {
        setQrCodeUrl(propQrDataUrl);
        return;
      }
      const qrText = isSample ? 'https://UKRLP.CO.UK' : `BCL-CERT:${certCode}`;
      QRCode.toDataURL(
        qrText,
        {
          width: 160,
          margin: 1,
          color: {
            dark: '#0A0E17',
            light: '#DFC075',
          },
        },
        (err, url) => {
          if (!err && url) setQrCodeUrl(url);
        }
      );
    }, [certCode, propQrDataUrl, isSample]);

    // Responsive Scale based on parent container width
    useEffect(() => {
      if (!responsive) {
        setScale(1);
        return;
      }

      const updateScale = () => {
        if (containerRef.current) {
          const w = containerRef.current.clientWidth;
          if (w > 0) {
            setScale(Math.min(w / 1120, 1));
          }
        }
      };

      updateScale();
      const observer = new ResizeObserver(updateScale);
      if (containerRef.current) observer.observe(containerRef.current);
      window.addEventListener('resize', updateScale);
      return () => {
        observer.disconnect();
        window.removeEventListener('resize', updateScale);
      };
    }, [responsive]);

    const CERT_WIDTH = 1120;
    const CERT_HEIGHT = 792; // Exact A4 Landscape ratio

    return (
      <div
        ref={containerRef}
        className={`w-full flex justify-center items-start ${className}`}
        style={{
          height: responsive ? `${CERT_HEIGHT * scale}px` : undefined,
          transition: 'height 0.15s ease-out',
        }}
      >
        <div
          ref={internalCertRef}
          id="academic-certificate-print-area"
          data-certificate-node="true"
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className="relative bg-white text-[#0A192F] shadow-2xl select-none overflow-hidden flex flex-col justify-between"
          style={{
            width: `${CERT_WIDTH}px`,
            height: `${CERT_HEIGHT}px`,
            minWidth: `${CERT_WIDTH}px`,
            minHeight: `${CERT_HEIGHT}px`,
            maxWidth: `${CERT_WIDTH}px`,
            maxHeight: `${CERT_HEIGHT}px`,
            transform: responsive ? `scale(${scale})` : undefined,
            transformOrigin: 'top center',
            boxSizing: 'border-box',
            border: '3px solid #1C1C1C',
            fontFamily:
              lang === 'ar'
                ? "'IBM Plex Sans Arabic', 'Alexandria', sans-serif"
                : "'Cormorant Garamond', Georgia, serif",
          }}
        >
          {/* Outer Gold Inner Frame Hairline */}
          <div
            className="absolute inset-[10px] pointer-events-none z-10"
            style={{ border: '1.5px solid #C5A04B' }}
          />

          {/* Top-Left Diagonal Black/Gold Corner */}
          <svg
            className="absolute top-0 left-0 pointer-events-none z-20"
            width="150"
            height="120"
            viewBox="0 0 150 120"
            fill="none"
          >
            <polygon points="0,0 130,0 0,105" fill="#0B0F17" />
            <polygon points="0,105 130,0 144,0 0,117" fill="#D4AF37" />
            <polygon points="0,100 120,0 126,0 0,106" fill="#F3D98B" opacity="0.6" />
          </svg>

          {/* Top-Right Diagonal Black/Gold Corner */}
          <svg
            className="absolute top-0 right-0 pointer-events-none z-20"
            width="150"
            height="120"
            viewBox="0 0 150 120"
            fill="none"
          >
            <polygon points="20,0 150,0 150,105" fill="#0B0F17" />
            <polygon points="6,0 20,0 150,105 150,117" fill="#D4AF37" />
            <polygon points="24,0 30,0 150,100 150,106" fill="#F3D98B" opacity="0.6" />
          </svg>

          {/* Top Center Trapezoid Gold Accent with Ornament */}
          <svg
            className="absolute top-0 left-1/2 -translate-x-1/2 pointer-events-none z-20"
            width="280"
            height="46"
            viewBox="0 0 280 46"
            fill="none"
          >
            <polygon points="0,0 280,0 185,40 95,40" fill="#0B0F17" />
            <polyline points="0,0 95,40 185,40 280,0" stroke="#D4AF37" strokeWidth="4" fill="none" />
            <circle cx="140" cy="22" r="4" fill="#D4AF37" />
            <path d="M115 22 Q127 12 140 22 Q153 12 165 22" stroke="#D4AF37" strokeWidth="1.5" fill="none" />
          </svg>

          {/* Subtle Center Crest Watermark */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 opacity-[0.06]">
            <svg width="380" height="380" viewBox="0 0 200 200" fill="#C5A04B">
              <circle cx="100" cy="100" r="88" fill="none" stroke="#C5A04B" strokeWidth="3" />
              <circle cx="100" cy="100" r="76" fill="none" stroke="#C5A04B" strokeWidth="1.5" strokeDasharray="4,3" />
              <path d="M100 35 L118 75 L162 78 L128 106 L140 148 L100 124 L60 148 L72 106 L38 78 L82 75 Z" />
            </svg>
          </div>

          {/* MAIN WHITE BODY */}
          <div className="relative z-10 flex-1 flex flex-col items-center justify-between px-16 pt-12 pb-3 text-center">
            {/* Row 1: Left & Right Emblems + Main Title */}
            <div className="w-full flex items-center justify-between gap-4">
              {/* Left Circular Union Jack Style Emblem */}
              <div className="w-[100px] h-[100px] rounded-full border-[3px] border-[#0A192F] shadow-md overflow-hidden shrink-0 flex items-center justify-center bg-white relative">
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  <rect width="100" height="100" fill="#012169" />
                  <path d="M0,0 L100,100 M100,0 L0,100" stroke="#FFFFFF" strokeWidth="18" />
                  <path d="M0,0 L100,100 M100,0 L0,100" stroke="#C8102E" strokeWidth="10" />
                  <path d="M50,0 L50,100 M0,50 L100,50" stroke="#FFFFFF" strokeWidth="26" />
                  <path d="M50,0 L50,100 M0,50 L100,50" stroke="#C8102E" strokeWidth="16" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="bg-[#0B1E38]/90 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-xs leading-tight text-center font-sans">
                    British Center
                    <br />
                    for Languages
                  </span>
                </div>
              </div>

              {/* Center Title Block (generous line-height & top padding to prevent clipping) */}
              <div className="flex-1 flex flex-col items-center justify-center pt-2 pb-1 space-y-1.5 overflow-visible">
                <h1
                  className="text-[38px] leading-[1.48] pt-1 pb-0.5 font-bold text-[#0A1E36] tracking-wide overflow-visible"
                  style={{
                    fontFamily:
                      lang === 'ar'
                        ? "'Alexandria', sans-serif"
                        : "'Cormorant Garamond', Georgia, serif",
                  }}
                >
                  {lang === 'ar' ? 'شهادة إتمام واعتماد' : 'Certificate of Accreditation'}
                </h1>
                <div
                  className="text-[28px] leading-[1.2] font-bold uppercase tracking-[0.14em] text-[#0A1E36]"
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                >
                  CERTIFICATE
                </div>
                <div className="w-64 flex items-center gap-2 pt-0.5">
                  <div className="h-[1px] flex-1 bg-[#C5A04B]" />
                  <span className="text-[#C5A04B] text-xs">✦</span>
                  <div className="h-[1px] flex-1 bg-[#C5A04B]" />
                </div>
              </div>

              {/* Right Circular Gold UK International Crest */}
              <div className="w-[104px] h-[104px] rounded-full bg-[#0A1E36] border-[3px] border-[#D4AF37] shadow-md shrink-0 flex flex-col items-center justify-center p-1.5 text-center">
                <img
                  src={getAssetUrl('assets/logo-trimmed.webp')}
                  alt="British Center Crest"
                  className="w-12 h-10 object-contain mb-0.5"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = getAssetUrl('assets/logo-trimmed.png');
                  }}
                />
                <span className="text-[7px] font-bold text-[#DFC075] tracking-wider uppercase leading-tight font-sans">
                  UNITED KINGDOM
                </span>
                <span className="text-[5.5px] text-white/80 uppercase tracking-wide leading-tight font-sans">
                  Intl. Training &amp; Education
                </span>
              </div>
            </div>

            {/* Row 2: Issuing Body Subheader */}
            <div className="space-y-0.5 text-[#111827]" style={{ fontFamily: "'Inter', sans-serif" }}>
              <div className="text-[12px] font-extrabold tracking-[0.1em] uppercase">
                UK INTERNATIONAL EDUCATION AND TRAINING – LONDON
              </div>
              <div className="text-[10.5px] font-bold tracking-[0.08em] uppercase text-[#1F2937]">
                BRITISH INTERNATIONAL EDUCATION INSTITUTE • ACCREDITATION DIVISION LONDON, UNITED KINGDOM
              </div>
              <div className="label-latin text-[#0A1E36]" dir="ltr">
                UKRLP 10099520 &nbsp;|&nbsp; https://UKRLP.CO.UK
              </div>
            </div>

            {/* Row 3: Certify That + STUDENT FULL NAME */}
            <div className="w-full flex flex-col items-center space-y-2 py-1">
              <div className="text-[13px] font-bold uppercase tracking-[0.14em] text-[#0A1E36]">
                {lang === 'ar' ? 'تمنح هذه الشهادة إلى:' : 'THIS IS TO CERTIFY THAT:'}
              </div>

              <div className="px-8 py-1.5 border-b-2 border-[#D4AF37] min-w-[460px]">
                <div
                  className="text-[36px] font-extrabold text-[#0A1E36] leading-tight"
                  style={{
                    fontFamily:
                      lang === 'ar'
                        ? "'Alexandria', sans-serif"
                        : "'Cormorant Garamond', Georgia, serif",
                  }}
                >
                  {holderName}
                </div>
              </div>

              {/* Status Badge + Code + Issue Date Row */}
              <div className="flex flex-wrap items-center justify-center gap-4 pt-1 text-[13px] font-bold">
                <div
                  className={`inline-flex items-center gap-1.5 px-3.5 py-0.5 rounded-full border text-[12px] ${certificate?.isValid === false
                      ? 'bg-rose-50 border-rose-400 text-rose-800'
                      : 'bg-emerald-50 border-emerald-500 text-emerald-800'
                    }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${certificate?.isValid === false ? 'bg-rose-500' : 'bg-emerald-600'
                      }`}
                  />
                  <span>{lang === 'ar' ? statusLabelAr : statusLabelEn}</span>
                </div>

                <div className="text-[#0A1E36] font-mono text-[13px]" dir="ltr">
                  {lang === 'ar' ? 'رمز الشهادة:' : 'Certificate Code:'}{' '}
                  <span className="font-extrabold text-[#9A7B2C]">{certCode}</span>
                </div>

                <div className="text-[#0A1E36] text-[13px]">
                  {lang === 'ar' ? 'تاريخ الإصدار:' : 'Issue Date:'}{' '}
                  <span className="font-bold">{formattedDate}</span>
                </div>
              </div>
            </div>

            {/* Row 4: Program & Accreditation Narrative */}
            <div className="w-full max-w-[900px] space-y-2 pb-1">
              <div className="text-[12.5px] font-semibold text-[#1F2937] leading-snug">
                {lang === 'ar'
                  ? 'قد اجتاز بنجاح متطلبات البرنامج التدريبي المعتمد لدى British Center for Languages، المعتمد بتصنيف:'
                  : 'Has successfully met the requirements of the accredited training program at British Center for Languages, awarded under classification:'}
              </div>

              <div className="text-[14px] font-extrabold text-[#0A1E36]">
                &quot;Accredited Training Center – Level A&quot;
              </div>

              <div className="px-6 py-2 bg-[#FAF8F2] border border-[#D4AF37]/60 rounded-xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#9A7B2C] mb-0.5">
                  {lang === 'ar' ? 'البرنامج التدريبي' : 'Training Program'}
                </div>
                <div className="text-[20px] font-extrabold text-[#0A1E36] leading-snug">
                  {programTitle}
                </div>
              </div>

              <div className="text-[11.5px] font-semibold text-[#374151] leading-snug">
                {lang === 'ar'
                  ? 'الحوكمة المؤسسية – الجودة التعليمية – كفاءة الموارد البشرية – تقييم ومتابعة الأداء – بيئة التدريب'
                  : 'Institutional Governance – Educational Quality – Human Resources Efficiency – Performance Evaluation & Monitoring – Training Environment'}
              </div>
            </div>
          </div>

          {/* BOTTOM DARK NAVY/BLACK FOOTER BAR */}
          <div className="relative z-10 w-full bg-[#090D16] text-white border-t-[6px] border-[#9CA3AF] px-12 py-4 flex flex-col justify-between gap-2.5">
            {/* Signatures Row (Once on Left, Once on Right — Pending Names Placeholder) */}
            <div className="w-full flex items-end justify-between text-center" dir="ltr">
              {/* Left Signature */}
              <div className="w-[260px]">
                <div className="text-[11px] font-semibold text-white/90 mb-1">
                  {lang === 'ar' ? 'الاسم' : 'Name'}
                </div>
                <div className="w-44 h-[1px] bg-[#D4AF37]/60 mx-auto mb-1.5" />
                <div
                  className="text-[20px] text-[#E6C875] italic leading-tight"
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                >
                  Head of Quality Assurance
                </div>
                <div className="text-[9.5px] text-slate-300 font-semibold tracking-wide mt-0.5">
                  UK Board for Vocational Studies
                </div>
              </div>

              {/* Center Spacer / Certified Mark */}
              <div className="w-[200px] flex flex-col items-center justify-end pb-1">
                <div className="text-[11px] text-[#E6C875] font-semibold tracking-wider uppercase font-mono">
                  Certified &amp; Verified
                </div>
              </div>

              {/* Right Signature */}
              <div className="w-[260px]">
                <div className="text-[11px] font-semibold text-white/90 mb-1">
                  {lang === 'ar' ? 'الاسم' : 'Name'}
                </div>
                <div className="w-44 h-[1px] bg-[#D4AF37]/60 mx-auto mb-1.5" />
                <div
                  className="text-[20px] text-[#E6C875] italic leading-tight"
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                >
                  Head of Quality Assurance
                </div>
                <div className="text-[9.5px] text-slate-300 font-semibold tracking-wide mt-0.5">
                  UK Board for Vocational Studies
                </div>
              </div>
            </div>

            {/* Bottom Gold Seals & QR Row */}
            <div className="w-full flex items-center justify-between pt-1" dir="ltr">
              {/* Left Seals: UK Badge + ISO */}
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 rounded-full border-2 border-[#D4AF37] flex flex-col items-center justify-center text-center bg-[#0F172A]">
                  <span className="text-[7px] font-bold text-[#E6C875] leading-tight uppercase">
                    United
                    <br />
                    Kingdom
                  </span>
                  <span className="text-[5px] text-slate-300 uppercase">Education</span>
                </div>
                <div className="flex flex-col items-center justify-center">
                  <span className="text-[20px] font-extrabold text-[#D4AF37] tracking-wider leading-none font-sans">
                    ISO
                  </span>
                  <span className="text-[6.5px] text-[#E6C875] uppercase tracking-widest mt-0.5">
                    Certified
                  </span>
                </div>
              </div>

              {/* Center Royal Emblem */}
              <div className="flex flex-col items-center justify-center text-[#D4AF37]">
                <svg width="46" height="40" viewBox="0 0 60 50" fill="#D4AF37">
                  <path d="M30 4 L35 16 L48 16 L38 24 L42 38 L30 30 L18 38 L22 24 L12 16 L25 16 Z" />
                  <rect x="16" y="40" width="28" height="3" rx="1.5" />
                </svg>
                <span className="text-[7px] tracking-widest text-slate-400 uppercase font-mono">
                  UK 4612832
                </span>
              </div>

              {/* Right Seals: IAF + Dynamic QR */}
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 rounded-full border-2 border-[#D4AF37] flex flex-col items-center justify-center text-center bg-[#0F172A]">
                  <span className="text-[11px] font-extrabold text-[#D4AF37] leading-none font-sans">
                    IAF
                  </span>
                  <span className="text-[4.5px] text-[#E6C875] uppercase leading-tight mt-0.5">
                    Accreditation
                    <br />
                    Forum
                  </span>
                </div>
                <div className="w-14 h-14 rounded-xs border-2 border-[#D4AF37] bg-[#0A0E17] p-0.5 flex items-center justify-center overflow-hidden">
                  {qrCodeUrl ? (
                    <img
                      src={qrCodeUrl}
                      alt="Verification QR Code"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <span className="text-[7px] text-[#D4AF37] font-mono">QR</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

AcademicCertificateDocument.displayName = 'AcademicCertificateDocument';
