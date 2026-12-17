import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Mic,
  MicOff,
  ShieldCheck,
  Video,
  VideoOff,
  X,
} from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';

type BrowserPermState = 'granted' | 'prompt' | 'denied' | 'unsupported';

interface MediaPermissionModalProps {
  t: TranslationDict;
  isOpen: boolean;
  onClose: () => void;
  onApproved: (
    stream: MediaStream,
    choices: { camera: boolean; microphone: boolean }
  ) => void;
  onDeclineTextOnly: () => void;
}

export function MediaPermissionModal({
  t,
  isOpen,
  onClose,
  onApproved,
  onDeclineTextOnly,
}: MediaPermissionModalProps) {
  const [allowCam, setAllowCam] = useState(true);
  const [allowMic, setAllowMic] = useState(true);
  const [camPermState, setCamPermState] = useState<BrowserPermState>('prompt');
  const [micPermState, setMicPermState] = useState<BrowserPermState>('prompt');
  const [requesting, setRequesting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');

    let cancelled = false;
    const inspectPermissions = async () => {
      if (!navigator.permissions || !navigator.permissions.query) {
        if (!cancelled) {
          setCamPermState('unsupported');
          setMicPermState('unsupported');
        }
        return;
      }

      try {
        const camStatus = await navigator.permissions.query({
          name: 'camera' as PermissionName,
        });
        if (!cancelled) {
          setCamPermState(camStatus.state as BrowserPermState);
        }
      } catch {
        if (!cancelled) setCamPermState('unsupported');
      }

      try {
        const micStatus = await navigator.permissions.query({
          name: 'microphone' as PermissionName,
        });
        if (!cancelled) {
          setMicPermState(micStatus.state as BrowserPermState);
        }
      } catch {
        if (!cancelled) setMicPermState('unsupported');
      }
    };

    inspectPermissions();
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const renderPermBadge = (state: BrowserPermState) => {
    if (state === 'granted') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2d7a47] dark:text-[#5eaf73]">
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>{t.mediaConsent.statusGranted}</span>
        </span>
      );
    }
    if (state === 'denied') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400">
          <AlertCircle className="h-3.5 w-3.5" />
          <span>{t.mediaConsent.statusDenied}</span>
        </span>
      );
    }
    if (state === 'unsupported') {
      return (
        <span className="text-xs font-medium text-[#051650]/70 dark:text-[#eef3ff]/70">
          {t.mediaConsent.statusUnsupported}
        </span>
      );
    }
    return (
      <span className="text-xs font-medium text-[#123499] dark:text-[#93c5fd]">
        {t.mediaConsent.statusPrompt}
      </span>
    );
  };

  const handleApprove = async () => {
    setErrorMsg('');
    if (!allowCam && !allowMic) {
      setErrorMsg(t.mediaConsent.errorNoSelection);
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMsg(t.mediaConsent.errorBlockedHint);
      return;
    }

    setRequesting(true);
    try {
      const videoConstraint: MediaTrackConstraints | boolean = allowCam
        ? {
            facingMode: 'user',
            width: { ideal: 640, max: 1280 },
            height: { ideal: 480, max: 720 },
            frameRate: { ideal: 24, max: 30 },
          }
        : false;
      const audioConstraint: MediaTrackConstraints | boolean = allowMic
        ? {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          }
        : false;

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraint,
          audio: audioConstraint,
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({
          video: allowCam,
          audio: allowMic,
        });
      }
      onApproved(stream, { camera: allowCam, microphone: allowMic });
    } catch {
      // If user tried camera+mic and camera failed (e.g. desktop without webcam), try audio-only if mic allowed
      if (allowCam && allowMic) {
        try {
          const audioFallback = await navigator.mediaDevices.getUserMedia({
            video: false,
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          });
          onApproved(audioFallback, { camera: false, microphone: true });
          return;
        } catch {
          setErrorMsg(t.mediaConsent.errorBlockedHint);
        }
      } else {
        setErrorMsg(t.mediaConsent.errorBlockedHint);
      }
    } finally {
      setRequesting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#00072d]/70 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="media-consent-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-[#0a2472]/20 dark:border-white/15 bg-[#f4f7ff] dark:bg-[#051650] text-[#00072d] dark:text-white shadow-2xl overflow-hidden">
        {/* Top bar */}
        <div className="flex items-start justify-between gap-4 border-b border-[#0a2472]/15 dark:border-white/10 bg-[#eaf1ff] dark:bg-[#00072d]/60 px-6 py-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0a2472] text-white dark:bg-[#5eaf73] dark:text-[#00072d]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 id="media-consent-title" className="font-display text-lg font-bold leading-snug">
                {t.mediaConsent.title}
              </h2>
              <p className="mt-1 text-xs text-[#051650]/75 dark:text-[#eef3ff]/75 leading-relaxed">
                {t.mediaConsent.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-[#051650]/70 hover:bg-[#0a2472]/10 dark:text-white/70 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Permission toggles */}
        <div className="p-6 space-y-4">
          {/* Camera toggle */}
          <label className="flex items-start justify-between gap-4 rounded-xl border border-[#0a2472]/15 dark:border-white/15 bg-white dark:bg-[#00072d]/50 p-4 cursor-pointer">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-lg bg-[#eaf1ff] dark:bg-white/10 p-2 text-[#123499] dark:text-[#5eaf73]">
                {allowCam ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4 text-red-500" />}
              </div>
              <div>
                <p className="text-sm font-semibold">{t.mediaConsent.cameraLabel}</p>
                <p className="mt-0.5 text-xs text-[#051650]/70 dark:text-[#eef3ff]/70">
                  {t.mediaConsent.cameraDesc}
                </p>
                <p className="mt-1.5 text-[11px] text-[#051650]/65 dark:text-[#eef3ff]/65">
                  {t.mediaConsent.browserStatusLabel}: {renderPermBadge(camPermState)}
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={allowCam}
              onChange={(e) => setAllowCam(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#0a2472] dark:accent-[#5eaf73] cursor-pointer"
            />
          </label>

          {/* Microphone toggle */}
          <label className="flex items-start justify-between gap-4 rounded-xl border border-[#0a2472]/15 dark:border-white/15 bg-white dark:bg-[#00072d]/50 p-4 cursor-pointer">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-lg bg-[#eaf1ff] dark:bg-white/10 p-2 text-[#123499] dark:text-[#5eaf73]">
                {allowMic ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4 text-red-500" />}
              </div>
              <div>
                <p className="text-sm font-semibold">{t.mediaConsent.micLabel}</p>
                <p className="mt-0.5 text-xs text-[#051650]/70 dark:text-[#eef3ff]/70">
                  {t.mediaConsent.micDesc}
                </p>
                <p className="mt-1.5 text-[11px] text-[#051650]/65 dark:text-[#eef3ff]/65">
                  {t.mediaConsent.browserStatusLabel}: {renderPermBadge(micPermState)}
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={allowMic}
              onChange={(e) => setAllowMic(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#0a2472] dark:accent-[#5eaf73] cursor-pointer"
            />
          </label>

          <p className="text-xs text-[#051650]/75 dark:text-[#eef3ff]/75 leading-relaxed">
            {t.mediaConsent.audioOnlyFallbackNotice} {t.mediaConsent.privacyNote}
          </p>

          {errorMsg && (
            <div className="space-y-2.5 rounded-xl border border-red-400/50 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs text-red-700 dark:text-red-200">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
              <button
                type="button"
                onClick={() => onApproved(new MediaStream(), { camera: false, microphone: false })}
                className="w-full rounded-lg border border-[#0a2472]/30 dark:border-white/30 bg-white dark:bg-[#051650] px-3 py-2 text-xs font-semibold text-[#00072d] dark:text-white hover:bg-[#eaf1ff] cursor-pointer"
              >
                Masuk Mode Dengar &amp; Lihat Lawan Bicara Saja (Tanpa Kamera/Mikrofon Lokal)
              </button>
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onDeclineTextOnly}
              disabled={requesting}
              className="rounded-xl border border-[#0a2472]/25 dark:border-white/25 px-4 py-2.5 text-xs font-semibold text-[#051650] dark:text-white hover:bg-[#eaf1ff] dark:hover:bg-white/10 cursor-pointer"
            >
              {t.mediaConsent.declineBtn}
            </button>
            <button
              type="button"
              onClick={handleApprove}
              disabled={requesting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0a2472] hover:bg-[#123499] dark:bg-[#5eaf73] dark:hover:bg-[#4e9961] px-5 py-2.5 text-xs font-semibold text-white dark:text-[#00072d] cursor-pointer disabled:opacity-60"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>
                {requesting ? t.mediaConsent.requestingBtn : t.mediaConsent.approveAndStartBtn}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
