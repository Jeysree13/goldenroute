import { ArrowRight, Globe } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGE_OPTIONS } from '../i18n';

export function LanguageSelectScreen() {
  const { settings, setLanguage, navigate, t } = useApp();

  return (
    <div className="py-8 flex flex-col gap-8">
      <div className="rounded-3xl bg-warm p-6 sm:p-8 border border-line dark:bg-ink-900 dark:border-ink-800">
        <div className="w-11 h-11 rounded-2xl bg-white border border-line flex items-center justify-center mb-5 dark:bg-ink-800 dark:border-ink-700">
          <Globe className="w-5 h-5 text-ink-900 dark:text-white" aria-hidden="true" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-ink-900 dark:text-white">
          {t('languageSelect.title')}
        </h1>
        <p className="mt-2 text-base text-ink-600 dark:text-ink-300">
          {t('languageSelect.subtitle')}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {LANGUAGE_OPTIONS.map((option) => {
          const isSelected = settings.language === option.code;
          return (
            <button
              key={option.code}
              type="button"
              onClick={() => {
                setLanguage(option.code, true);
                navigate('home');
              }}
              className={`w-full min-h-[72px] px-6 rounded-2xl border flex items-center justify-between text-left transition-colors shadow-card ${
                isSelected
                  ? 'border-ink-900 bg-ink-900 text-white dark:border-white dark:bg-white dark:text-ink-900'
                  : 'border-line bg-white text-ink-900 hover:bg-warm/60 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-50 dark:hover:bg-ink-800'
              }`}
            >
              <span className="text-xl font-semibold tracking-tight">{option.nativeLabel}</span>
              <ArrowRight
                className={`w-5 h-5 shrink-0 ${
                  isSelected ? 'text-white dark:text-ink-900' : 'text-ink-400'
                }`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>

      <p className="text-sm text-ink-500 dark:text-ink-400 text-center">
        {t('common.call112Note')}
      </p>
    </div>
  );
}
