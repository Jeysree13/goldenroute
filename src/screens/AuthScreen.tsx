import { useState } from 'react';
import { Ambulance, ArrowLeft, Building2, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGE_OPTIONS } from '../i18n';
import type { Language, UserRole } from '../types';

type AuthMode = 'login' | 'register';
type AuthStep =
  | 'mobile'
  | 'otp'
  | 'reg_name'
  | 'reg_role'
  | 'reg_org'
  | 'reg_lang';

const MOCK_OTP = '123456';

export function AuthScreen() {
  const {
    settings,
    findUserByMobile,
    loginWithMobile,
    registerUser,
    navigate,
    t,
  } = useApp();

  const [mode, setMode] = useState<AuthMode>('login');
  const [step, setStep] = useState<AuthStep>('mobile');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('bystander');
  const [orgName, setOrgName] = useState('');
  const [preferredLang, setPreferredLang] = useState<Language>(settings.language);
  const [error, setError] = useState<string | null>(null);

  const routeByRole = (targetRole: UserRole) => {
    if (targetRole === 'responder') navigate('responder_home');
    else if (targetRole === 'hospital') navigate('hospital_home');
    else navigate('home');
  };

  const handleMobileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = mobile.replace(/\D/g, '');
    if (cleaned.length !== 10) {
      setError(t('auth.mobileError'));
      return;
    }
    setMobile(cleaned);
    setError(null);
    setStep('otp');
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.trim() !== MOCK_OTP) {
      setError(t('auth.otpError'));
      return;
    }
    setError(null);

    if (mode === 'login') {
      const existing = findUserByMobile(mobile);
      if (existing) {
        loginWithMobile(mobile);
        routeByRole(existing.role);
        return;
      }
      setMode('register');
      setStep('reg_name');
      return;
    }
    setStep('reg_name');
  };

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setStep('reg_role');
  };

  const handleRoleContinue = (selectedRole: UserRole) => {
    setRole(selectedRole);
    if (selectedRole === 'responder' || selectedRole === 'hospital') {
      setStep('reg_org');
    } else {
      setStep('reg_lang');
    }
  };

  const handleOrgSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName.trim()) return;
    setStep('reg_lang');
  };

  const handleFinishRegister = (lang: Language) => {
    setPreferredLang(lang);
    const created = registerUser({
      name,
      mobile,
      language: lang,
      role,
      organizationName: role === 'bystander' ? undefined : orgName,
    });
    routeByRole(created.role);
  };

  const handleBack = () => {
    setError(null);
    if (step === 'mobile') navigate('home');
    else if (step === 'otp') setStep('mobile');
    else if (step === 'reg_name') setStep('otp');
    else if (step === 'reg_role') setStep('reg_name');
    else if (step === 'reg_org') setStep('reg_role');
    else if (step === 'reg_lang') {
      setStep(role === 'bystander' ? 'reg_role' : 'reg_org');
    }
  };

  return (
    <div className="flex flex-col gap-5 py-2">
      <button
        type="button"
        onClick={handleBack}
        className="self-start inline-flex items-center gap-1.5 min-h-[44px] px-3 -ml-2 rounded-full text-ink-700 font-medium text-sm hover:bg-ink-100 dark:text-ink-200 dark:hover:bg-ink-800"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>{t('common.back')}</span>
      </button>

      <div className="rounded-3xl bg-warm border border-line p-6 dark:bg-ink-900 dark:border-ink-800">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink-900 dark:text-white">
          {mode === 'login' ? t('auth.loginTitle') : t('auth.registerTitle')}
        </h1>
        <p className="mt-1.5 text-sm text-ink-600 dark:text-ink-300">
          {t('auth.emergencyNote')}
        </p>
      </div>

      {step === 'mobile' && (
        <form onSubmit={handleMobileSubmit} className="flex flex-col gap-4">
          <div className="rounded-2xl border border-line bg-white shadow-card p-5 dark:bg-ink-900 dark:border-ink-800">
            <label
              htmlFor="auth-mobile"
              className="block text-base font-semibold text-ink-900 dark:text-white mb-2.5"
            >
              {t('auth.mobileLabel')}
            </label>
            <input
              id="auth-mobile"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder={t('auth.mobilePlaceholder')}
              className="w-full min-h-[54px] px-4 rounded-xl border border-line bg-canvas text-lg text-ink-900 focus:border-ink-900 focus:bg-white dark:bg-ink-800 dark:border-ink-700 dark:text-white"
            />
            {error && (
              <p className="mt-2 text-sm font-medium text-emergency" role="alert">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full min-h-[54px] rounded-full bg-ink-900 text-white text-base font-semibold hover:bg-ink-800 dark:bg-white dark:text-ink-900 dark:hover:bg-ink-100"
          >
            {t('auth.sendOtp')}
          </button>

          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setError(null);
            }}
            className="min-h-[44px] text-sm font-semibold text-ink-700 underline dark:text-ink-300"
          >
            {mode === 'login' ? t('auth.needAccount') : t('auth.haveAccount')}
          </button>

          <div className="mt-1 rounded-2xl border border-line bg-white p-4 text-sm text-ink-700 dark:bg-ink-900 dark:border-ink-800 dark:text-ink-200">
            <p className="font-semibold mb-2.5 text-ink-900 dark:text-white">
              {t('auth.demoAccountsTitle')}
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { label: t('auth.demoResponder'), num: '9000000112' },
                { label: t('auth.demoHospital'), num: '9000000200' },
                { label: t('auth.demoBystander'), num: '9000000100' },
              ].map((demo) => (
                <button
                  key={demo.num}
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setMobile(demo.num);
                    setError(null);
                  }}
                  className="min-h-[38px] px-3.5 rounded-full border border-line bg-warm text-ink-900 text-xs font-semibold hover:bg-ink-100 dark:bg-ink-800 dark:border-ink-700 dark:text-white"
                >
                  {demo.label}
                </button>
              ))}
            </div>
          </div>
        </form>
      )}

      {step === 'otp' && (
        <form onSubmit={handleOtpSubmit} className="flex flex-col gap-4">
          <div className="rounded-2xl border border-line bg-white shadow-card p-5 dark:bg-ink-900 dark:border-ink-800">
            <label
              htmlFor="auth-otp"
              className="block text-base font-semibold text-ink-900 dark:text-white mb-2.5"
            >
              {t('auth.otpLabel')}
            </label>
            <input
              id="auth-otp"
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="123456"
              className="w-full min-h-[54px] px-4 rounded-xl border border-line bg-canvas text-xl font-mono tracking-widest text-ink-900 focus:border-ink-900 focus:bg-white dark:bg-ink-800 dark:border-ink-700 dark:text-white"
            />
            <p className="mt-2 text-sm text-ink-500 dark:text-ink-400">{t('auth.otpHint')}</p>
            {error && (
              <p className="mt-2 text-sm font-medium text-emergency" role="alert">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full min-h-[54px] rounded-full bg-ink-900 text-white text-base font-semibold hover:bg-ink-800 dark:bg-white dark:text-ink-900 dark:hover:bg-ink-100"
          >
            {t('auth.verifyOtp')}
          </button>
        </form>
      )}

      {step === 'reg_name' && (
        <form onSubmit={handleNameSubmit} className="flex flex-col gap-4">
          <div className="rounded-2xl border border-line bg-white shadow-card p-5 dark:bg-ink-900 dark:border-ink-800">
            <label
              htmlFor="auth-name"
              className="block text-base font-semibold text-ink-900 dark:text-white mb-2.5"
            >
              {t('auth.nameLabel')}
            </label>
            <input
              id="auth-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('auth.namePlaceholder')}
              className="w-full min-h-[54px] px-4 rounded-xl border border-line bg-canvas text-base text-ink-900 focus:border-ink-900 focus:bg-white dark:bg-ink-800 dark:border-ink-700 dark:text-white"
            />
          </div>
          <button
            type="submit"
            className="w-full min-h-[54px] rounded-full bg-ink-900 text-white text-base font-semibold hover:bg-ink-800 dark:bg-white dark:text-ink-900"
          >
            {t('common.next')}
          </button>
        </form>
      )}

      {step === 'reg_role' && (
        <div className="flex flex-col gap-3">
          <p className="text-base font-semibold text-ink-900 dark:text-white px-1">
            {t('auth.roleLabel')}
          </p>
          {[
            {
              id: 'bystander' as UserRole,
              label: t('auth.roleBystander'),
              desc: t('auth.roleBystanderDesc'),
              icon: User,
            },
            {
              id: 'responder' as UserRole,
              label: t('auth.roleResponder'),
              desc: t('auth.roleResponderDesc'),
              icon: Ambulance,
            },
            {
              id: 'hospital' as UserRole,
              label: t('auth.roleHospital'),
              desc: t('auth.roleHospitalDesc'),
              icon: Building2,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleRoleContinue(item.id)}
                className="w-full min-h-[76px] p-4 rounded-2xl border border-line bg-white shadow-card text-left flex items-center gap-4 hover:bg-warm/60 transition-colors dark:bg-ink-900 dark:border-ink-700 dark:hover:bg-ink-800"
              >
                <span className="w-11 h-11 rounded-xl bg-warm flex items-center justify-center shrink-0 text-ink-900 dark:bg-ink-800 dark:text-white">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-base font-bold text-ink-900 dark:text-white">{item.label}</p>
                  <p className="text-sm text-ink-500 dark:text-ink-400">{item.desc}</p>
                </div>
              </button>
            );
          })}
          <p className="text-sm text-ink-500 dark:text-ink-400 mt-1 px-1">
            {t('auth.pendingInfo')}
          </p>
        </div>
      )}

      {step === 'reg_org' && (
        <form onSubmit={handleOrgSubmit} className="flex flex-col gap-4">
          <div className="rounded-2xl border border-line bg-white shadow-card p-5 dark:bg-ink-900 dark:border-ink-800">
            <label
              htmlFor="auth-org"
              className="block text-base font-semibold text-ink-900 dark:text-white mb-2.5"
            >
              {t('auth.orgLabel')}
            </label>
            <input
              id="auth-org"
              type="text"
              required
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              placeholder={t('auth.orgPlaceholder')}
              className="w-full min-h-[54px] px-4 rounded-xl border border-line bg-canvas text-base text-ink-900 focus:border-ink-900 focus:bg-white dark:bg-ink-800 dark:border-ink-700 dark:text-white"
            />
          </div>
          <button
            type="submit"
            className="w-full min-h-[54px] rounded-full bg-ink-900 text-white text-base font-semibold hover:bg-ink-800 dark:bg-white dark:text-ink-900"
          >
            {t('common.next')}
          </button>
        </form>
      )}

      {step === 'reg_lang' && (
        <div className="flex flex-col gap-3">
          <p className="text-base font-semibold text-ink-900 dark:text-white px-1">
            {t('auth.langLabel')}
          </p>
          {LANGUAGE_OPTIONS.map((opt) => (
            <button
              key={opt.code}
              type="button"
              onClick={() => handleFinishRegister(opt.code)}
              className={`w-full min-h-[60px] px-5 rounded-2xl border shadow-card text-left text-lg font-semibold ${
                preferredLang === opt.code
                  ? 'border-ink-900 bg-ink-900 text-white dark:border-white dark:bg-white dark:text-ink-900'
                  : 'border-line bg-white text-ink-900 hover:bg-warm/60 dark:border-ink-700 dark:bg-ink-900 dark:text-white'
              }`}
            >
              {opt.nativeLabel}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
