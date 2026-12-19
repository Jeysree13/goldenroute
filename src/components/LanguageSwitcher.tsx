import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGE_OPTIONS } from '../i18n';

/**
 * Always-reachable light pill language switcher in native scripts.
 */
export function LanguageSwitcher() {
  const { settings, setLanguage, t } = useApp();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const active = LANGUAGE_OPTIONS.find((opt) => opt.code === settings.language);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={t('settings.language')}
        className="inline-flex items-center gap-1 min-h-[42px] px-2.5 sm:px-3 rounded-full border border-line bg-white text-ink-900 text-xs sm:text-sm font-medium hover:bg-ink-50 transition-colors dark:bg-ink-900 dark:text-ink-50 dark:border-ink-700 dark:hover:bg-ink-800"
      >
        <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-ink-500 dark:text-ink-300 shrink-0" aria-hidden="true" />
        <span className="max-w-[58px] sm:max-w-[76px] truncate">{active?.nativeLabel ?? 'English'}</span>
        <ChevronDown className="w-3.5 h-3.5 text-ink-400 shrink-0" aria-hidden="true" />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={t('settings.language')}
          className="absolute right-0 mt-2 w-44 rounded-2xl border border-line bg-white text-ink-900 shadow-pop z-50 overflow-hidden p-1.5 dark:bg-ink-900 dark:text-ink-50 dark:border-ink-700"
        >
          {LANGUAGE_OPTIONS.map((option) => {
            const selected = option.code === settings.language;
            return (
              <li key={option.code} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => {
                    setLanguage(option.code, true);
                    setOpen(false);
                  }}
                  className={`w-full text-left px-3.5 min-h-[44px] rounded-xl flex items-center justify-between text-sm font-medium transition-colors ${
                    selected
                      ? 'bg-warm text-ink-900 font-semibold dark:bg-ink-800 dark:text-white'
                      : 'hover:bg-ink-50 dark:hover:bg-ink-800'
                  }`}
                >
                  <span>{option.nativeLabel}</span>
                  {selected && (
                    <Check className="w-4 h-4 text-ink-900 dark:text-white shrink-0" aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
