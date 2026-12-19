import { CheckCircle2, Clock, Home, Map, Navigation } from 'lucide-react';
import { ReportStatusBadge } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';

export function ConfirmationScreen() {
  const { activeReport, getHospitalById, navigate, t } = useApp();

  const hospital = activeReport
    ? getHospitalById(activeReport.recommendedHospitalId)
    : undefined;

  const mainMessage =
    activeReport?.sentVia === 'sms'
      ? t('confirmation.smsMessage')
      : activeReport?.sentVia === 'queued'
      ? t('confirmation.queuedMessage')
      : t('confirmation.message');

  const navUrl =
    activeReport && hospital
      ? `https://www.google.com/maps/dir/?api=1&origin=${activeReport.location.lat},${activeReport.location.lng}&destination=${hospital.lat},${hospital.lng}&travelmode=driving`
      : null;

  return (
    <div className="flex flex-col gap-5 py-2">
      <div className="rounded-3xl border border-safe-border bg-safe-light p-6 sm:p-7 text-ink-900 dark:bg-safe-dark dark:border-emerald-700 dark:text-white">
        <div className="flex items-start gap-3.5">
          <CheckCircle2 className="w-8 h-8 text-safe dark:text-emerald-300 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {t('confirmation.title')}
            </h1>
            <p className="mt-2 text-base font-medium leading-relaxed text-ink-800 dark:text-emerald-100">
              {mainMessage}
            </p>
          </div>
        </div>

        {activeReport && (
          <div className="mt-5 pt-4 border-t border-safe-border dark:border-emerald-800 flex flex-wrap items-center justify-between gap-2 text-sm">
            <div>
              <span className="text-ink-600 dark:text-emerald-200">{t('confirmation.reportId')}: </span>
              <span className="font-mono font-semibold">{activeReport.id}</span>
            </div>
            <ReportStatusBadge status={activeReport.status} />
          </div>
        )}
      </div>

      <section className="rounded-2xl border border-line bg-white shadow-card p-6 dark:bg-ink-900 dark:border-ink-800">
        <h2 className="text-lg font-bold tracking-tight text-ink-900 dark:text-white mb-4">
          {t('confirmation.nextStepsTitle')}
        </h2>
        <ol className="space-y-3 text-base text-ink-700 dark:text-ink-200">
          {[
            t('confirmation.nextStep1'),
            t('confirmation.nextStep2'),
            t('confirmation.nextStep3'),
            t('confirmation.nextStep4'),
          ].map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="w-7 h-7 rounded-full bg-warm border border-line text-ink-900 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 dark:bg-ink-800 dark:border-ink-700 dark:text-white">
                {i + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className="flex flex-col gap-3">
        {navUrl && (
          <a
            href={navUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[54px] px-5 rounded-full bg-safe text-white text-base font-semibold hover:bg-safe-hover flex items-center justify-center gap-2 transition-colors"
          >
            <Navigation className="w-4 h-4" aria-hidden="true" />
            <span>{t('confirmation.navigateNow')}</span>
          </a>
        )}

        <button
          type="button"
          onClick={() => navigate('hospital_result')}
          className="w-full min-h-[52px] px-5 rounded-full border border-line bg-white text-ink-900 font-semibold shadow-card hover:bg-warm/60 flex items-center justify-center gap-2 dark:bg-ink-900 dark:border-ink-700 dark:text-white dark:hover:bg-ink-800"
        >
          <Map className="w-4 h-4" aria-hidden="true" />
          <span>{t('confirmation.viewHospital')}</span>
        </button>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => navigate('history')}
            className="min-h-[48px] px-4 rounded-full border border-line bg-white text-ink-800 text-sm font-semibold hover:bg-ink-50 flex items-center justify-center gap-2 dark:bg-ink-900 dark:border-ink-700 dark:text-white dark:hover:bg-ink-800"
          >
            <Clock className="w-4 h-4" aria-hidden="true" />
            <span>{t('confirmation.viewHistory')}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="min-h-[48px] px-4 rounded-full border border-line bg-white text-ink-800 text-sm font-semibold hover:bg-ink-50 flex items-center justify-center gap-2 dark:bg-ink-900 dark:border-ink-700 dark:text-white dark:hover:bg-ink-800"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>{t('confirmation.backHome')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
