import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Clock,
  Droplet,
  Heart,
  Phone,
  Shield,
  User,
  Wind,
} from 'lucide-react';
import firstAidJson from '../data/firstAid.json';
import { ProgressDots } from '../components/ProgressDots';
import { ReadAloudButton, VoiceInputButton } from '../components/VoiceControls';
import { useApp } from '../context/AppContext';
import type { FirstAidStepDef } from '../types';
import { stopSpeaking } from '../utils/speech';

const ICON_MAP = {
  shield: Shield,
  phone: Phone,
  droplet: Droplet,
  wind: Wind,
  heart: Heart,
  user: User,
  clock: Clock,
};

export function FirstAidScreen() {
  const { draft, navigate, t } = useApp();
  const [index, setIndex] = useState(0);

  const steps = useMemo(() => {
    const all = firstAidJson as FirstAidStepDef[];
    return all.filter((step) => {
      if (!step.onlyWhen) return true;
      if (step.onlyWhen === 'heavyBleeding') return draft.heavyBleeding === 'yes';
      if (step.onlyWhen === 'notBreathing')
        return draft.breathing === 'no' || draft.breathing === 'unknown';
      if (step.onlyWhen === 'unconscious')
        return draft.conscious === 'no' || draft.conscious === 'unknown';
      return true;
    });
  }, [draft.breathing, draft.conscious, draft.heavyBleeding]);

  const currentStep = steps[Math.min(index, steps.length - 1)];
  const Icon = ICON_MAP[currentStep.icon];
  const stepTitle = t(`firstAid.steps.${currentStep.id}.title`);
  const stepBody = t(`firstAid.steps.${currentStep.id}.body`);
  const isLast = index >= steps.length - 1;

  const goBack = () => {
    stopSpeaking();
    if (index === 0) navigate('questions');
    else setIndex((i) => Math.max(0, i - 1));
  };

  const goNext = () => {
    stopSpeaking();
    if (isLast) navigate('location_photo');
    else setIndex((i) => Math.min(steps.length - 1, i + 1));
  };

  const handleVoiceCommand = (transcript: string) => {
    const lower = transcript.toLowerCase();
    if (lower.includes('next') || lower.includes('அடுத்து') || lower.includes('आगे')) {
      goNext();
    } else if (lower.includes('back') || lower.includes('பின்') || lower.includes('पीछे')) {
      goBack();
    }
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
          {t('firstAid.title')}
        </span>
      </div>

      {/* Mandatory safety disclaimer */}
      <div
        role="note"
        className="rounded-2xl border border-emergency-border bg-emergency-light text-emergency-dark px-4 py-3 flex items-start gap-2.5 text-sm font-medium dark:bg-emergency-dark dark:text-white dark:border-emergency"
      >
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        <span>{t('firstAid.disclaimer')}</span>
      </div>

      <ProgressDots current={index + 1} total={steps.length} />

      <article className="rounded-3xl border border-line bg-white shadow-card p-6 sm:p-7 flex flex-col gap-5 dark:bg-ink-900 dark:border-ink-800">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-warm border border-line text-ink-900 flex items-center justify-center shrink-0 dark:bg-ink-800 dark:border-ink-700 dark:text-white">
            <Icon className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">
              {t('common.stepOf', { current: index + 1, total: steps.length })}
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-ink-900 dark:text-white leading-snug mt-0.5">
              {stepTitle}
            </h1>
          </div>
        </div>

        <p className="text-lg leading-relaxed text-ink-700 dark:text-ink-200">
          {stepBody}
        </p>

        <div className="flex flex-wrap gap-2.5 pt-2 border-t border-line dark:border-ink-800">
          <ReadAloudButton text={`${stepTitle}. ${stepBody}`} />
          <VoiceInputButton
            label={t('firstAid.voiceCommand')}
            onTranscript={handleVoiceCommand}
          />
        </div>
      </article>

      <button
        type="button"
        onClick={goNext}
        className="w-full min-h-[56px] px-6 rounded-full bg-ink-900 text-white text-base font-semibold hover:bg-ink-800 flex items-center justify-center gap-2 transition-colors dark:bg-white dark:text-ink-900 dark:hover:bg-ink-100"
      >
        <span>{isLast ? t('firstAid.continueToLocation') : t('common.next')}</span>
        <ArrowRight className="w-5 h-5" aria-hidden="true" />
      </button>
    </div>
  );
}
