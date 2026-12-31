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
  compact = false,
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

  // Signed-in compact state
  if (isStudentSignedIn && student) {
    return (
      <div
        className={`w-full bg-[#0A1F38] border border-[#C5A04B]/45 rounded-xs shadow-lg text-white ${
          compact ? 'px-4 py-3 sm:px-6 sm:py-4' : 'p-6 sm:p-8'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-start">
            <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="text-xs font-mono text-[#DFC075] uppercase tracking-wider">
                {lang === 'ar' ? 'تم تسجيل دخول الطالب' : 'Student Signed In'}
              </div>
              <div className="text-sm sm:text-base font-bold font-serif text-white">
                {student.fullName}
              </div>
              <div className="text-[11px] text-slate-300 font-mono">
                @{student.username} {student.phone ? `• ${student.phone}` : ''}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {redirectToVerify && (
              <button
                type="button"
                onClick={() => {
                  navigate('/verify');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-4 py-2 rounded-xs bg-[#C5A04B] hover:bg-[#DFC075] text-[#08182E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{lang === 'ar' ? 'الانتقال لصفحة التحقق' : 'Go to Verification'}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={signOutStudent}
              className="px-3.5 py-2 rounded-xs bg-[#152B49] hover:bg-rose-900/60 text-slate-200 hover:text-white border border-white/15 hover:border-rose-500/50 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`w-full bg-white dark:bg-[#0A1F38] border border-gray-200 dark:border-[#C5A04B]/40 rounded-xs shadow-xl text-[#102F5C] dark:text-white transition-colors ${
        compact ? 'p-4 sm:p-6' : 'p-6 sm:p-8'
      }`}
    >
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-5 border-b border-gray-200 dark:border-white/10">
        <div className="text-start">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#C5A04B] dark:text-[#DFC075] uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            <span>{lang === 'ar' ? 'بوابة الطلاب' : 'Student Portal'}</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold font-serif text-[#102F5C] dark:text-white mt-0.5">
            {tab === 'register'
              ? lang === 'ar'
                ? 'تسجيل حساب طالب جديد'
                : 'Public Student Registration'
              : lang === 'ar'
              ? 'دخول الطالب'
              : 'Student Sign In'}
          </h2>
        </div>

        {/* Tab Switcher */}
        <div className="inline-flex p-1 rounded-xs bg-slate-100 dark:bg-[#07182D] border border-gray-200 dark:border-white/10 shrink-0">
          <button
            type="button"
            onClick={() => {
              setTab('register');
              clearErrors();
            }}
            className={`px-3.5 py-1.5 rounded-xs text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
              tab === 'register'
                ? 'bg-[#C5A04B] text-[#08182E] shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-[#102F5C] dark:hover:text-white'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'تسجيل جديد' : 'Register'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('login');
              clearErrors();
            }}
            className={`px-3.5 py-1.5 rounded-xs text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
              tab === 'login'
                ? 'bg-[#C5A04B] text-[#08182E] shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-[#102F5C] dark:hover:text-white'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'دخول الطالب' : 'Student Sign In'}</span>
          </button>
        </div>
      </div>

      {/* General Error */}
      {error && (
        <div className="mb-4 p-3 rounded-xs bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-500/50 text-rose-800 dark:text-rose-200 text-xs font-semibold flex items-center gap-2 text-start">
          <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {tab === 'register' ? (
        <form onSubmit={handleRegister} className="space-y-4 text-start" noValidate>
          <div
            className={`grid grid-cols-1 gap-3.5 ${
              compact ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2'
            }`}
          >
            {/* Full Name */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#102F5C] dark:text-[#DFC075]">
                {lang === 'ar' ? 'الاسم بالكامل *' : 'Full Name *'}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#C5A04B] absolute inset-y-0 start-3 my-auto pointer-events-none" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={lang === 'ar' ? 'اكتب اسمك الكامل كما يظهر بالشهادة' : 'Full name as it appears on certificate'}
                  className="w-full ps-9 pe-3 py-2.5 rounded-xs bg-slate-50 dark:bg-[#07182D] border border-gray-300 dark:border-[#C5A04B]/30 text-xs sm:text-sm text-[#102F5C] dark:text-white focus:border-[#C5A04B] focus:outline-none"
                />
              </div>
              {fieldErrors.fullName && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">{fieldErrors.fullName}</p>
              )}
            </div>

            {/* Username */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#102F5C] dark:text-[#DFC075]">
                {lang === 'ar' ? 'اسم المستخدم *' : 'Username *'}
              </label>
              <div className="relative">
                <span className="text-[#C5A04B] font-mono text-sm font-bold absolute inset-y-0 start-3 flex items-center pointer-events-none">
                  @
                </span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={lang === 'ar' ? 'مثال: ahmed_ali' : 'e.g. ahmed_ali'}
                  dir="ltr"
                  className="w-full ps-9 pe-3 py-2.5 rounded-xs bg-slate-50 dark:bg-[#07182D] border border-gray-300 dark:border-[#C5A04B]/30 text-xs sm:text-sm text-[#102F5C] dark:text-white focus:border-[#C5A04B] focus:outline-none"
                />
              </div>
              {fieldErrors.username && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">{fieldErrors.username}</p>
              )}
            </div>

            {/* Phone */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#102F5C] dark:text-[#DFC075]">
                {lang === 'ar' ? 'رقم التليفون *' : 'Phone Number *'}
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#C5A04B] absolute inset-y-0 start-3 my-auto pointer-events-none" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  dir="ltr"
                  className="w-full ps-9 pe-3 py-2.5 rounded-xs bg-slate-50 dark:bg-[#07182D] border border-gray-300 dark:border-[#C5A04B]/30 text-xs sm:text-sm text-[#102F5C] dark:text-white focus:border-[#C5A04B] focus:outline-none"
                />
              </div>
              {fieldErrors.phone && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">{fieldErrors.phone}</p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#102F5C] dark:text-[#DFC075]">
                {lang === 'ar' ? 'كلمة المرور *' : 'Password *'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#C5A04B] absolute inset-y-0 start-3 my-auto pointer-events-none" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={lang === 'ar' ? '8 أحرف على الأقل' : 'At least 8 characters'}
                  className="w-full ps-9 pe-9 py-2.5 rounded-xs bg-slate-50 dark:bg-[#07182D] border border-gray-300 dark:border-[#C5A04B]/30 text-xs sm:text-sm text-[#102F5C] dark:text-white focus:border-[#C5A04B] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  tabIndex={-1}
                  className="absolute inset-y-0 end-2.5 flex items-center text-slate-400 hover:text-[#C5A04B] cursor-pointer"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">{fieldErrors.password}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#102F5C] dark:text-[#DFC075]">
                {lang === 'ar' ? 'تأكيد كلمة المرور *' : 'Confirm Password *'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#C5A04B] absolute inset-y-0 start-3 my-auto pointer-events-none" />
                <input
                  type={showConfirmPass ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={lang === 'ar' ? 'أعد كتابة كلمة المرور' : 'Re-enter password'}
                  className="w-full ps-9 pe-9 py-2.5 rounded-xs bg-slate-50 dark:bg-[#07182D] border border-gray-300 dark:border-[#C5A04B]/30 text-xs sm:text-sm text-[#102F5C] dark:text-white focus:border-[#C5A04B] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPass(!showConfirmPass)}
                  tabIndex={-1}
                  className="absolute inset-y-0 end-2.5 flex items-center text-slate-400 hover:text-[#C5A04B] cursor-pointer"
                >
                  {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {fieldErrors.confirmPassword && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">{fieldErrors.confirmPassword}</p>
              )}
            </div>

            {/* Submit Button */}
            <div className={`flex items-end ${compact ? '' : 'sm:col-span-2'}`}>
              <button
                type="submit"
                className="w-full py-2.5 px-5 rounded-xs bg-[#C5A04B] hover:bg-[#DFC075] text-[#08182E] font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>{lang === 'ar' ? 'تسجيل والمتابعة للتحقق' : 'Register & Continue'}</span>
                <ArrowIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </form>
      ) : (
        <form onSubmit={handleLogin} className="space-y-4 text-start" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {/* Identifier */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#102F5C] dark:text-[#DFC075]">
                {lang === 'ar' ? 'اسم المستخدم أو رقم التليفون *' : 'Username or Phone *'}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#C5A04B] absolute inset-y-0 start-3 my-auto pointer-events-none" />
                <input
                  type="text"
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  placeholder={lang === 'ar' ? 'اسم المستخدم أو رقم التليفون' : 'Username or phone number'}
                  className="w-full ps-9 pe-3 py-2.5 rounded-xs bg-slate-50 dark:bg-[#07182D] border border-gray-300 dark:border-[#C5A04B]/30 text-xs sm:text-sm text-[#102F5C] dark:text-white focus:border-[#C5A04B] focus:outline-none"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#102F5C] dark:text-[#DFC075]">
                {lang === 'ar' ? 'كلمة المرور *' : 'Password *'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#C5A04B] absolute inset-y-0 start-3 my-auto pointer-events-none" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full ps-9 pe-9 py-2.5 rounded-xs bg-slate-50 dark:bg-[#07182D] border border-gray-300 dark:border-[#C5A04B]/30 text-xs sm:text-sm text-[#102F5C] dark:text-white focus:border-[#C5A04B] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  tabIndex={-1}
                  className="absolute inset-y-0 end-2.5 flex items-center text-slate-400 hover:text-[#C5A04B] cursor-pointer"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full py-2.5 px-5 rounded-xs bg-[#C5A04B] hover:bg-[#DFC075] text-[#08182E] font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>{lang === 'ar' ? 'دخول الطالب' : 'Sign In'}</span>
                <ArrowIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
};
