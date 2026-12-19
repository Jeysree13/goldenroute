import { Clock, Map, Users } from 'lucide-react';
import { ReportStatusBadge, SeverityBadge } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import { formatRelativeMinutes, getReportSeverity } from '../utils/severity';

export function HistoryScreen() {
  const { reports, getHospitalById, setActiveReportId, navigate, resetDraft, t } = useApp();

  const sorted = [...reports].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink-900 dark:text-white">
          {t('history.title')}
        </h1>
        <p className="mt-1 text-base text-ink-600 dark:text-ink-300">
          {t('history.subtitle')}
        </p>
      </div>

      {sorted.length === 0 ? (
        <div className="rounded-3xl border border-line bg-white shadow-card p-8 text-center flex flex-col items-center gap-4 dark:bg-ink-900 dark:border-ink-800">
          <p className="text-base text-ink-600 dark:text-ink-300">{t('history.empty')}</p>
          <button
            type="button"
            onClick={() => {
              resetDraft();
              navigate('questions');
            }}
            className="min-h-[48px] px-6 rounded-full bg-ink-900 text-white font-semibold dark:bg-white dark:text-ink-900"
          >
            {t('history.startReport')}
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {sorted.map((report) => {
            const hospital = getHospitalById(report.recommendedHospitalId);
            const minsAgo = formatRelativeMinutes(report.createdAt);
            return (
              <article
                key={report.id}
                className="rounded-2xl border border-line bg-white shadow-card p-5 flex flex-col gap-3.5 dark:bg-ink-900 dark:border-ink-800"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <SeverityBadge severity={getReportSeverity(report)} />
                    <ReportStatusBadge status={report.status} />
                  </div>
                  <span className="text-xs font-medium text-ink-500 dark:text-ink-400 inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    {minsAgo === 0 ? t('common.justNow') : `${minsAgo} ${t('common.ago')}`}
                  </span>
                </div>

                <div>
                  <p className="font-bold text-base text-ink-900 dark:text-white">
                    {report.location.landmark}
                  </p>
                  <p className="text-sm text-ink-500 dark:text-ink-400 mt-0.5 flex flex-wrap gap-x-3">
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" aria-hidden="true" />
                      {report.victimCount}
                    </span>
                    <span>{hospital?.name ?? ''}</span>
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveReportId(report.id);
                      navigate('confirmation');
                    }}
                    className="min-h-[42px] px-4 rounded-full bg-ink-900 text-white text-sm font-semibold hover:bg-ink-800 dark:bg-white dark:text-ink-900"
                  >
                    {t('history.openConfirm')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveReportId(report.id);
                      navigate('hospital_result');
                    }}
                    className="min-h-[42px] px-4 rounded-full border border-line bg-warm text-ink-900 text-sm font-semibold hover:bg-ink-100 inline-flex items-center gap-1.5 dark:bg-ink-800 dark:border-ink-700 dark:text-white"
                  >
                    <Map className="w-4 h-4" aria-hidden="true" />
                    <span>{t('history.openRoute')}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
