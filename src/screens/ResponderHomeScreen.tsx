import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  ChevronRight,
  MapPin,
  Navigation,
  Phone,
  Truck,
  Users,
} from 'lucide-react';
import { ReportStatusBadge, SeverityBadge } from '../components/StatusBadge';
import { DEFAULT_CRASH_LOCATION, useApp } from '../context/AppContext';
import type { Report } from '../types';
import { estimateDriveMinutes, haversineKm } from '../utils/routing';
import { formatRelativeMinutes, getReportSeverity } from '../utils/severity';

export function ResponderHomeScreen() {
  const {
    reports,
    activeReportId,
    setActiveReportId,
    getHospitalById,
    updateReportStatus,
    currentUser,
    approveCurrentUserDemo,
    screen,
    navigate,
    t,
  } = useApp();

  const ambulanceBase = DEFAULT_CRASH_LOCATION;

  const sortedReports = [...reports].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const criticalCount = sortedReports.filter(
    (r) => getReportSeverity(r) === 'critical'
  ).length;
  const activeDispatchCount = sortedReports.filter(
    (r) => r.status === 'accepted' || r.status === 'en_route'
  ).length;

  const selectedReport: Report | undefined =
    screen === 'responder_detail'
      ? reports.find((r) => r.id === activeReportId)
      : undefined;

  const openDetail = (reportId: string) => {
    setActiveReportId(reportId);
    navigate('responder_detail');
  };

  if (selectedReport) {
    const distKm = haversineKm(
      ambulanceBase.lat,
      ambulanceBase.lng,
      selectedReport.location.lat,
      selectedReport.location.lng
    ).toFixed(1);
    const eta = estimateDriveMinutes(Number(distKm));
    const severity = getReportSeverity(selectedReport);
    const targetHospital = getHospitalById(selectedReport.recommendedHospitalId);
    const navUrl = `https://www.google.com/maps/dir/?api=1&destination=${selectedReport.location.lat},${selectedReport.location.lng}&travelmode=driving`;

    return (
      <div className="flex flex-col gap-5 max-w-2xl">
        <button
          type="button"
          onClick={() => navigate('responder_home')}
          className="self-start inline-flex items-center gap-1.5 min-h-[44px] px-3 -ml-2 rounded-full text-ink-700 font-medium text-sm hover:bg-ink-100 dark:text-ink-200 dark:hover:bg-ink-800"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t('responder.backToList')}</span>
        </button>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink-900 dark:text-white">
            {t('responder.detailTitle')}
          </h1>
          <SeverityBadge severity={severity} />
        </div>

        <section className="rounded-2xl border border-line bg-white shadow-card overflow-hidden dark:bg-ink-900 dark:border-ink-800">
          <div className="px-5 py-3.5 bg-warm/70 border-b border-line flex items-center justify-between gap-2 dark:bg-ink-800 dark:border-ink-700">
            <span className="font-mono font-semibold text-sm text-ink-800 dark:text-ink-100">
              {selectedReport.id}
            </span>
            <ReportStatusBadge status={selectedReport.status} />
          </div>

          <dl className="divide-y divide-line dark:divide-ink-800 text-base">
            <div className="px-5 py-3.5 flex justify-between gap-3">
              <dt className="text-ink-500 dark:text-ink-400 font-medium text-sm">
                {t('responder.distance')} / {t('responder.eta')}
              </dt>
              <dd className="font-semibold text-right text-ink-900 dark:text-white">
                {distKm} {t('common.km')} · {eta} {t('common.min')}
              </dd>
            </div>
            <div className="px-5 py-3.5 flex justify-between gap-3">
              <dt className="text-ink-500 dark:text-ink-400 font-medium text-sm">
                {t('responder.victims')}
              </dt>
              <dd className="font-semibold text-ink-900 dark:text-white">
                {selectedReport.victimCount}
              </dd>
            </div>
            <div className="px-5 py-3.5 flex flex-col gap-1">
              <dt className="text-ink-500 dark:text-ink-400 font-medium text-sm">
                {t('summary.landmark')}
              </dt>
              <dd className="font-semibold text-ink-900 dark:text-white">
                {selectedReport.location.landmark}
              </dd>
              <dd className="font-mono text-xs text-ink-500 dark:text-ink-400">
                {selectedReport.location.lat.toFixed(5)}, {selectedReport.location.lng.toFixed(5)}
              </dd>
            </div>
            <div className="px-5 py-3.5 flex flex-col gap-1">
              <dt className="text-ink-500 dark:text-ink-400 font-medium text-sm">
                {t('summary.injuryCues')}
              </dt>
              <dd className="font-semibold text-ink-900 dark:text-white">
                {selectedReport.injuryCues.length > 0
                  ? selectedReport.injuryCues.map((cue) => t(`cues.${cue}`)).join(', ')
                  : t('cues.none')}
              </dd>
            </div>
            <div className="px-5 py-3.5 flex justify-between gap-3">
              <dt className="text-ink-500 dark:text-ink-400 font-medium text-sm">
                {t('responder.targetHospital')}
              </dt>
              <dd className="font-semibold text-right text-ink-900 dark:text-white">
                {targetHospital?.name ?? selectedReport.recommendedHospitalId}
              </dd>
            </div>
            <div className="px-5 py-3.5 flex justify-between gap-3">
              <dt className="text-ink-500 dark:text-ink-400 font-medium text-sm">
                {t('responder.reporterPhone')}
              </dt>
              <dd className="font-semibold">
                {selectedReport.reporter.mobile ? (
                  <a
                    href={`tel:${selectedReport.reporter.mobile}`}
                    className="inline-flex items-center gap-1.5 text-ink-900 underline dark:text-white"
                  >
                    <Phone className="w-4 h-4" aria-hidden="true" />
                    <span>{selectedReport.reporter.mobile}</span>
                  </a>
                ) : (
                  <span className="text-ink-600 dark:text-ink-300">{t('common.anonymous')}</span>
                )}
              </dd>
            </div>
          </dl>

          {selectedReport.photoUrl && (
            <div className="p-4 border-t border-line dark:border-ink-800">
              <img
                src={selectedReport.photoUrl}
                alt={t('summary.photo')}
                className="w-full max-h-56 object-cover rounded-xl border border-line"
              />
            </div>
          )}
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-400 px-1">
            {t('responder.currentAction')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => updateReportStatus(selectedReport.id, 'accepted')}
              className={`min-h-[54px] px-5 rounded-full border font-semibold flex items-center justify-center gap-2 transition-colors ${
                selectedReport.status === 'accepted'
                  ? 'border-ink-900 bg-ink-900 text-white dark:border-white dark:bg-white dark:text-ink-900'
                  : 'border-line bg-white text-ink-900 shadow-card hover:bg-warm/60 dark:bg-ink-900 dark:border-ink-700 dark:text-white'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>{t('responder.accept')}</span>
            </button>

            <button
              type="button"
              onClick={() => updateReportStatus(selectedReport.id, 'en_route')}
              className={`min-h-[54px] px-5 rounded-full border font-semibold flex items-center justify-center gap-2 transition-colors ${
                selectedReport.status === 'en_route'
                  ? 'border-safe bg-safe text-white'
                  : 'border-safe-border bg-safe-light text-safe-dark hover:bg-safe/15 dark:bg-ink-900 dark:text-emerald-200 dark:border-emerald-700'
              }`}
            >
              <Truck className="w-4 h-4" aria-hidden="true" />
              <span>{t('responder.onTheWay')}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => updateReportStatus(selectedReport.id, 'arrived')}
            className={`min-h-[50px] px-5 rounded-full border font-semibold flex items-center justify-center gap-2 transition-colors ${
              selectedReport.status === 'arrived'
                ? 'border-safe bg-safe text-white'
                : 'border-line bg-white text-ink-800 hover:bg-ink-50 dark:bg-ink-900 dark:border-ink-700 dark:text-white'
            }`}
          >
            <MapPin className="w-4 h-4" aria-hidden="true" />
            <span>{t('responder.arrived')}</span>
          </button>

          <a
            href={navUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[54px] px-5 rounded-full bg-ink-900 text-white font-semibold flex items-center justify-center gap-2 hover:bg-ink-800 dark:bg-white dark:text-ink-900"
          >
            <Navigation className="w-4 h-4" aria-hidden="true" />
            <span>{t('hospital.navigate')}</span>
          </a>
        </section>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* BizLink-inspired warm top summary band */}
      <section className="rounded-3xl bg-warm border border-line p-6 dark:bg-ink-900 dark:border-ink-800">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink-900 dark:text-white">
              {t('responder.title')}
            </h1>
            <p className="mt-1 text-base text-ink-600 dark:text-ink-300">
              {t('responder.subtitle')}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2.5 sm:min-w-[270px]">
            <div className="rounded-2xl bg-white border border-line px-3.5 py-2.5 dark:bg-ink-800 dark:border-ink-700">
              <p className="text-2xl font-bold tracking-tight text-ink-900 dark:text-white">
                {sortedReports.length}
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
                {activeDispatchCount}
              </p>
              <p className="text-xs font-medium text-ink-500 dark:text-ink-400">Active</p>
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
            <span>{t('responder.pendingBanner')}</span>
          </div>
          <button
            type="button"
            onClick={approveCurrentUserDemo}
            className="min-h-[42px] px-4 rounded-full border border-caution bg-white text-ink-900 text-sm font-semibold hover:bg-ink-50 dark:bg-ink-900 dark:text-white dark:border-amber-500"
          >
            {t('responder.mockApprove')}
          </button>
        </div>
      )}

      {sortedReports.length === 0 ? (
        <p className="rounded-2xl border border-line bg-white p-8 text-center text-ink-500 dark:bg-ink-900 dark:border-ink-800 dark:text-ink-300">
          {t('responder.empty')}
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {sortedReports.map((report) => {
            const severity = getReportSeverity(report);
            const isCritical = severity === 'critical';
            const distKm = haversineKm(
              ambulanceBase.lat,
              ambulanceBase.lng,
              report.location.lat,
              report.location.lng
            ).toFixed(1);
            const minsAgo = formatRelativeMinutes(report.createdAt);
            const hospital = getHospitalById(report.recommendedHospitalId);

            return (
              <button
                key={report.id}
                type="button"
                onClick={() => openDetail(report.id)}
                className={`w-full text-left rounded-2xl border p-5 shadow-card transition-colors flex flex-col justify-between gap-3 ${
                  isCritical
                    ? 'border-emergency/50 bg-white hover:bg-emergency-light/40 dark:bg-ink-900 dark:border-emergency'
                    : 'border-line bg-white hover:bg-warm/50 dark:bg-ink-900 dark:border-ink-800 dark:hover:bg-ink-800'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <SeverityBadge severity={severity} />
                      <ReportStatusBadge status={report.status} />
                    </div>
                    <span className="text-xs font-medium text-ink-500 dark:text-ink-400">
                      {minsAgo === 0 ? t('common.justNow') : `${minsAgo} ${t('common.ago')}`}
                    </span>
                  </div>

                  <p className="text-base font-bold text-ink-900 dark:text-white leading-snug">
                    {report.location.landmark}
                  </p>

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-600 dark:text-ink-300">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      {distKm} {t('common.km')}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" aria-hidden="true" />
                      {report.victimCount}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                      {hospital?.town ?? hospital?.name ?? ''}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-line dark:border-ink-800 flex items-center justify-between text-xs font-semibold text-ink-700 dark:text-ink-300">
                  <span className="font-mono text-ink-500">{report.id}</span>
                  <span className="inline-flex items-center gap-1">
                    {t('common.viewDetails')}
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
