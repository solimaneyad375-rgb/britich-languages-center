/*
 * Project Design & Development
 * Engineered by Eng. Eyad Ahmed
 * SpeedUp Software Solutions
 * © 2026 All Rights Reserved.
 */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useStudentAuth } from '../context/StudentAuthContext';
import { storage } from '../services/storage';
import {
  UserPlus,
  LogIn,
  LogOut,
  User,
  Phone,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react';

interface StudentAuthPanelProps {
  compact?: boolean;
  onSuccess?: () => void;
  defaultTab?: 'register' | 'login';
  redirectToVerify?: boolean;
}

export const StudentAuthPanel: React.FC<StudentAuthPanelProps> = ({
  onSuccess,
  defaultTab = 'register',
  redirectToVerify = true,
}) => {
  const navigate = useNavigate();
  const { lang, isRtl } = useLanguage();
  const { student, isStudentSignedIn, signInStudent, signOutStudent } = useStudentAuth();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const [tab, setTab] = useState<'register' | 'login'>(defaultTab);
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  // Registration form
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Login form
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const clearErrors = () => {
    setError(null);
    setFieldErrors({});
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    clearErrors();

    const errs: Record<string, string> = {};
    if (fullName.trim().length < 3) {
      errs.fullName =
        lang === 'ar'
          ? 'يرجى إدخال الاسم بالكامل (3 أحرف على الأقل).'
          : 'Please enter your full name (at least 3 characters).';
    }
    if (!username.trim() || username.trim().length < 3) {
      errs.username =
        lang === 'ar'
          ? 'يرجى إدخال اسم مستخدم صحيح (3 أحرف على الأقل).'
          : 'Please enter a valid username (at least 3 characters).';
    } else if (/\s/.test(username.trim())) {
      errs.username =
        lang === 'ar'
          ? 'اسم المستخدم لا يجب أن يحتوي على مسافات.'
          : 'Username must not contain spaces.';
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 7) {
      errs.phone =
        lang === 'ar'
          ? 'يرجى إدخال رقم تليفون صحيح.'
          : 'Please enter a valid phone number.';
    }
    if (password.length < 8) {
      errs.password =
        lang === 'ar'
          ? 'كلمة المرور يجب أن تكون 8 أحرف على الأقل.'
          : 'Password must be at least 8 characters long.';
    }
    if (password !== confirmPassword) {
      errs.confirmPassword =
        lang === 'ar'
          ? 'كلمتا المرور غير متطابقتين.'
          : 'Passwords do not match.';
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    const res = storage.registerStudent({
      fullName,
      username,
      phone,
      password,
    });

    if (!res.success) {
      setError(lang === 'ar' ? res.errorAr : res.errorEn);
      return;
    }

    signInStudent(res.student);
    setFullName('');
    setUsername('');
    setPhone('');
    setPassword('');
    setConfirmPassword('');

    if (onSuccess) onSuccess();
    if (redirectToVerify) {
      navigate('/verify');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    clearErrors();

    if (!loginIdentifier.trim() || !loginPassword) {
      setError(
        lang === 'ar'
          ? 'يرجى إدخال اسم المستخدم أو رقم التليفون وكلمة المرور.'
          : 'Please enter your username/phone and password.'
      );
      return;
    }

    const res = storage.authenticateStudent(loginIdentifier, loginPassword);
    if (!res.success) {
      setError(lang === 'ar' ? res.errorAr : res.errorEn);
      return;
    }

    signInStudent(res.student);
    setLoginIdentifier('');
    setLoginPassword('');

    if (onSuccess) onSuccess();
    if (redirectToVerify) {
      navigate('/verify');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Consistent input styling (44px height, same radius/border/bg/padding)
  const inputBaseClass =
    'w-full h-[44px] rounded-xs bg-slate-50 dark:bg-[#07182D] border border-gray-300 dark:border-[#C5A04B]/35 text-sm text-[#102F5C] dark:text-white placeholder:text-slate-400 focus:border-[#C5A04B] focus:ring-1 focus:ring-[#C5A04B]/40 focus:outline-none transition-colors box-border';

  const labelClass = 'block text-xs font-bold text-[#102F5C] dark:text-[#DFC075] text-start mb-1.5';

  // Signed-in state
  if (isStudentSignedIn && student) {
    return (
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        className="w-full max-w-[480px] mx-auto bg-[#0A1F38] border border-[#C5A04B]/45 rounded-xs shadow-xl text-white p-6 space-y-5 box-border overflow-x-hidden"
      >
        <div className="flex items-center gap-3 text-start">
          <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-mono text-[#DFC075] uppercase tracking-wider">
              {lang === 'ar' ? 'تم تسجيل دخول الطالب' : 'Student Signed In'}
            </div>
            <div className="text-base font-bold font-serif text-white truncate">
              {student.fullName}
            </div>
            <div className="text-xs text-slate-300 font-mono truncate">
              @{student.username} {student.phone ? `• ${student.phone}` : ''}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          {redirectToVerify && (
            <button
              type="button"
              onClick={() => {
                if (onSuccess) onSuccess();
                navigate('/verify');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full h-[44px] rounded-xs bg-[#C5A04B] hover:bg-[#DFC075] text-[#08182E] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{lang === 'ar' ? 'الانتقال لصفحة التحقق' : 'Go to Verification'}</span>
              <ArrowIcon className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={signOutStudent}
            className="w-full h-[44px] rounded-xs bg-[#152B49] hover:bg-rose-900/60 text-slate-200 hover:text-white border border-white/15 hover:border-rose-500/50 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>{lang === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="w-full max-w-[480px] mx-auto bg-white dark:bg-[#0A1F38] border border-gray-200 dark:border-[#C5A04B]/40 rounded-xs shadow-xl text-[#102F5C] dark:text-white p-6 box-border overflow-x-hidden transition-colors"
    >
      {/* Single Tab Row (no duplicated heading) */}
      <div className="grid grid-cols-2 gap-1 p-1 mb-5 rounded-xs bg-slate-100 dark:bg-[#07182D] border border-gray-200 dark:border-white/10">
        <button
          type="button"
          onClick={() => {
            setTab('register');
            clearErrors();
          }}
          className={`h-[38px] px-2 rounded-xs text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
            tab === 'register'
              ? 'bg-[#C5A04B] text-[#08182E] shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-[#102F5C] dark:hover:text-white'
          }`}
        >
          <UserPlus className="w-4 h-4 shrink-0" />
          <span>{lang === 'ar' ? 'تسجيل حساب جديد' : 'Register'}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('login');
            clearErrors();
          }}
          className={`h-[38px] px-2 rounded-xs text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
            tab === 'login'
              ? 'bg-[#C5A04B] text-[#08182E] shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-[#102F5C] dark:hover:text-white'
          }`}
        >
          <LogIn className="w-4 h-4 shrink-0" />
          <span>{lang === 'ar' ? 'دخول الطالب' : 'Student Sign In'}</span>
        </button>
      </div>

      {/* General Error Alert */}
      {error && (
        <div className="mb-4 p-3 rounded-xs bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-500/50 text-rose-800 dark:text-rose-200 text-xs font-semibold flex items-start gap-2 text-start">
          <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {tab === 'register' ? (
        <form onSubmit={handleRegister} className="space-y-4 text-start" noValidate>
          {/* 1. Full Name */}
          <div>
            <label htmlFor="bcl-reg-fullname" className={labelClass}>
              {lang === 'ar' ? 'الاسم بالكامل' : 'Full Name'}{' '}
              <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#C5A04B] absolute inset-y-0 start-3.5 my-auto pointer-events-none" />
              <input
                id="bcl-reg-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={lang === 'ar' ? 'الاسم الكامل كما يظهر بالشهادة' : 'Full name as on certificate'}
                className={`${inputBaseClass} ps-10 pe-3.5`}
                autoComplete="name"
              />
            </div>
            {fieldErrors.fullName && (
              <p className="mt-1 text-[11px] text-rose-600 dark:text-rose-400 font-medium text-start">
                {fieldErrors.fullName}
              </p>
            )}
          </div>

          {/* 2. Username */}
          <div>
            <label htmlFor="bcl-reg-username" className={labelClass}>
              {lang === 'ar' ? 'اسم المستخدم' : 'Username'}{' '}
              <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <span className="text-[#C5A04B] font-mono text-sm font-bold absolute inset-y-0 start-3.5 flex items-center pointer-events-none">
                @
              </span>
              <input
                id="bcl-reg-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={lang === 'ar' ? 'مثال: ahmed_ali' : 'e.g. ahmed_ali'}
                className={`${inputBaseClass} ps-10 pe-3.5 text-start`}
                autoComplete="username"
              />
            </div>
            {fieldErrors.username && (
              <p className="mt-1 text-[11px] text-rose-600 dark:text-rose-400 font-medium text-start">
                {fieldErrors.username}
              </p>
            )}
          </div>

          {/* 3. Phone Number */}
          <div>
            <label htmlFor="bcl-reg-phone" className={labelClass}>
              {lang === 'ar' ? 'رقم التليفون' : 'Phone Number'}{' '}
              <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#C5A04B] absolute inset-y-0 start-3.5 my-auto pointer-events-none" />
              <input
                id="bcl-reg-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={lang === 'ar' ? 'أدخل رقم التليفون' : 'Enter phone number'}
                className={`${inputBaseClass} ps-10 pe-3.5 text-start`}
                autoComplete="tel"
              />
            </div>
            {fieldErrors.phone && (
              <p className="mt-1 text-[11px] text-rose-600 dark:text-rose-400 font-medium text-start">
                {fieldErrors.phone}
              </p>
            )}
          </div>

          {/* 4. Password */}
          <div>
            <label htmlFor="bcl-reg-password" className={labelClass}>
              {lang === 'ar' ? 'كلمة المرور' : 'Password'}{' '}
              <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#C5A04B] absolute inset-y-0 start-3.5 my-auto pointer-events-none" />
              <input
                id="bcl-reg-password"
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={lang === 'ar' ? '8 أحرف على الأقل' : 'At least 8 characters'}
                className={`${inputBaseClass} ps-10 pe-10`}
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                tabIndex={-1}
                className="absolute inset-y-0 end-0 w-10 flex items-center justify-center text-slate-400 hover:text-[#C5A04B] cursor-pointer"
                aria-label={showPass ? (lang === 'ar' ? 'إخفاء كلمة المرور' : 'Hide password') : lang === 'ar' ? 'إظهار كلمة المرور' : 'Show password'}
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="mt-1 text-[11px] text-rose-600 dark:text-rose-400 font-medium text-start">
                {fieldErrors.password}
              </p>
            )}
          </div>

          {/* 5. Confirm Password */}
          <div>
            <label htmlFor="bcl-reg-confirm-password" className={labelClass}>
              {lang === 'ar' ? 'تأكيد كلمة المرور' : 'Confirm Password'}{' '}
              <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#C5A04B] absolute inset-y-0 start-3.5 my-auto pointer-events-none" />
              <input
                id="bcl-reg-confirm-password"
                type={showConfirmPass ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder={lang === 'ar' ? 'أعد كتابة كلمة المرور' : 'Re-enter password'}
                className={`${inputBaseClass} ps-10 pe-10`}
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPass(!showConfirmPass)}
                tabIndex={-1}
                className="absolute inset-y-0 end-0 w-10 flex items-center justify-center text-slate-400 hover:text-[#C5A04B] cursor-pointer"
                aria-label={showConfirmPass ? (lang === 'ar' ? 'إخفاء كلمة المرور' : 'Hide password') : lang === 'ar' ? 'إظهار كلمة المرور' : 'Show password'}
              >
                {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {fieldErrors.confirmPassword && (
              <p className="mt-1 text-[11px] text-rose-600 dark:text-rose-400 font-medium text-start">
                {fieldErrors.confirmPassword}
              </p>
            )}
          </div>

          {/* Submit Button (24px top spacing) */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full h-[46px] px-5 rounded-xs bg-[#C5A04B] hover:bg-[#DFC075] text-[#08182E] font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>{lang === 'ar' ? 'تسجيل والمتابعة للتحقق' : 'Register & Continue'}</span>
              <ArrowIcon className="w-4 h-4" />
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleLogin} className="space-y-4 text-start" noValidate>
          {/* 1. Username or Phone */}
          <div>
            <label htmlFor="bcl-login-identifier" className={labelClass}>
              {lang === 'ar' ? 'اسم المستخدم أو رقم التليفون' : 'Username or Phone'}{' '}
              <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#C5A04B] absolute inset-y-0 start-3.5 my-auto pointer-events-none" />
              <input
                id="bcl-login-identifier"
                type="text"
                value={loginIdentifier}
                onChange={(e) => setLoginIdentifier(e.target.value)}
                placeholder={lang === 'ar' ? 'اسم المستخدم أو رقم التليفون' : 'Username or phone number'}
                className={`${inputBaseClass} ps-10 pe-3.5`}
                autoComplete="username"
              />
            </div>
          </div>

          {/* 2. Password */}
          <div>
            <label htmlFor="bcl-login-password" className={labelClass}>
              {lang === 'ar' ? 'كلمة المرور' : 'Password'}{' '}
              <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#C5A04B] absolute inset-y-0 start-3.5 my-auto pointer-events-none" />
              <input
                id="bcl-login-password"
                type={showPass ? 'text' : 'password'}
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className={`${inputBaseClass} ps-10 pe-10`}
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                tabIndex={-1}
                className="absolute inset-y-0 end-0 w-10 flex items-center justify-center text-slate-400 hover:text-[#C5A04B] cursor-pointer"
                aria-label={showPass ? (lang === 'ar' ? 'إخفاء كلمة المرور' : 'Hide password') : lang === 'ar' ? 'إظهار كلمة المرور' : 'Show password'}
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Submit Button (24px top spacing) */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full h-[46px] px-5 rounded-xs bg-[#C5A04B] hover:bg-[#DFC075] text-[#08182E] font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>{lang === 'ar' ? 'دخول الطالب' : 'Sign In'}</span>
              <ArrowIcon className="w-4 h-4" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
