import { Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface EmergencyCallButtonProps {
  compact?: boolean;
  className?: string;
}

/**
 * Persistent 112 emergency call control.
 * Emergency red is reserved strictly for this call action and critical alerts.
 */
export function EmergencyCallButton({ compact = false, className = '' }: EmergencyCallButtonProps) {
  const { t } = useApp();

  return (
    <a
      href="tel:112"
      aria-label={t('common.call112Aria')}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full bg-emergency text-white font-semibold tracking-tight transition-colors hover:bg-emergency-hover active:bg-emergency-dark ${
        compact ? 'px-3 sm:px-4 min-h-[42px] text-xs sm:text-sm whitespace-nowrap' : 'px-6 min-h-[52px] text-base'
      } ${className}`}
    >
      <Phone className={compact ? 'w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0' : 'w-5 h-5 shrink-0'} aria-hidden="true" />
      <span>{t('common.call112')}</span>
    </a>
  );
}
