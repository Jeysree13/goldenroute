import { WifiOff } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function OfflineBanner() {
  const { isOnline, t } = useApp();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-caution-light border-b border-caution-border text-caution px-4 py-2.5 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800"
    >
      <div className="max-w-3xl mx-auto flex items-center gap-2.5 text-sm font-medium">
        <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{t('common.offlineBanner')}</span>
      </div>
    </div>
  );
}
