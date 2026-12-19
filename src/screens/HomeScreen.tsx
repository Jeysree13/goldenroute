import {
  AlertTriangle,
  Ambulance,
  ArrowRight,
  Building2,
  ChevronRight,
  Clock,
  Settings,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export function HomeScreen() {
  const { navigate, resetDraft, t, currentUser, reports, hospitals } = useApp();

  const handleStartReport = () => {
    resetDraft();
    navigate('questions');
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Airy warm-tinted hero card (BizLink-inspired calm top band) */}
      <section className="rounded-3xl bg-warm border border-line p-6 sm:p-8 flex flex-col gap-6 dark:bg-ink-900 dark:border-ink-800">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink-900 dark:text-white">
            {t('home.title')}
          </h1>
          <p className="mt-2 text-base text-ink-600 dark:text-ink-300 max-w-md">
            {t('home.subtitle')}
          </p>
        </div>

        {/* Single primary action button */}
        <button
          type="button"
          onClick={handleStartReport}
          className="w-full min-h-[112px] px-4 sm:px-6 py-5 rounded-2xl bg-ink-900 text-white hover:bg-ink-800 active:bg-ink-950 flex items-center justify-between gap-3 text-left transition-colors dark:bg-white dark:text-ink-900 dark:hover:bg-ink-100"
        >
          <div className="flex items-start gap-3 sm:gap-4 min-w-0 flex-1">
            <span className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0 dark:bg-ink-900/10">
              <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <span className="block text-xl sm:text-2xl font-bold tracking-tight leading-snug break-words">
                {t('home.reportCrash')}
              </span>
              <span className="block text-sm font-medium text-ink-200 mt-1 dark:text-ink-600">
                {t('home.reportCrashSub')}
              </span>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" aria-hidden="true" />
        </button>

        {/* Quiet, utilitarian corridor facts strip */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <div className="rounded-2xl bg-white border border-line px-4 py-3 dark:bg-ink-800 dark:border-ink-700">
            <p className="text-2xl font-bold tracking-tight text-ink-900 dark:text-white">
              {hospitals.length}
            </p>
            <p className="text-xs font-medium text-ink-500 dark:text-ink-400">
              {t('home.corridorHospitals')}
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-line px-4 py-3 dark:bg-ink-800 dark:border-ink-700">
            <p className="text-2xl font-bold tracking-tight text-ink-900 dark:text-white">
              {reports.length}
            </p>
            <p className="text-xs font-medium text-ink-500 dark:text-ink-400">
              {t('common.history')}
            </p>
          </div>
        </div>
      </section>

      {/* Shortcut back to staff workspace when signed in as responder/hospital */}
      {currentUser && currentUser.role !== 'bystander' && (
        <button
          type="button"
          onClick={() =>
            navigate(currentUser.role === 'responder' ? 'responder_home' : 'hospital_home')
          }
          className="w-full min-h-[60px] px-5 py-3 rounded-2xl border border-line bg-white text-ink-900 flex items-center justify-between gap-3 font-semibold text-base shadow-card hover:bg-warm/50 dark:bg-ink-900 dark:border-ink-700 dark:text-white dark:hover:bg-ink-800"
        >
          <span className="flex items-center gap-3">
            {currentUser.role === 'responder' ? (
              <Ambulance className="w-5 h-5 text-ink-700 dark:text-ink-200 shrink-0" aria-hidden="true" />
            ) : (
              <Building2 className="w-5 h-5 text-ink-700 dark:text-ink-200 shrink-0" aria-hidden="true" />
            )}
            <span>
              {currentUser.role === 'responder'
                ? t('home.responderHomeLink')
                : t('home.hospitalHomeLink')}
            </span>
          </span>
          <ChevronRight className="w-5 h-5 text-ink-400 shrink-0" aria-hidden="true" />
        </button>
      )}

      {/* Secondary navigation cards */}
      <section className="flex flex-col gap-2.5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-400 px-1">
          {t('home.quickLinks')}
        </h2>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => navigate('history')}
            className="w-full min-h-[68px] px-4 py-3.5 rounded-2xl border border-line bg-white shadow-card flex items-center justify-between gap-3 text-left hover:bg-ink-50 transition-colors dark:bg-ink-900 dark:border-ink-800 dark:hover:bg-ink-800"
          >
            <span className="flex items-center gap-3.5">
              <span className="w-10 h-10 rounded-xl bg-warm flex items-center justify-center shrink-0 text-ink-800 dark:bg-ink-800 dark:text-ink-100">
                <Clock className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="flex flex-col">
                <span className="font-semibold text-base text-ink-900 dark:text-white">
                  {t('common.history')}
                </span>
                <span className="text-sm text-ink-500 dark:text-ink-400">
                  {t('home.historyDesc')}
                </span>
              </span>
            </span>
            <ChevronRight className="w-5 h-5 text-ink-400 shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => navigate('settings')}
            className="w-full min-h-[68px] px-4 py-3.5 rounded-2xl border border-line bg-white shadow-card flex items-center justify-between gap-3 text-left hover:bg-ink-50 transition-colors dark:bg-ink-900 dark:border-ink-800 dark:hover:bg-ink-800"
          >
            <span className="flex items-center gap-3.5">
              <span className="w-10 h-10 rounded-xl bg-warm flex items-center justify-center shrink-0 text-ink-800 dark:bg-ink-800 dark:text-ink-100">
                <Settings className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="flex flex-col">
                <span className="font-semibold text-base text-ink-900 dark:text-white">
                  {t('common.settings')}
                </span>
                <span className="text-sm text-ink-500 dark:text-ink-400">
                  {t('home.settingsDesc')}
                </span>
              </span>
            </span>
            <ChevronRight className="w-5 h-5 text-ink-400 shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => navigate(currentUser ? 'settings' : 'auth')}
            className="w-full min-h-[68px] px-4 py-3.5 rounded-2xl border border-line bg-white shadow-card flex items-center justify-between gap-3 text-left hover:bg-ink-50 transition-colors dark:bg-ink-900 dark:border-ink-800 dark:hover:bg-ink-800"
          >
            <span className="flex items-center gap-3.5">
              <span className="w-10 h-10 rounded-xl bg-warm flex items-center justify-center shrink-0 text-ink-800 dark:bg-ink-800 dark:text-ink-100">
                <User className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="flex flex-col">
                <span className="font-semibold text-base text-ink-900 dark:text-white">
                  {currentUser ? `${t('home.signedInAs')}: ${currentUser.name}` : t('common.signIn')}
                </span>
                <span className="text-sm text-ink-500 dark:text-ink-400">
                  {currentUser ? currentUser.mobile : t('home.signInDesc')}
                </span>
              </span>
            </span>
            <ChevronRight className="w-5 h-5 text-ink-400 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </section>

      <p className="text-xs text-ink-400 text-center">
        {t('common.demoDataNote')}
      </p>
    </div>
  );
}
