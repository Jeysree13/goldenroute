import { useApp } from '../context/AppContext';

interface ProgressDotsProps {
  current: number;
  total: number;
}

export function ProgressDots({ current, total }: ProgressDotsProps) {
  const { t } = useApp();

  return (
    <div className="flex items-center justify-between gap-3">
      <div
        className="flex items-center gap-2"
        role="progressbar"
        aria-valuenow={current}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-label={t('common.stepOf', { current, total })}
      >
        {Array.from({ length: total }).map((_, idx) => {
          const stepNumber = idx + 1;
          const isActive = stepNumber === current;
          const isDone = stepNumber < current;
          return (
            <span
              key={stepNumber}
              className={`h-2 rounded-full transition-all ${
                isActive
                  ? 'w-8 bg-ink-900 dark:bg-white'
                  : isDone
                  ? 'w-2 bg-safe dark:bg-emerald-400'
                  : 'w-2 bg-ink-200 dark:bg-ink-700'
              }`}
            />
          );
        })}
      </div>
      <span className="text-xs font-semibold text-ink-500 dark:text-ink-400 px-2.5 py-1 rounded-full bg-white border border-line dark:bg-ink-900 dark:border-ink-700">
        {t('common.stepOf', { current, total })}
      </span>
    </div>
  );
}
