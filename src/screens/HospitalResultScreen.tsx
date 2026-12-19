import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Navigation,
  Phone,
  XCircle,
} from 'lucide-react';
import { CorridorMap } from '../components/CorridorMap';
import { VerifiedBadge } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import type { CapabilityKey, RankedHospital } from '../types';
import { routeToHospital } from '../utils/routing';

export function HospitalResultScreen() {
  const { activeReport, draft, hospitals, isOnline, navigate, t } = useApp();

  const sourceLocation = activeReport
    ? activeReport.location
    : { lat: draft.lat, lng: draft.lng, landmark: draft.landmark };

  const routing = routeToHospital(
    sourceLocation,
    hospitals,
    activeReport?.injuryCues ?? [],
    activeReport
      ? {
          conscious: activeReport.conscious,
          heavyBleeding: activeReport.heavyBleeding,
          breathing: activeReport.breathing,
        }
      : {
          conscious: draft.conscious,
          heavyBleeding: draft.heavyBleeding,
          breathing: draft.breathing,
        }
  );

  const { nearestHospital, recommendedHospital, nearestIsSuitable, requiredCapabilities } = routing;

  const formatCapList = (caps: CapabilityKey[]) =>
    caps.map((cap) => t(`hospital.caps.${cap}`)).join(', ');

  const formatMissingReason = (item: RankedHospital) => {
    const parts: string[] = [];
    if (item.missingCapabilities.length > 0) {
      parts.push(`${t('hospital.missingPrefix')} ${formatCapList(item.missingCapabilities)}`);
    }
    if (!item.hospital.open24x7 && requiredCapabilities.length > 0) {
      parts.push(t('hospital.closedNow'));
    }
    return parts.join(', ');
  };

  const getAvailableCaps = (item: RankedHospital): CapabilityKey[] => {
    const keys: CapabilityKey[] = [
      'traumaSurgery',
      'neurosurgery',
      'bloodBank',
      'ct',
      'icu',
    ];
    return keys.filter((k) => item.hospital.capabilities[k]);
  };

  const navUrl = `https://www.google.com/maps/dir/?api=1&origin=${sourceLocation.lat},${sourceLocation.lng}&destination=${recommendedHospital.hospital.lat},${recommendedHospital.hospital.lng}&travelmode=driving`;

  const recAvailable = getAvailableCaps(recommendedHospital);

  return (
    <div className="flex flex-col gap-5">
      <button
        type="button"
        onClick={() => navigate(activeReport ? 'confirmation' : 'report_summary')}
        className="self-start inline-flex items-center gap-1.5 min-h-[44px] px-3 -ml-2 rounded-full text-ink-700 font-medium text-sm hover:bg-ink-100 dark:text-ink-200 dark:hover:bg-ink-800"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>{t('common.back')}</span>
      </button>

      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink-900 dark:text-white">
          {t('hospital.title')}
        </h1>
        <p className="mt-1.5 text-base text-ink-600 dark:text-ink-300">
          {t('hospital.subtitle')}
        </p>
      </div>

      <CorridorMap crashLocation={sourceLocation} routing={routing} />

      <section className="flex flex-col gap-3">
        {!nearestIsSuitable && (
          <div className="rounded-2xl border border-line bg-white shadow-card p-5 dark:bg-ink-900 dark:border-ink-800">
            <div className="flex items-start gap-3">
              <XCircle className="w-5 h-5 text-ink-500 dark:text-ink-300 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-500 dark:text-ink-400">
                  {t('hospital.nearestLabel')}
                </p>
                <p className="text-lg font-bold text-ink-900 dark:text-white mt-0.5">
                  {nearestHospital.hospital.name}, {nearestHospital.driveMinutes} {t('common.min')}
                </p>
                <p className="text-sm text-ink-600 dark:text-ink-300 mt-1">
                  {t('hospital.cannotTreat', { missing: formatMissingReason(nearestHospital) })}
                </p>
                <div className="mt-2.5">
                  <VerifiedBadge verified={nearestHospital.hospital.verified} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Recommended card styled crisply with dark ink contrast OR calm safe surface */}
        <div className="rounded-3xl border border-safe-border bg-safe-light p-6 dark:bg-safe-dark dark:border-emerald-700">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-safe-dark dark:text-emerald-200 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-safe-dark dark:text-emerald-200">
                  {t('hospital.suitableLabel')}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-safe text-white text-xs font-semibold">
                  {t('hospital.recommended')}
                </span>
              </div>
              <h2 className="text-xl font-bold tracking-tight text-ink-900 dark:text-white mt-1.5">
                {recommendedHospital.hospital.name}, {recommendedHospital.driveMinutes} {t('common.min')}
              </h2>
              <p className="text-sm font-medium text-ink-700 dark:text-emerald-100 mt-0.5">
                {recommendedHospital.distanceKm} {t('common.km')} ·{' '}
                {recommendedHospital.hospital.open24x7
                  ? t('common.open24x7')
                  : t('common.hoursLimited')}
              </p>
              <p className="text-base font-medium text-ink-900 dark:text-white mt-2.5">
                {recAvailable.length > 0
                  ? t('hospital.canTreat', { caps: formatCapList(recAvailable) })
                  : t('hospital.allBasicOk')}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <VerifiedBadge verified={recommendedHospital.hospital.verified} />
                {recommendedHospital.hospital.phone && (
                  <a
                    href={`tel:${recommendedHospital.hospital.phone}`}
                    className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-full border border-safe-border text-safe-dark text-xs font-semibold bg-white dark:bg-ink-900 dark:text-emerald-200 dark:border-emerald-700"
                  >
                    <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{recommendedHospital.hospital.phone}</span>
                  </a>
                )}
              </div>

              {!recommendedHospital.hospital.verified && (
                <p className="mt-3 text-sm font-medium text-caution dark:text-amber-200 flex items-start gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{t('hospital.unverifiedWarning')}</span>
                </p>
              )}

              {!recommendedHospital.isSuitable && (
                <p className="mt-3 text-sm font-medium text-caution dark:text-amber-200 flex items-start gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{t('hospital.fallbackWarning')}</span>
                </p>
              )}
            </div>
          </div>

          <a
            href={navUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 w-full min-h-[54px] px-5 rounded-full bg-safe text-white text-base font-semibold hover:bg-safe-hover flex items-center justify-center gap-2 transition-colors"
          >
            <Navigation className="w-4 h-4" aria-hidden="true" />
            <span>{t('hospital.navigate')}</span>
          </a>

          {!isOnline && (
            <p className="mt-2.5 text-xs font-medium text-ink-700 dark:text-emerald-100">
              {t('hospital.offlineNavNote')} ({recommendedHospital.hospital.lat.toFixed(4)},{' '}
              {recommendedHospital.hospital.lng.toFixed(4)})
            </p>
          )}
        </div>
      </section>

      <button
        type="button"
        onClick={() => navigate('confirmation')}
        className="w-full min-h-[56px] px-6 rounded-full bg-ink-900 text-white text-base font-semibold hover:bg-ink-800 flex items-center justify-center gap-2 transition-colors dark:bg-white dark:text-ink-900 dark:hover:bg-ink-100"
      >
        <span>{t('hospital.continueConfirm')}</span>
        <ArrowRight className="w-5 h-5" aria-hidden="true" />
      </button>

      <section className="pt-2 flex flex-col gap-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-500 dark:text-ink-400 flex items-center gap-2 px-1">
          <Building2 className="w-4 h-4" aria-hidden="true" />
          <span>{t('hospital.allHospitals')}</span>
        </h2>
        <div className="flex flex-col gap-2.5">
          {routing.allHospitals.map((item) => {
            const isRec = item.hospital.id === recommendedHospital.hospital.id;
            const caps = getAvailableCaps(item);
            return (
              <div
                key={item.hospital.id}
                className={`rounded-2xl border p-4 shadow-card ${
                  isRec
                    ? 'border-safe-border bg-safe-light/70 dark:bg-safe-dark/40 dark:border-emerald-700'
                    : 'border-line bg-white dark:bg-ink-900 dark:border-ink-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-ink-900 dark:text-white text-base">
                      {item.hospital.name}
                    </p>
                    <p className="text-sm text-ink-500 dark:text-ink-400">
                      {item.driveMinutes} {t('common.min')} · {item.distanceKm} {t('common.km')} ·{' '}
                      {item.hospital.open24x7 ? t('common.open24x7') : t('common.hoursLimited')}
                    </p>
                  </div>
                  <VerifiedBadge verified={item.hospital.verified} />
                </div>
                <p className="mt-2 text-sm text-ink-700 dark:text-ink-300">
                  {caps.length > 0 ? formatCapList(caps) : t('hospital.allBasicOk')}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
