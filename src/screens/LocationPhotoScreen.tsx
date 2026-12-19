import { ChangeEvent, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Camera, LocateFixed, MapPin, Trash2 } from 'lucide-react';
import { VoiceInputButton } from '../components/VoiceControls';
import { DEFAULT_CRASH_LOCATION, useApp } from '../context/AppContext';

export function LocationPhotoScreen() {
  const { draft, updateDraft, navigate, t } = useApp();
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'detecting' | 'ok' | 'fallback'>('idle');

  const detectGps = () => {
    if (!('geolocation' in navigator)) {
      setGpsStatus('fallback');
      return;
    }
    setGpsStatus('detecting');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        updateDraft({
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        });
        setGpsStatus('ok');
      },
      () => {
        updateDraft({
          lat: DEFAULT_CRASH_LOCATION.lat,
          lng: DEFAULT_CRASH_LOCATION.lng,
        });
        setGpsStatus('fallback');
      },
      { enableHighAccuracy: true, timeout: 6000, maximumAge: 30000 }
    );
  };

  useEffect(() => {
    detectGps();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateDraft({ photoUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col gap-5">
      <button
        type="button"
        onClick={() => navigate('first_aid')}
        className="self-start inline-flex items-center gap-1.5 min-h-[44px] px-3 -ml-2 rounded-full text-ink-700 font-medium text-sm hover:bg-ink-100 dark:text-ink-200 dark:hover:bg-ink-800"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>{t('common.back')}</span>
      </button>

      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink-900 dark:text-white">
          {t('location.title')}
        </h1>
        <p className="mt-1.5 text-base text-ink-600 dark:text-ink-300">
          {t('location.subtitle')}
        </p>
      </div>

      {/* GPS card */}
      <section className="rounded-2xl border border-line bg-warm/70 p-5 flex flex-col gap-3 dark:bg-ink-900 dark:border-ink-800">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-semibold text-ink-900 dark:text-white">
            <MapPin className="w-4 h-4 text-ink-700 dark:text-ink-200" aria-hidden="true" />
            <span>{t('location.gpsLabel')}</span>
          </div>
          <button
            type="button"
            onClick={detectGps}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full border border-line bg-white text-sm font-medium text-ink-800 hover:bg-ink-50 dark:bg-ink-800 dark:border-ink-700 dark:text-white"
          >
            <LocateFixed className="w-4 h-4" aria-hidden="true" />
            <span>{t('location.detectAgain')}</span>
          </button>
        </div>

        <p className="font-mono text-base font-semibold text-ink-900 dark:text-white">
          {draft.lat.toFixed(5)}, {draft.lng.toFixed(5)}
        </p>

        <p className="text-sm text-ink-600 dark:text-ink-300" role="status">
          {gpsStatus === 'detecting'
            ? t('location.detecting')
            : gpsStatus === 'ok'
            ? t('location.gpsDetected')
            : t('location.gpsFallback')}
        </p>
      </section>

      {/* Landmark input */}
      <section className="rounded-2xl border border-line bg-white shadow-card p-5 flex flex-col gap-3 dark:bg-ink-900 dark:border-ink-800">
        <label
          htmlFor="landmark-input"
          className="text-base font-semibold text-ink-900 dark:text-white"
        >
          {t('location.landmarkLabel')}
        </label>
        <input
          id="landmark-input"
          type="text"
          value={draft.landmark}
          onChange={(e) => updateDraft({ landmark: e.target.value })}
          placeholder={t('location.landmarkPlaceholder')}
          className="w-full min-h-[52px] px-4 rounded-xl border border-line bg-canvas text-base text-ink-900 focus:border-ink-900 focus:bg-white dark:bg-ink-800 dark:border-ink-700 dark:text-white"
        />
        <VoiceInputButton
          label={t('location.landmarkVoice')}
          onTranscript={(text) => updateDraft({ landmark: text })}
        />
      </section>

      {/* Optional scene photo */}
      <section className="rounded-2xl border border-line bg-white shadow-card p-5 flex flex-col gap-3 dark:bg-ink-900 dark:border-ink-800">
        <div>
          <h2 className="text-base font-semibold text-ink-900 dark:text-white">
            {t('location.photoLabel')}
          </h2>
          <p className="text-sm text-ink-500 dark:text-ink-400 mt-0.5">
            {t('location.photoHint')}
          </p>
        </div>

        {draft.photoUrl && (
          <div className="rounded-xl overflow-hidden border border-line dark:border-ink-700">
            <img
              src={draft.photoUrl}
              alt={t('summary.photo')}
              className="w-full max-h-56 object-cover block"
            />
          </div>
        )}

        <div className="flex flex-wrap gap-2.5">
          <label className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-full border border-line bg-warm text-ink-900 font-semibold text-sm cursor-pointer hover:bg-ink-100 dark:bg-ink-800 dark:border-ink-700 dark:text-white">
            <Camera className="w-4 h-4" aria-hidden="true" />
            <span>{draft.photoUrl ? t('location.changePhoto') : t('location.addPhoto')}</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handlePhotoChange}
              className="sr-only"
            />
          </label>

          {draft.photoUrl && (
            <button
              type="button"
              onClick={() => updateDraft({ photoUrl: undefined })}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-full border border-line text-ink-700 font-medium text-sm hover:bg-ink-50 dark:border-ink-700 dark:text-ink-200 dark:hover:bg-ink-800"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>{t('location.removePhoto')}</span>
            </button>
          )}
        </div>
      </section>

      <button
        type="button"
        onClick={() => navigate('report_summary')}
        className="w-full min-h-[56px] px-6 rounded-full bg-ink-900 text-white text-base font-semibold hover:bg-ink-800 flex items-center justify-center gap-2 transition-colors dark:bg-white dark:text-ink-900 dark:hover:bg-ink-100"
      >
        <span>{t('location.reviewReport')}</span>
        <ArrowRight className="w-5 h-5" aria-hidden="true" />
      </button>
    </div>
  );
}
