import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Users, XCircle } from 'lucide-react';
import { ReportStatusBadge, SeverityBadge } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import { estimateDriveMinutes, haversineKm } from '../utils/routing';
import { getReportSeverity } from '../utils/severity';

export function HospitalHomeScreen() {
  const {
    reports,
    getHospitalById,
    updateReportStatus,
    currentUser,
    approveCurrentUserDemo,
    t,
  } = useApp();

  const [showAll, setShowAll] = useState(true);

  const staffHospitalId =
    currentUser?.organizationName?.toLowerCase().includes('dharmapuri')
      ? 'hosp-dharmapuri-trauma'
      : currentUser?.organizationName?.toLowerCase().includes('krishnagiri govt')
      ? 'hosp-krishnagiri-gmc'
      : null;

  const sortedReports = [...reports].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const visibleReports =
    !showAll && staffHospitalId
      ? sortedReports.filter((r) => r.recommendedHospitalId === staffHospitalId)
      : sortedReports;

  const readyCount = visibleReports.filter((r) => r.status === 'hospital_ready').length;
  const criticalCount = visibleReports.filter((r) => getReportSeverity(r) === 'critical').length;

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-3xl bg-warm border border-line p-6 dark:bg-ink-900 dark:border-ink-800">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink-900 dark:text-white">
              {t('hospitalStaff.title')}
            </h1>
            <p className="mt-1 text-base text-ink-600 dark:text-ink-300">
              {t('hospitalStaff.subtitle')}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2.5 sm:min-w-[270px]">
            <div className="rounded-2xl bg-white border border-line px-3.5 py-2.5 dark:bg-ink-800 dark:border-ink-700">
              <p className="text-2xl font-bold tracking-tight text-ink-900 dark:text-white">
                {visibleReports.length}
              </p>
              <p className="text-xs font-medium text-ink-500 dark:text-ink-400">Total</p>
            </div>
            <div className="rounded-2xl bg-white border border-line px-3.5 py-2.5 dark:bg-ink-800 dark:border-ink-700">
              <p className="text-2xl font-bold tracking-tight text-emergency">
                {criticalCount}
              </p>
              <p className="text-xs font-medium text-ink-500 dark:text-ink-400">
                {t('severity.critical')}
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-line px-3.5 py-2.5 dark:bg-ink-800 dark:border-ink-700">
              <p className="text-2xl font-bold tracking-tight text-safe">
                {readyCount}
              </p>
              <p className="text-xs font-medium text-ink-500 dark:text-ink-400">
                {t('status.hospital_ready')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {currentUser && !currentUser.verified && (
        <div
          role="status"
          className="rounded-2xl border border-caution-border bg-caution-light p-4 text-caution flex flex-wrap items-center justify-between gap-3 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800"
        >
          <div className="flex items-start gap-2.5 text-sm font-medium">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t('hospitalStaff.pendingBanner')}</span>
          </div>
          <button
            type="button"
            onClick={approveCurrentUserDemo}
            className="min-h-[42px] px-4 rounded-full border border-caution bg-white text-ink-900 text-sm font-semibold hover:bg-ink-50 dark:bg-ink-900 dark:text-white dark:border-amber-500"
          >
            {t('hospitalStaff.mockApprove')}
          </button>
        </div>
      )}

      {staffHospitalId && (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowAll(false)}
            className={`min-h-[42px] px-4 rounded-full border text-sm font-semibold transition-colors ${
              !showAll
                ? 'border-ink-900 bg-ink-900 text-white dark:border-white dark:bg-white dark:text-ink-900'
                : 'border-line bg-white text-ink-700 hover:bg-ink-50 dark:bg-ink-900 dark:border-ink-700 dark:text-ink-200'
            }`}
          >
            {t('hospitalStaff.viewMine')}
          </button>
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className={`min-h-[42px] px-4 rounded-full border text-sm font-semibold transition-colors ${
              showAll
                ? 'border-ink-900 bg-ink-900 text-white dark:border-white dark:bg-white dark:text-ink-900'
                : 'border-line bg-white text-ink-700 hover:bg-ink-50 dark:bg-ink-900 dark:border-ink-700 dark:text-ink-200'
            }`}
          >
            {t('hospitalStaff.viewAll')}
          </button>
        </div>
      )}

      {visibleReports.length === 0 ? (
        <p className="rounded-2xl border border-line bg-white p-8 text-center text-ink-500 dark:bg-ink-900 dark:border-ink-800 dark:text-ink-300">
          {t('hospitalStaff.empty')}
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {visibleReports.map((report) => {
            const severity = getReportSeverity(report);
            const targetHospital = getHospitalById(report.recommendedHospitalId);
            const eta = targetHospital
              ? estimateDriveMinutes(
                  haversineKm(
                    report.location.lat,
                    report.location.lng,
                    targetHospital.lat,
                    targetHospital.lng
                  )
                )
              : 15;

            return (
              <article
                key={report.id}
                className={`rounded-2xl border bg-white p-5 shadow-card flex flex-col justify-between gap-4 dark:bg-ink-900 ${
                  severity === 'critical'
                    ? 'border-emergency/50 dark:border-emergency'
                    : 'border-line dark:border-ink-800'
                }`}
              >
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <SeverityBadge severity={severity} />
                      <ReportStatusBadge status={report.status} />
                    </div>
                    <span className="font-mono text-xs font-medium text-ink-500 dark:text-ink-400">
                      {report.id}
                    </span>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                      {targetHospital?.name ?? report.recommendedHospitalId}
                    </p>
                    <p className="text-base font-bold text-ink-900 dark:text-white mt-1">
                      {report.injuryCues.length > 0
                        ? report.injuryCues.map((cue) => t(`cues.${cue}`)).join(', ')
                        : t('cues.none')}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium text-ink-600 dark:text-ink-300">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="w-4 h-4" aria-hidden="true" />
                      {t('hospitalStaff.victims')}: {report.victimCount}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-4 h-4" aria-hidden="true" />
                      {t('hospitalStaff.eta')}: {eta} {t('common.min')}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-line dark:border-ink-800">
                  <button
                    type="button"
                    onClick={() => updateReportStatus(report.id, 'hospital_ready')}
                    className={`min-h-[48px] px-3 rounded-full border font-semibold text-sm flex items-center justify-center gap-1.5 transition-colors ${
                      report.status === 'hospital_ready'
                        ? 'border-safe bg-safe text-white'
                        : 'border-safe-border bg-safe-light text-safe-dark hover:bg-safe/15 dark:bg-ink-900 dark:text-emerald-200 dark:border-emerald-700'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t('hospitalStaff.ready')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => updateReportStatus(report.id, 'hospital_declined')}
                    className={`min-h-[48px] px-3 rounded-full border font-semibold text-sm flex items-center justify-center gap-1.5 transition-colors ${
                      report.status === 'hospital_declined'
                        ? 'border-emergency bg-emergency text-white'
                        : 'border-line bg-white text-ink-800 hover:bg-ink-50 dark:bg-ink-900 dark:border-ink-700 dark:text-white'
                    }`}
                  >
                    <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t('hospitalStaff.cannotAccept')}</span>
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
