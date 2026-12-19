import { useState } from 'react';
import { ArrowLeft, Check, HelpCircle, X } from 'lucide-react';
import { ProgressDots } from '../components/ProgressDots';
import { VoiceInputButton } from '../components/VoiceControls';
import { useApp } from '../context/AppContext';
import type { Answer } from '../types';

type QuestionStep = 0 | 1 | 2 | 3;

export function QuestionsScreen() {
  const { draft, updateDraft, navigate, t } = useApp();
  const [step, setStep] = useState<QuestionStep>(0);
  const [voiceFeedback, setVoiceFeedback] = useState<string | null>(null);

  const goBack = () => {
    setVoiceFeedback(null);
    if (step === 0) navigate('home');
    else setStep((prev) => (prev - 1) as QuestionStep);
  };

  const goNext = () => {
    setVoiceFeedback(null);
    if (step === 3) navigate('first_aid');
    else setStep((prev) => (prev + 1) as QuestionStep);
  };

  // "Is anyone NOT awake?" and "Is anyone NOT breathing?" have inverted semantics
  // relative to the Report schema's `conscious` and `breathing` fields.
  const toStoredAnswer = (
    field: 'conscious' | 'heavyBleeding' | 'breathing',
    uiAnswer: Answer
  ): Answer => {
    if (field === 'heavyBleeding' || uiAnswer === 'unknown') return uiAnswer;
    return uiAnswer === 'yes' ? 'no' : 'yes';
  };

  const toUiAnswer = (
    field: 'conscious' | 'heavyBleeding' | 'breathing',
    stored: Answer
  ): Answer => {
    if (field === 'heavyBleeding' || stored === 'unknown') return stored;
    return stored === 'no' ? 'yes' : 'no';
  };

  const chooseAnswer = (field: 'conscious' | 'heavyBleeding' | 'breathing', uiValue: Answer) => {
    updateDraft({ [field]: toStoredAnswer(field, uiValue) });
    goNext();
  };

  const handleVoiceAnswer = (transcript: string) => {
    const clean = transcript.toLowerCase();
    if (step === 0) {
      const match = clean.match(/\d+/);
      if (match) {
        const count = Math.min(10, Math.max(1, parseInt(match[0], 10)));
        updateDraft({ victimCount: count });
        setVoiceFeedback(null);
        goNext();
        return;
      }
      setVoiceFeedback(t('questions.voiceUnmatched'));
      return;
    }

    const field = step === 1 ? 'conscious' : step === 2 ? 'heavyBleeding' : 'breathing';
    if (
      clean.includes('yes') ||
      clean.includes('ஆம்') ||
      clean.includes('हाँ') ||
      clean.includes('हां')
    ) {
      chooseAnswer(field, 'yes');
    } else if (
      clean.includes('no') ||
      clean.includes('இல்லை') ||
      clean.includes('नहीं')
    ) {
      chooseAnswer(field, 'no');
    } else if (
      clean.includes('not sure') ||
      clean.includes('unknown') ||
      clean.includes('தெரியவில்லை') ||
      clean.includes('पता नहीं')
    ) {
      chooseAnswer(field, 'unknown');
    } else {
      setVoiceFeedback(t('questions.voiceUnmatched'));
    }
  };

  const renderYesNo = (
    field: 'conscious' | 'heavyBleeding' | 'breathing',
    titleKey: string,
    hintKey: string
  ) => {
    const currentVal = toUiAnswer(field, draft[field]);
    const options: { value: Answer; label: string; icon: React.ReactNode; style: string }[] = [
      {
        value: 'yes',
        label: t('common.yes'),
        icon: <Check className="w-5 h-5 shrink-0" aria-hidden="true" />,
        style:
          currentVal === 'yes'
            ? 'border-ink-900 bg-ink-900 text-white dark:border-white dark:bg-white dark:text-ink-900'
            : 'border-line bg-white text-ink-900 hover:bg-warm/60 dark:border-ink-700 dark:bg-ink-900 dark:text-white dark:hover:bg-ink-800',
      },
      {
        value: 'no',
        label: t('common.no'),
        icon: <X className="w-5 h-5 shrink-0" aria-hidden="true" />,
        style:
          currentVal === 'no'
            ? 'border-ink-900 bg-ink-900 text-white dark:border-white dark:bg-white dark:text-ink-900'
            : 'border-line bg-white text-ink-900 hover:bg-warm/60 dark:border-ink-700 dark:bg-ink-900 dark:text-white dark:hover:bg-ink-800',
      },
      {
        value: 'unknown',
        label: t('common.unknown'),
        icon: <HelpCircle className="w-5 h-5 shrink-0" aria-hidden="true" />,
        style:
          currentVal === 'unknown'
            ? 'border-ink-800 bg-warm text-ink-900 dark:border-ink-400 dark:bg-ink-700 dark:text-white'
            : 'border-line bg-white text-ink-700 hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-200 dark:hover:bg-ink-800',
      },
    ];

    return (
      <div className="flex flex-col gap-6">
        <div className="rounded-3xl bg-warm border border-line p-6 dark:bg-ink-900 dark:border-ink-800">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink-900 dark:text-white">
            {t(titleKey)}
          </h1>
          <p className="mt-2 text-base text-ink-600 dark:text-ink-300">
            {t(hintKey)}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => chooseAnswer(field, opt.value)}
              className={`w-full min-h-[68px] px-5 rounded-2xl border shadow-card flex items-center gap-3.5 text-lg font-semibold transition-colors ${opt.style}`}
            >
              {opt.icon}
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3 -ml-2 rounded-full text-ink-700 font-medium text-sm hover:bg-ink-100 dark:text-ink-200 dark:hover:bg-ink-800"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t('common.back')}</span>
        </button>
        <span className="text-xs font-semibold uppercase tracking-wider text-ink-400">
          {t('questions.title')}
        </span>
      </div>

      <ProgressDots current={step + 1} total={4} />

      {step === 0 ? (
        <div className="flex flex-col gap-6">
          <div className="rounded-3xl bg-warm border border-line p-6 dark:bg-ink-900 dark:border-ink-800">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink-900 dark:text-white">
              {t('questions.victimCount')}
            </h1>
            <p className="mt-2 text-base text-ink-600 dark:text-ink-300">
              {t('questions.victimHint')}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3].map((count) => {
              const selected = draft.victimCount === count;
              return (
                <button
                  key={count}
                  type="button"
                  onClick={() => {
                    updateDraft({ victimCount: count });
                    goNext();
                  }}
                  className={`min-h-[88px] rounded-2xl border shadow-card text-3xl font-bold tracking-tight transition-colors ${
                    selected
                      ? 'border-ink-900 bg-ink-900 text-white dark:border-white dark:bg-white dark:text-ink-900'
                      : 'border-line bg-white text-ink-900 hover:bg-warm/60 dark:border-ink-700 dark:bg-ink-900 dark:text-white dark:hover:bg-ink-800'
                  }`}
                >
                  {count}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                updateDraft({ victimCount: 4 });
                goNext();
              }}
              className={`min-h-[88px] rounded-2xl border shadow-card text-2xl font-bold tracking-tight transition-colors ${
                draft.victimCount >= 4
                  ? 'border-ink-900 bg-ink-900 text-white dark:border-white dark:bg-white dark:text-ink-900'
                  : 'border-line bg-white text-ink-900 hover:bg-warm/60 dark:border-ink-700 dark:bg-ink-900 dark:text-white dark:hover:bg-ink-800'
              }`}
            >
              4+ ({t('questions.victimMore')})
            </button>
          </div>
        </div>
      ) : step === 1 ? (
        renderYesNo('conscious', 'questions.conscious', 'questions.consciousHint')
      ) : step === 2 ? (
        renderYesNo('heavyBleeding', 'questions.heavyBleeding', 'questions.heavyBleedingHint')
      ) : (
        renderYesNo('breathing', 'questions.breathing', 'questions.breathingHint')
      )}

      <div className="pt-2 flex flex-col gap-2">
        <VoiceInputButton
          label={t('questions.voiceTip')}
          onTranscript={handleVoiceAnswer}
        />
        {voiceFeedback && (
          <p className="text-sm font-medium text-caution dark:text-amber-200" role="status">
            {voiceFeedback}
          </p>
        )}
      </div>
    </div>
  );
}
