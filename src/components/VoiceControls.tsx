import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Square, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  speakText,
  startVoiceInput,
  stopSpeaking,
} from '../utils/speech';

interface ReadAloudButtonProps {
  text: string;
}

export function ReadAloudButton({ text }: ReadAloudButtonProps) {
  const { settings, t } = useApp();
  const [speaking, setSpeaking] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    return () => stopSpeaking();
  }, [text]);

  const handleToggle = () => {
    if (!isSpeechSynthesisSupported()) {
      setNotice(t('firstAid.speechNotSupported'));
      return;
    }
    setNotice(null);
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    const ok = speakText(text, settings.language, () => setSpeaking(false));
    if (!ok) {
      setSpeaking(false);
      setNotice(t('firstAid.speechNotSupported'));
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={handleToggle}
        className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-full border text-sm font-semibold transition-colors ${
          speaking
            ? 'border-ink-900 bg-ink-900 text-white dark:border-white dark:bg-white dark:text-ink-900'
            : 'border-line bg-warm text-ink-900 hover:bg-ink-100 dark:border-ink-700 dark:bg-ink-800 dark:text-white dark:hover:bg-ink-700'
        }`}
      >
        {speaking ? (
          <Square className="w-4 h-4 shrink-0" aria-hidden="true" />
        ) : (
          <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
        )}
        <span>{speaking ? t('firstAid.stopReading') : t('firstAid.readAloud')}</span>
      </button>
      {notice && (
        <p className="mt-2 text-sm text-ink-500 dark:text-ink-300" role="status">
          {notice}
        </p>
      )}
    </div>
  );
}

interface VoiceInputButtonProps {
  label: string;
  onTranscript: (text: string) => void;
  className?: string;
}

export function VoiceInputButton({ label, onTranscript, className = '' }: VoiceInputButtonProps) {
  const { settings, t } = useApp();
  const [listening, setListening] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      stopRef.current?.();
    };
  }, []);

  const handleToggle = () => {
    if (listening) {
      stopRef.current?.();
      setListening(false);
      return;
    }

    if (!isSpeechRecognitionSupported()) {
      setMessage(t('questions.voiceNotSupported'));
      return;
    }

    setMessage(null);
    setListening(true);
    const stop = startVoiceInput(
      settings.language,
      (transcript) => {
        setMessage(t('questions.voiceHeard', { text: transcript }));
        onTranscript(transcript);
      },
      () => setListening(false),
      () => {
        setListening(false);
        setMessage(t('questions.voiceNotSupported'));
      }
    );
    stopRef.current = stop;
    if (!stop) setListening(false);
  };

  return (
    <div className={className}>
      <button
        type="button"
        onClick={handleToggle}
        aria-pressed={listening}
        className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-full border text-sm font-semibold transition-colors ${
          listening
            ? 'border-emergency bg-emergency-light text-emergency-dark dark:bg-emergency-dark dark:text-white'
            : 'border-line bg-white text-ink-800 hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-100 dark:hover:bg-ink-800'
        }`}
      >
        {listening ? (
          <MicOff className="w-4 h-4 shrink-0" aria-hidden="true" />
        ) : (
          <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
        )}
        <span>{listening ? t('questions.voiceListening') : label}</span>
      </button>
      {message && (
        <p className="mt-1.5 text-sm text-ink-600 dark:text-ink-300" role="status">
          {message}
        </p>
      )}
    </div>
  );
}
