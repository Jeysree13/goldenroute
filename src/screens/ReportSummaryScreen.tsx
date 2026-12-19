import { useState } from 'react';
import { ArrowLeft, Building2, Check, Copy, MessageSquare, Send, WifiOff } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { deriveInjuryCues } from '../utils/routing';
import { buildSmsBody, buildSmsUri } from '../utils/sms';

export function ReportSummaryScreen() {
  const { draft, draftRouting, isOnline, submitDraftReport, navigate, t } = useApp();
  const [copied, setCopied] = useState(false);

  const injuryCues = deriveInjuryCues({
    conscious: draft.conscious,
    heavyBleeding: draft.heavyBleeding,
    breathing: draft.breathing,
    victimCount: draft.victimCount,
  });

  const handleSendApp = () => {
    submitDraftReport(isOnline ? 'app' : 'queued');
    navigate('hospital_result');
  };

  const handleSendSms = () => {
    const report = submitDraftReport('sms');
    const smsUri = buildSmsUri(report, draftRouting.recommendedHospital.hospital.name);
    window.location.href = smsUri;
    navigate('hospital_result');
  };

  const handleCopySms = async () => {
    const previewReport = {
      id: 'draft',
      createdAt: new Date().toISOString(),
      language: 'en' as const,
      location: { lat: draft.lat, lng: draft.lng, landmark: draft.landmark },
      victimCount: draft.victimCount,
      conscious: draft.conscious,
      heavyBleeding: draft.heavyBleeding,
      breathing: draft.breathing,
      injuryCues,
      reporter: {},
      recommendedHospitalId: draftRouting.recommendedHospital.hospital.id,
      status: 'sent' as const,
    };
    const text = buildSmsBody(previewReport, draftRouting.recommendedHospital.hospital.name);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const invertAnswer = (val: 'yes' | 'no' | 'unknown') =>
    val === 'unknown' ? 'unknown' : val === 'no' ? 'yes' : 'no';

  const rows: { label: string; value: string }[] = [
    { label: t('summary.victims'), value: String(draft.victimCount) },
    { label: t('summary.conscious'), value: t(`common.${invertAnswer(draft.conscious)}`) },
    { label: t('summary.heavyBleeding'), value: t(`common.${draft.heavyBleeding}`) },
    { label: t('summary.breathing'), value: t(`common.${invertAnswer(draft.breathing)}`) },
    {
      label: t('summary.injuryCues'),
      value:
        injuryCues.length > 0
          ? injuryCues.map((cue) => t(`cues.${cue}`)).join(', ')
          : t('cues.none'),
    },
    {
      label: t('summary.location'),
      value: `${draft.lat.toFixed(5)}, ${draft.lng.toFixed(5)}`,
    },
    {
      label: t('summary.landmark'),
      value: draft.landmark || t('common.none'),
    },
    {
      label: t('summary.photo'),
      value: draft.photoUrl ? t('common.yes') : t('summary.noPhoto'),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <button
        type="button"
        onClick={() => navigate('location_photo')}
        className="self-start inline-flex items-center gap-1.5 min-h-[44px] px-3 -ml-2 rounded-full text-ink-700 font-medium text-sm hover:bg-ink-100 dark:text-ink-200 dark:hover:bg-ink-800"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>{t('common.back')}</span>
      </button>

      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink-900 dark:text-white">
          {t('summary.title')}
        </h1>
        <p className="mt-1.5 text-base text-ink-600 dark:text-ink-300">
          {t('summary.subtitle')}
        </p>
      </div>

      {!isOnline && (
        <div
          role="status"
          className="rounded-2xl border border-caution-border bg-caution-light text-caution px-4 py-3 flex items-start gap-2.5 text-sm font-medium dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800"
        >
          <WifiOff className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{t('summary.offlineQueuedNote')}</span>
        </div>
      )}

      <section className="rounded-2xl border border-line bg-white shadow-card overflow-hidden dark:bg-ink-900 dark:border-ink-800">
        <dl className="divide-y divide-line dark:divide-ink-800">
          {rows.map((row) => (
            <div
              key={row.label}
              className="px-5 py-3.5 flex flex-col sm:flex-row sm:justify-between gap-1"
            >
              <dt className="text-sm font-medium text-ink-500 dark:text-ink-400">
                {row.label}
              </dt>
              <dd className="text-base font-semibold text-ink-900 dark:text-white sm:text-right">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>

        {draft.photoUrl && (
          <div className="p-4 border-t border-line dark:border-ink-800">
            <img
              src={draft.photoUrl}
              alt={t('summary.photo')}
              className="w-full max-h-44 object-cover rounded-xl border border-line dark:border-ink-700"
            />
          </div>
        )}
      </section>

      <div className="rounded-2xl border border-safe-border bg-safe-light px-5 py-4 flex items-start gap-3 text-safe-dark dark:bg-safe-dark dark:text-emerald-100 dark:border-emerald-700">
        <Building2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider">
            {t('summary.recommendedHospital')}
          </p>
          <p className="text-base font-bold mt-0.5">
            {draftRouting.recommendedHospital.hospital.name}
          </p>
          <p className="text-sm font-medium">
            {draftRouting.recommendedHospital.driveMinutes} {t('common.min')} ·{' '}
            {draftRouting.recommendedHospital.distanceKm} {t('common.km')}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 pt-1">
        <button
          type="button"
          onClick={handleSendApp}
          className="w-full min-h-[56px] px-6 rounded-full bg-ink-900 text-white text-base font-semibold hover:bg-ink-800 flex items-center justify-center gap-2.5 transition-colors dark:bg-white dark:text-ink-900 dark:hover:bg-ink-100"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
          <span>{t('summary.sendReport')}</span>
        </button>

        <button
          type="button"
          onClick={handleSendSms}
          className="w-full min-h-[54px] px-6 rounded-full border border-line bg-white text-ink-900 text-base font-semibold shadow-card hover:bg-warm/60 flex items-center justify-center gap-2.5 transition-colors dark:bg-ink-900 dark:border-ink-700 dark:text-white dark:hover:bg-ink-800"
        >
          <MessageSquare className="w-4 h-4" aria-hidden="true" />
          <span>{t('summary.sendSms')}</span>
        </button>

        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-ink-500 dark:text-ink-400 pt-1">
          <span>{t('summary.smsHint')}</span>
          <button
            type="button"
            onClick={handleCopySms}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full border border-line bg-white font-medium text-ink-800 hover:bg-ink-50 shrink-0 dark:bg-ink-900 dark:border-ink-700 dark:text-ink-200 dark:hover:bg-ink-800"
          >
            {copied ? (
              <Check className="w-4 h-4 text-safe" aria-hidden="true" />
            ) : (
              <Copy className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{copied ? t('summary.copiedSms') : t('summary.copySms')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
