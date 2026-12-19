import { AlertCircle, AlertTriangle, CheckCircle2, Info, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ReportStatus, SeverityLevel } from '../types';

/**
 * Clean pill badges pairing icons + text (never colour alone).
 */
export function SeverityBadge({ severity }: { severity: SeverityLevel }) {
  const { t } = useApp();

  if (severity === 'critical') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-emergency-border bg-emergency-light text-emergency-dark text-xs font-semibold dark:bg-emergency-dark dark:text-white dark:border-emergency">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{t('severity.critical')}</span>
      </span>
    );
  }
  if (severity === 'urgent') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-caution-border bg-caution-light text-caution text-xs font-semibold dark:bg-amber-950 dark:text-amber-200 dark:border-amber-700">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{t('severity.urgent')}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-line bg-ink-50 text-ink-700 text-xs font-semibold dark:bg-ink-800 dark:text-ink-200 dark:border-ink-700">
      <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{t('severity.standard')}</span>
    </span>
  );
}

export function ReportStatusBadge({ status }: { status: ReportStatus }) {
  const { t } = useApp();

  const isPositive = status === 'hospital_ready' || status === 'arrived';
  const isDeclined = status === 'hospital_declined';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold ${
        isPositive
          ? 'bg-safe-light text-safe-dark border-safe-border dark:bg-safe-dark dark:text-emerald-200 dark:border-emerald-700'
          : isDeclined
          ? 'bg-emergency-light text-emergency-dark border-emergency-border dark:bg-emergency-dark dark:text-white dark:border-emergency'
          : 'bg-white text-ink-700 border-line dark:bg-ink-800 dark:text-ink-200 dark:border-ink-700'
      }`}
    >
      {isPositive ? (
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      ) : isDeclined ? (
        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>{t(`status.${status}`)}</span>
    </span>
  );
}

export function VerifiedBadge({ verified }: { verified: boolean }) {
  const { t } = useApp();
  if (verified) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-safe-border bg-safe-light text-safe-dark text-xs font-semibold dark:bg-safe-dark dark:text-emerald-200 dark:border-emerald-700">
        <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{t('common.verified')}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-caution-border bg-caution-light text-caution text-xs font-semibold dark:bg-amber-950 dark:text-amber-200 dark:border-amber-700">
      <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{t('common.unverifiedShort')}</span>
    </span>
  );
}
