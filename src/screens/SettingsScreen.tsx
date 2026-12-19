import { useState } from 'react';
import { LogOut, RotateCcw, ShieldCheck, User, WifiOff } from 'lucide-react';
import { VerifiedBadge } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import { LANGUAGE_OPTIONS } from '../i18n';
import type { TextSize, ThemePreference } from '../types';

export function SettingsScreen() {
  const {
    settings,
    setLanguage,
    setTheme,
    setTextSize,
    setSimulateOffline,
    currentUser,
    approveCurrentUserDemo,
    logout,
    resetDemoData,
    navigate,
    t,
  } = useApp();

  const [resetMessage, setResetMessage] = useState(false);

  const themeOptions: { value: ThemePreference; label: string }[] = [
    { value: 'light', label: t('settings.themeLight') },
    { value: 'dark', label: t('settings.themeDark') },
    { value: 'system', label: t('settings.themeSystem') },
  ];

  const sizeOptions: { value: TextSize; label: string }[] = [
    { value: 'normal', label: t('settings.textNormal') },
    { value: 'large', label: t('settings.textLarge') },
    { value: 'xlarge', label: t('settings.textXLarge') },
  ];

  const roleLabel =
    currentUser?.role === 'responder'
      ? t('auth.roleResponder')
      : currentUser?.role === 'hospital'
      ? t('auth.roleHospital')
      : t('auth.roleBystander');

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink-900 dark:text-white">
        {t('settings.title')}
      </h1>

      <section className="rounded-2xl border border-line bg-white shadow-card p-5 flex flex-col gap-3 dark:bg-ink-900 dark:border-ink-800">
        <h2 className="text-base font-semibold text-ink-900 dark:text-white flex items-center gap-2">
          <User className="w-4 h-4 text-ink-500" aria-hidden="true" />
          <span>{t('settings.profile')}</span>
        </h2>

        {!currentUser ? (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-ink-600 dark:text-ink-300">
              {t('settings.notSignedIn')}
            </p>
            <button
              type="button"
              onClick={() => navigate('auth')}
              className="self-start min-h-[46px] px-6 rounded-full bg-ink-900 text-white text-sm font-semibold hover:bg-ink-800 dark:bg-white dark:text-ink-900"
            >
              {t('common.signIn')}
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-base font-bold text-ink-900 dark:text-white">
                {currentUser.name}
              </span>
              <VerifiedBadge verified={currentUser.verified} />
            </div>
            <p className="text-ink-600 dark:text-ink-300 font-mono">{currentUser.mobile}</p>
            <p className="text-ink-700 dark:text-ink-200">
              <strong>{t('settings.role')}:</strong> {roleLabel}
            </p>
            {currentUser.organizationName && (
              <p className="text-ink-700 dark:text-ink-200">
                <strong>{t('settings.organization')}:</strong> {currentUser.organizationName}
              </p>
            )}
            <p className="text-ink-700 dark:text-ink-200">
              <strong>{t('settings.verification')}:</strong>{' '}
              {currentUser.verified
                ? t('settings.verifiedStatus')
                : t('settings.pendingStatus')}
            </p>

            <div className="flex flex-wrap gap-2 pt-2">
              {!currentUser.verified && (
                <button
                  type="button"
                  onClick={approveCurrentUserDemo}
                  className="min-h-[42px] px-4 rounded-full border border-safe-border bg-safe-light text-safe-dark font-semibold inline-flex items-center gap-1.5 dark:bg-safe-dark dark:text-emerald-200 dark:border-emerald-700"
                >
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>{t('settings.approveDemo')}</span>
                </button>
              )}

              <button
                type="button"
                onClick={logout}
                className="min-h-[42px] px-4 rounded-full border border-line bg-warm text-ink-900 font-semibold hover:bg-ink-100 inline-flex items-center gap-2 dark:bg-ink-800 dark:border-ink-700 dark:text-white"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>{t('common.signOut')}</span>
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-line bg-white shadow-card p-5 flex flex-col gap-3 dark:bg-ink-900 dark:border-ink-800">
        <h2 className="text-base font-semibold text-ink-900 dark:text-white">
          {t('settings.language')}
        </h2>
        <div className="grid grid-cols-3 gap-2">
          {LANGUAGE_OPTIONS.map((opt) => (
            <button
              key={opt.code}
              type="button"
              onClick={() => setLanguage(opt.code, true)}
              className={`min-h-[46px] px-2 rounded-full border text-sm font-semibold transition-colors ${
                settings.language === opt.code
                  ? 'border-ink-900 bg-ink-900 text-white dark:border-white dark:bg-white dark:text-ink-900'
                  : 'border-line bg-canvas text-ink-800 hover:bg-warm dark:border-ink-700 dark:bg-ink-800 dark:text-ink-100'
              }`}
            >
              {opt.nativeLabel}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-white shadow-card p-5 flex flex-col gap-3 dark:bg-ink-900 dark:border-ink-800">
        <h2 className="text-base font-semibold text-ink-900 dark:text-white">
          {t('settings.theme')}
        </h2>
        <div className="grid grid-cols-3 gap-2">
          {themeOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setTheme(opt.value)}
              className={`min-h-[46px] px-2 rounded-full border text-sm font-semibold transition-colors ${
                settings.theme === opt.value
                  ? 'border-ink-900 bg-ink-900 text-white dark:border-white dark:bg-white dark:text-ink-900'
                  : 'border-line bg-canvas text-ink-800 hover:bg-warm dark:border-ink-700 dark:bg-ink-800 dark:text-ink-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-white shadow-card p-5 flex flex-col gap-3 dark:bg-ink-900 dark:border-ink-800">
        <h2 className="text-base font-semibold text-ink-900 dark:text-white">
          {t('settings.textSize')}
        </h2>
        <div className="grid grid-cols-3 gap-2">
          {sizeOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setTextSize(opt.value)}
              className={`min-h-[46px] px-2 rounded-full border text-sm font-semibold transition-colors ${
                settings.textSize === opt.value
                  ? 'border-ink-900 bg-ink-900 text-white dark:border-white dark:bg-white dark:text-ink-900'
                  : 'border-line bg-canvas text-ink-800 hover:bg-warm dark:border-ink-700 dark:bg-ink-800 dark:text-ink-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-white shadow-card p-5 flex flex-col gap-3 dark:bg-ink-900 dark:border-ink-800">
        <h2 className="text-base font-semibold text-ink-900 dark:text-white flex items-center gap-2">
          <WifiOff className="w-4 h-4 text-ink-500" aria-hidden="true" />
          <span>{t('settings.network')}</span>
        </h2>
        <label className="flex items-start justify-between gap-3 cursor-pointer">
          <div>
            <p className="font-semibold text-base text-ink-900 dark:text-white">
              {t('settings.simulateOffline')}
            </p>
            <p className="text-sm text-ink-500 dark:text-ink-400">
              {t('settings.simulateOfflineHint')}
            </p>
          </div>
          <input
            type="checkbox"
            checked={settings.simulateOffline}
            onChange={(e) => setSimulateOffline(e.target.checked)}
            className="w-5 h-5 mt-1 accent-ink-900 shrink-0"
          />
        </label>
      </section>

      <section className="rounded-2xl border border-line bg-white shadow-card p-5 flex flex-wrap items-center justify-between gap-3 dark:bg-ink-900 dark:border-ink-800">
        <button
          type="button"
          onClick={() => {
            resetDemoData();
            setResetMessage(true);
            setTimeout(() => setResetMessage(false), 2500);
          }}
          className="min-h-[46px] px-5 rounded-full border border-line bg-warm text-ink-900 text-sm font-semibold hover:bg-ink-100 inline-flex items-center gap-2 dark:bg-ink-800 dark:border-ink-700 dark:text-white"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>{t('settings.resetDemo')}</span>
        </button>
        {resetMessage && (
          <span className="text-sm font-semibold text-safe dark:text-emerald-300" role="status">
            {t('settings.resetDone')}
          </span>
        )}
      </section>
    </div>
  );
}
