import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  Calendar,
  CheckCircle2,
  Lock,
  MessageSquare,
  PhoneCall,
  QrCode,
  Radio,
  Send,
} from 'lucide-react';
import { useConsultWebRTC } from '../hooks/useConsultWebRTC';
import { MediaPermissionModal } from './MediaPermissionModal';
import { TwoWayCallRoom } from './TwoWayCallRoom';
import { formatIDR } from '../utils/pdfReport';
import type { TranslationDict } from '../i18n/translations';
import type {
  Appointment,
  SubscriptionPlanId,
  Transaction,
  UserProfile,
} from '../types';

interface PackagesAndConsultationViewProps {
  t: TranslationDict;
  user: UserProfile | null;
  token: string | null;
  transactions: Transaction[];
  onUserUpdated: (user: UserProfile) => void;
  onGoToAuth: () => void;
}

interface PackageDef {
  id: Exclude<SubscriptionPlanId, 'trial'>;
  name: string;
  price: number;
  audience: string;
  features: string[];
  recommended?: boolean;
}

const PACKAGE_PRICES: Record<Exclude<SubscriptionPlanId, 'trial'>, number> = {
  murah: 100000,
  sedang: 250000,
  lengkap: 500000,
};

const PACKAGE_QRIS_BARCODES: Record<Exclude<SubscriptionPlanId, 'trial'>, string> = {
  murah: '/assets/aistudio/WhatsApp_Image_2026-12-17_at_12.48.24_02ca2ac5.jpeg',
  sedang: '/assets/aistudio/WhatsApp_Image_2026-12-17_at_12.43.51_0007ff17.jpeg',
  lengkap: '/assets/aistudio/WhatsApp_Image_2026-12-17_at_12.42.22_121dcbbc.jpeg',
};

export function PackagesAndConsultationView({
  t,
  user,
  token,
  transactions,
  onUserUpdated,
  onGoToAuth,
}: PackagesAndConsultationViewProps) {
  const packages: PackageDef[] = useMemo(
    () => [
      {
        id: 'murah',
        name: t.packages.tiers.murah.name,
        price: PACKAGE_PRICES.murah,
        audience: t.packages.tiers.murah.audience,
        features: t.packages.tiers.murah.features,
      },
      {
        id: 'sedang',
        name: t.packages.tiers.sedang.name,
        price: PACKAGE_PRICES.sedang,
        audience: t.packages.tiers.sedang.audience,
        features: t.packages.tiers.sedang.features,
      },
      {
        id: 'lengkap',
        name: t.packages.tiers.lengkap.name,
        price: PACKAGE_PRICES.lengkap,
        audience: t.packages.tiers.lengkap.audience,
        features: t.packages.tiers.lengkap.features,
        recommended: true,
      },
    ],
    [t]
  );

  // Payment form state (QRIS Barcode Only)
  const [checkoutPlanId, setCheckoutPlanId] = useState<Exclude<SubscriptionPlanId, 'trial'> | null>(
    null
  );
  const checkoutPlan = useMemo(
    () => packages.find((p) => p.id === checkoutPlanId) ?? null,
    [packages, checkoutPlanId]
  );
  const [barcodeDirected, setBarcodeDirected] = useState(false);
  const [paying, setPaying] = useState(false);
  const [payNotice, setPayNotice] = useState('');

  // Consultation state (strictly client user view; Founders have separate login & portal)
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [appointmentNotice, setAppointmentNotice] = useState<{
    kind: 'info' | 'success' | 'error';
    text: string;
  } | null>(null);

  // Appointment form
  const [appDate, setAppDate] = useState(new Date().toISOString().slice(0, 10));
  const [appTime, setAppTime] = useState('14:00');
  const [appTopic, setAppTopic] = useState('');
  const [appConsultant, setAppConsultant] = useState('M. Jafar Armansyah');
  const [submittingApp, setSubmittingApp] = useState(false);

  const [showMediaConsent, setShowMediaConsent] = useState(false);
  const [callStatus, setCallStatus] = useState('');
  const callRoomRef = useRef<HTMLDivElement | null>(null);

  const SEDANG_CALL_LIMIT = 5;
  const isEligiblePackage = user?.plan === 'lengkap' || user?.plan === 'sedang';
  const sedangCallsUsed = user?.consultCallsUsed ?? 0;
  const sedangRemaining = Math.max(0, SEDANG_CALL_LIMIT - sedangCallsUsed);
  const isQuotaExhausted = user?.plan === 'sedang' && sedangRemaining <= 0;
  const canAccessConsult = isEligiblePackage && !isQuotaExhausted;
  const effectiveRoomId = user ? `room-${user.id}` : '';

  const {
    localVideoRef,
    remoteVideoRef,
    onlinePeers,
    messages,
    setMessages,
    inCall,
    camActive,
    micActive,
    speakerActive,
    remoteConnected,
    remoteHasVideo,
    remoteHasAudio,
    audioBlocked,
    connectionState,
    connectionError,
    uiStatus,
    remotePeer,
    remotePeerInCall,
    startCallWithStream,
    teardownCall,
    reconnectCall,
    sendChatMessage,
    toggleCam,
    toggleMic,
    toggleSpeaker,
    unlockRemoteAudio,
  } = useConsultWebRTC({
    roomId: effectiveRoomId,
    role: 'client',
    displayName: user ? user.ownerName : 'Pengguna UMKM',
    roleLabel: user ? `User · ${user.companyName}` : 'User UMKM',
    enabled: Boolean(user && canAccessConsult && effectiveRoomId),
    onAccessDenied: (reason) => {
      setAppointmentNotice({ kind: 'error', text: reason });
    },
    onAppointmentUpdated: (updated) => {
      setAppointments((prev) => {
        const exists = prev.some((a) => a.id === updated.id);
        return exists
          ? prev.map((a) => (a.id === updated.id ? updated : a))
          : [...prev, updated];
      });
      if (updated.status === 'confirmed') {
        setAppointmentNotice({
          kind: 'success',
          text: `Janji temu "${updated.topic}" (${updated.date} ${updated.time}) telah DISETUJUI (ACC) oleh Founder ${updated.consultantName}! Anda dapat langsung bergabung ke panggilan.`,
        });
      } else if (updated.status === 'rejected') {
        setAppointmentNotice({
          kind: 'error',
          text: `Pengajuan janji temu "${updated.topic}" ditolak oleh Founder. Silakan ajukan jadwal lain.`,
        });
      }
    },
  });

  // Financial health recommendations derived from actual transactions
  const founderRecommendations = useMemo(() => {
    const rev = transactions
      .filter((tx) => tx.category === 'revenue')
      .reduce((s, tx) => s + tx.amount, 0);
    const cogs = transactions
      .filter((tx) => tx.category === 'cogs')
      .reduce((s, tx) => s + tx.amount, 0);
    const exp = transactions
      .filter((tx) => tx.category === 'expense')
      .reduce((s, tx) => s + tx.amount, 0);
    const drawings = transactions
      .filter((tx) => tx.category === 'drawing')
      .reduce((s, tx) => s + tx.amount, 0);

    const recs: string[] = [];
    if (transactions.length === 0) {
      recs.push(
        'Mulai catat minimal transaksi penjualan & belanja bahan baku harian Anda agar tim Founder dapat menganalisis margin usaha secara presisi.'
      );
    } else {
      const margin = rev > 0 ? ((rev - cogs - exp) / rev) * 100 : 0;
      recs.push(
        `Margin laba bersih tercatat sebesar ${margin.toFixed(1)}%. Pertahankan rasio beban operasional di bawah 30% dari total penjualan.`
      );
      if (drawings > rev * 0.25 && rev > 0) {
        recs.push(
          'Penarikan Prive pemilik cukup tinggi (>25% omzet). Sebaiknya tetapkan gaji tetap pemilik agar kas kerja usaha tetap aman.'
        );
      } else {
        recs.push(
          'Pemisahan kas usaha dan penarikan pribadi sudah berada pada jalur sehat. Sisihkan 15% laba bersih sebagai dana cadangan usaha.'
        );
      }
    }
    return recs;
  }, [transactions]);

  // Fetch appointments & messages (Paket Sedang max 5x & Paket Lengkap Unlimited)
  useEffect(() => {
    if (!token || !user || !canAccessConsult) {
      setAppointments([]);
      return;
    }
    const targetRoom = effectiveRoomId;
    if (!targetRoom) return;

    const loadConsultations = () => {
      fetch(
        `/api/consultations?mode=client&roomId=${encodeURIComponent(targetRoom)}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      )
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!data) return;
          if (Array.isArray(data.appointments)) setAppointments(data.appointments);
          if (Array.isArray(data.messages)) setMessages(data.messages);
        })
        .catch(() => {});
    };

    loadConsultations();

    const handleResume = () => {
      if (document.visibilityState === 'visible') {
        loadConsultations();
      }
    };
    window.addEventListener('focus', handleResume);
    document.addEventListener('visibilitychange', handleResume);
    return () => {
      window.removeEventListener('focus', handleResume);
      document.removeEventListener('visibilitychange', handleResume);
    };
  }, [token, user, canAccessConsult, effectiveRoomId, setMessages]);

  // Safety real-time polling while awaiting Founder ACC or browsing consultations
  const hasPendingAcc = appointments.some((a) => a.status === 'requested');
  useEffect(() => {
    if (!token || !user || !canAccessConsult || !effectiveRoomId) return;
    const intervalMs = hasPendingAcc ? 7000 : 18000;
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      fetch(
        `/api/consultations?mode=client&roomId=${encodeURIComponent(effectiveRoomId)}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      )
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data && Array.isArray(data.appointments)) {
            setAppointments(data.appointments);
          }
        })
        .catch(() => {});
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [token, user, canAccessConsult, hasPendingAcc, effectiveRoomId]);

  const handleConfirmPayment = async (e: FormEvent) => {
    e.preventDefault();
    if (!checkoutPlan || !token) return;
    setBarcodeDirected(true);
    setPaying(true);
    setPayNotice('');
    try {
      const res = await fetch('/api/subscription/pay', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          plan: checkoutPlan.id,
          paymentMethod: 'qris_barcode',
        }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        onUserUpdated(data.user);
        setPayNotice(`${t.packages.paySuccess} (${data.receiptId})`);
        setCheckoutPlanId(null);
        setBarcodeDirected(false);
      }
    } finally {
      setPaying(false);
    }
  };

  const handleSendConsultChat = (e: FormEvent) => {
    e.preventDefault();
    if (sendChatMessage(chatInput)) {
      setChatInput('');
    }
  };

  const handleBookAppointment = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !appTopic.trim() || submittingApp) return;
    setSubmittingApp(true);
    setAppointmentNotice(null);
    try {
      const res = await fetch('/api/consultations/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          date: appDate,
          time: appTime,
          topic: appTopic,
          consultantName: appConsultant,
          roomId: effectiveRoomId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAppointmentNotice({
          kind: 'error',
          text: data.error || 'Gagal mengajukan janji temu.',
        });
        return;
      }
      if (data.appointment) {
        setAppointments((prev) =>
          prev.some((a) => a.id === data.appointment.id)
            ? prev
            : [...prev, data.appointment]
        );
        setAppTopic('');
        setAppointmentNotice({
          kind: 'info',
          text: 'Pengajuan janji temu terkirim secara real-time ke Founder! Menunggu persetujuan (ACC)...',
        });
      }
    } catch {
      setAppointmentNotice({
        kind: 'error',
        text: 'Gagal terhubung ke server saat mengajukan janji temu.',
      });
    } finally {
      setSubmittingApp(false);
    }
  };

  const startCall = () => {
    setCallStatus('');
    setShowMediaConsent(true);
  };

  const handleEnterUserRoom = () => {
    setCallStatus('');
    callRoomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (!inCall) {
      setShowMediaConsent(true);
    }
  };

  const handleMediaApproved = (
    stream: MediaStream,
    choices: { camera: boolean; microphone: boolean }
  ) => {
    setShowMediaConsent(false);
    setCallStatus('');
    startCallWithStream(stream, choices);
  };

  const handleMediaDeclined = () => {
    setShowMediaConsent(false);
    setCallStatus(
      'Persetujuan kamera & mikrofon ditolak. Anda tetap dapat berkomunikasi menggunakan chat langsung.'
    );
  };

  const confirmedAppointments = appointments.filter((a) => a.status === 'confirmed');
  const latestConfirmedAppointment =
    confirmedAppointments.length > 0
      ? confirmedAppointments[confirmedAppointments.length - 1]
      : null;
  const latestAppointment =
    appointments.length > 0 ? appointments[appointments.length - 1] : null;
  const activeCallFounderName =
    remotePeerInCall?.name ||
    remotePeer?.name ||
    latestConfirmedAppointment?.consultantName ||
    latestAppointment?.consultantName ||
    t.consultation.consultantMode;

  return (
    <div className="space-y-12 pb-16">
      {/* Section 1: Packages & 3-Month Free Trial */}
      <section className="space-y-6">
        <div className="border-b border-[#0a2472]/15 dark:border-white/10 pb-5">
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#00072d] dark:text-white tracking-tight">
            {t.packages.title}
          </h1>
          <p className="mt-2 text-sm md:text-base text-[#051650]/75 dark:text-[#eef3ff]/75">
            {t.packages.subtitle}
          </p>
        </div>

        {/* 3-Month Trial Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-[#00072d] via-[#0a2472] to-[#123499] p-6 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#5eaf73]">FREE TRIAL · 90 DAYS</p>
            <h2 className="mt-1 font-display text-xl font-bold">{t.packages.trialBannerTitle}</h2>
            <p className="mt-1 text-sm text-white/80">{t.packages.trialBannerDesc}</p>
          </div>
          {user && (
            <div className="rounded-xl bg-white/10 px-4 py-3 text-xs font-mono-num shrink-0">
              {t.packages.activePlanLabel}:{' '}
              <span className="font-bold uppercase text-[#5eaf73]">{user.plan}</span>
            </div>
          )}
        </div>

        {payNotice && (
          <div className="rounded-xl border border-[#5eaf73] bg-[#5eaf73]/15 px-4 py-3 text-sm font-semibold text-[#00072d] dark:text-white flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-[#5eaf73]" />
            <span>{payNotice}</span>
          </div>
        )}

        {/* 3 Package Tiers */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {packages.map((pkg) => {
            const isCurrent = user?.plan === pkg.id;
            return (
              <div
                key={pkg.id}
                className={`flex flex-col justify-between rounded-2xl border p-6 ${
                  pkg.recommended
                    ? 'border-[#0a2472] dark:border-[#5eaf73] bg-[#f4f7ff] dark:bg-[#051650]'
                    : 'border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/70'
                }`}
              >
                <div>
                  {pkg.recommended && (
                    <p className="mb-2 text-xs font-semibold text-[#123499] dark:text-[#5eaf73]">
                      {t.packages.recommendedLabel}
                    </p>
                  )}
                  <h3 className="font-display text-xl font-bold text-[#00072d] dark:text-white">
                    {pkg.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#051650]/70 dark:text-[#eef3ff]/70">
                    {pkg.audience}
                  </p>
                  <p className="mt-4 font-mono-num text-3xl font-bold text-[#0a2472] dark:text-white">
                    {formatIDR(pkg.price)}
                  </p>

                  <ul className="mt-5 space-y-2.5 text-sm text-[#051650]/85 dark:text-[#eef3ff]/85">
                    {pkg.features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#5eaf73] mt-0.5 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!user) {
                      onGoToAuth();
                      return;
                    }
                    setCheckoutPlanId(pkg.id);
                    setBarcodeDirected(false);
                  }}
                  disabled={isCurrent}
                  className={`mt-6 w-full rounded-xl py-3 text-sm font-semibold transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-[#5eaf73]/25 text-[#00072d] dark:text-white cursor-default'
                      : 'bg-[#0a2472] hover:bg-[#123499] dark:bg-[#1f47b2] text-white'
                  }`}
                >
                  {isCurrent ? t.packages.currentPlan : t.packages.choosePlan}
                </button>
              </div>
            );
          })}
        </div>

        {/* Direct Payment Form (QRIS Barcode Only — ANNISA ZAMI, Nominal Auto-Fill on Hover/Point/Click) */}
        {checkoutPlan && (
          <form
            onSubmit={handleConfirmPayment}
            className="rounded-2xl border-2 border-[#0a2472] dark:border-[#5eaf73] bg-[#eaf1ff] dark:bg-[#051650] p-4 sm:p-6 md:p-8 space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#0a2472]/10 dark:border-white/10 pb-4">
              <div className="min-w-0">
                <h3 className="font-display text-xl font-bold text-[#00072d] dark:text-white">
                  {t.packages.paymentTitle} — {checkoutPlan.name}
                </h3>
                <p className="text-sm text-[#051650]/75 dark:text-[#eef3ff]/75">
                  {t.packages.paymentSubtitle}
                </p>
              </div>
              <p className="font-mono-num text-2xl font-bold text-[#0a2472] dark:text-[#5eaf73] shrink-0">
                {formatIDR(checkoutPlan.price)}
              </p>
            </div>

            {/* Quick Tier Switcher inside Checkout */}
            <div className="flex flex-wrap gap-2">
              {packages.map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => {
                    setCheckoutPlanId(tier.id);
                    setBarcodeDirected(true);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold font-mono-num transition-colors cursor-pointer ${
                    checkoutPlan.id === tier.id
                      ? 'bg-[#0a2472] text-white dark:bg-[#5eaf73] dark:text-[#00072d]'
                      : 'border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] text-[#00072d] dark:text-white'
                  }`}
                >
                  {tier.name} · {formatIDR(tier.price)}
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] p-4 sm:p-5 flex flex-col md:flex-row items-center gap-6">
              <button
                type="button"
                onMouseEnter={() => setBarcodeDirected(true)}
                onPointerEnter={() => setBarcodeDirected(true)}
                onFocus={() => setBarcodeDirected(true)}
                onClick={() => setBarcodeDirected(true)}
                className={`group relative w-44 sm:w-56 md:w-64 max-w-full shrink-0 overflow-hidden rounded-xl border-2 bg-white p-2 shadow-sm transition-all cursor-pointer focus:outline-none ${
                  barcodeDirected
                    ? 'border-[#5eaf73] ring-4 ring-[#5eaf73]/25 scale-[1.01]'
                    : 'border-[#0a2472]/25 hover:border-[#5eaf73]'
                }`}
              >
                <img
                  src={PACKAGE_QRIS_BARCODES[checkoutPlan.id]}
                  alt={`Barcode QRIS Resmi CuanRapi — ANNISA ZAMI (${formatIDR(checkoutPlan.price)})`}
                  className="w-full h-auto object-contain rounded-lg"
                />
                {barcodeDirected && (
                  <div className="pointer-events-none absolute inset-x-2 top-1/2 -translate-y-1/2 h-1 rounded-full bg-[#5eaf73] shadow-[0_0_12px_#5eaf73] animate-pulse" />
                )}
              </button>

              <div className="flex-1 space-y-3 text-sm text-center md:text-left w-full">
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                  <div className="inline-flex items-center gap-2 rounded-lg bg-[#0a2472]/10 dark:bg-white/10 px-3 py-1.5 font-semibold text-xs text-[#0a2472] dark:text-[#5eaf73]">
                    <QrCode className="h-4 w-4" />
                    <span>{t.packages.qrisOption}</span>
                  </div>
                  {barcodeDirected && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#5eaf73]/20 px-2.5 py-1 text-[11px] font-bold text-[#14532d] dark:text-[#5eaf73]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{t.packages.barcodeReadyBadge}</span>
                    </span>
                  )}
                </div>

                <p className="font-bold text-base text-[#00072d] dark:text-white">
                  {t.packages.merchantLabel}
                </p>
                <p className="font-mono-num text-xs text-[#051650]/75 dark:text-[#eef3ff]/75">
                  {t.packages.nmidNotice}
                </p>

                {/* Auto-filled Nominal Box */}
                <div
                  className={`rounded-xl border p-3.5 transition-colors ${
                    barcodeDirected
                      ? 'border-[#5eaf73] bg-[#5eaf73]/10'
                      : 'border-[#0a2472]/20 dark:border-white/20 bg-[#f4f7ff] dark:bg-[#051650]'
                  }`}
                >
                  <label className="block text-[11px] font-semibold text-[#051650]/75 dark:text-[#eef3ff]/75 mb-1">
                    {t.packages.autoNominalLabel}
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={barcodeDirected ? formatIDR(checkoutPlan.price) : ''}
                    placeholder={t.packages.hoverToFillHint}
                    className="w-full rounded-lg border border-[#0a2472]/15 dark:border-white/15 bg-white dark:bg-[#00072d] px-3 py-2 font-mono-num text-lg font-bold text-[#0a2472] dark:text-[#5eaf73] placeholder:text-xs placeholder:font-sans placeholder:font-normal placeholder:text-[#051650]/55 dark:placeholder:text-white/45"
                  />
                  <p className="mt-1.5 text-[11px] text-[#051650]/75 dark:text-[#eef3ff]/75">
                    {t.packages.barcodeDirectedHint}
                  </p>
                </div>

                <p className="text-xs leading-relaxed text-[#051650]/80 dark:text-[#eef3ff]/80">
                  {t.packages.barcodeTba}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={paying}
                className="rounded-xl bg-[#5eaf73] hover:bg-[#4e9961] px-6 py-3 text-sm font-semibold text-[#00072d] cursor-pointer disabled:opacity-60"
              >
                {t.packages.confirmPayBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCheckoutPlanId(null);
                  setBarcodeDirected(false);
                }}
                className="rounded-xl border border-[#0a2472]/20 dark:border-white/20 px-5 py-3 text-sm font-medium cursor-pointer"
              >
                {t.packages.cancelBtn}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Section 2: Founder Recommendations & 2-Way Virtual Consultation */}
      <section className="space-y-6 pt-4 border-t border-[#0a2472]/15 dark:border-white/10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-[#00072d] dark:text-white">
              {t.consultation.title}
            </h2>
            <p className="mt-1 text-sm text-[#051650]/75 dark:text-[#eef3ff]/75">
              {t.consultation.subtitle}
            </p>
          </div>
        </div>

        {!user || !canAccessConsult ? (
          <div className="rounded-2xl border border-[#0a2472]/20 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/75 p-5 sm:p-8 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#0a2472]/10 dark:bg-white/10 text-[#0a2472] dark:text-[#5eaf73]">
              <Lock className="h-6 w-6" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#00072d] dark:text-white">
              {isQuotaExhausted
                ? 'Kuota 5x Panggilan Paket Sedang Telah Habis'
                : t.consultation.lockedTitle}
            </h3>
            {user && (
              <p className="inline-block rounded-lg border border-amber-400/50 bg-amber-100/80 dark:bg-amber-950/50 px-3 py-1.5 text-xs font-semibold text-amber-900 dark:text-amber-200">
                {t.packages.activePlanLabel}: <span className="uppercase">{user.plan}</span>
                {user.plan === 'sedang' && (
                  <span className="ml-1.5 font-mono-num">
                    ({sedangCallsUsed}/{SEDANG_CALL_LIMIT}x)
                  </span>
                )}
              </p>
            )}
            <p className="mx-auto max-w-xl text-sm text-[#051650]/75 dark:text-[#eef3ff]/75">
              {isQuotaExhausted
                ? `Anda sudah menggunakan seluruh ${SEDANG_CALL_LIMIT}x kuota panggilan konsultasi dengan Founder pada Paket Sedang. Tingkatkan ke Paket Lengkap untuk konsultasi & video call 2 arah tanpa batas (Unlimited).`
                : t.consultation.lockedDesc}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {!isQuotaExhausted && (
                <button
                  type="button"
                  onClick={() => {
                    if (!user) {
                      onGoToAuth();
                    } else {
                      setCheckoutPlanId('sedang');
                      setBarcodeDirected(false);
                    }
                  }}
                  className="rounded-xl border border-[#0a2472] dark:border-white/25 bg-white dark:bg-[#00072d] hover:bg-[#dbe7ff] px-5 py-3 text-sm font-semibold text-[#0a2472] dark:text-white cursor-pointer"
                >
                  Paket Sedang (5x Call)
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (!user) {
                    onGoToAuth();
                  } else {
                    setCheckoutPlanId('lengkap');
                    setBarcodeDirected(false);
                  }
                }}
                className="rounded-xl bg-[#0a2472] hover:bg-[#123499] dark:bg-[#1f47b2] px-6 py-3 text-sm font-semibold text-white cursor-pointer"
              >
                {t.consultation.upgradeBtn}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Call Quota Status Banner */}
            <div
              className={`rounded-2xl border px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-semibold ${
                user.plan === 'lengkap'
                  ? 'border-[#5eaf73]/50 bg-[#5eaf73]/15 text-[#14532d] dark:text-[#bbf7d0]'
                  : 'border-[#123499]/30 bg-[#eaf1ff] dark:bg-[#051650] text-[#00072d] dark:text-white'
              }`}
            >
              <span>
                {user.plan === 'lengkap'
                  ? 'Paket Lengkap · Konsultasi & Video Call 2 Arah Founder Tanpa Batas (Unlimited)'
                  : `Paket Sedang · Tersisa ${sedangRemaining} dari ${SEDANG_CALL_LIMIT} kuota panggilan konsultasi dengan Founder (terpakai ${sedangCallsUsed}/${SEDANG_CALL_LIMIT}x)`}
              </span>
              {user.plan === 'sedang' && (
                <button
                  type="button"
                  onClick={() => {
                    setCheckoutPlanId('lengkap');
                    setBarcodeDirected(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="self-start sm:self-auto rounded-lg bg-[#0a2472] hover:bg-[#123499] px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer shrink-0"
                >
                  Upgrade ke Unlimited
                </button>
              )}
            </div>

            {/* Founder Recommendations Box */}
            <div className="rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 p-4 sm:p-6">
              <h3 className="font-display text-lg font-bold text-[#00072d] dark:text-white">
                {t.consultation.recommendationsTitle}
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm text-[#051650]/85 dark:text-[#eef3ff]/85 list-disc pl-5">
                {founderRecommendations.map((rec, i) => (
                  <li key={i}>{rec}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#0a2472]/15 dark:border-white/15 bg-[#f4f7ff] dark:bg-[#00072d]/60 px-4 py-3 text-xs text-[#051650] dark:text-[#eef3ff]">
              {t.consultation.ruleNotice}
            </div>

            {/* Fitur User: Masuk / Gabung ke Panggilan Langsung */}
            <div
              className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 px-4 sm:px-5 py-4 ${
                remotePeerInCall || remotePeer
                  ? 'border-[#5eaf73] bg-[#5eaf73]/15 text-[#00072d] dark:text-white'
                  : 'border-[#0a2472]/25 dark:border-white/20 bg-[#eaf1ff] dark:bg-[#051650]/85 text-[#00072d] dark:text-white'
              }`}
            >
              <div className="space-y-1 min-w-0">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#123499] dark:text-[#5eaf73]">
                  <Radio
                    className={`h-4 w-4 shrink-0 ${
                      remotePeerInCall || remotePeer ? 'text-[#2d7a47] dark:text-[#5eaf73] animate-pulse' : ''
                    }`}
                  />
                  <span>
                    {remotePeerInCall
                      ? `${remotePeerInCall.name} ${t.consultation.waitingInCallSuffix}`
                      : remotePeer
                      ? `${remotePeer.name} ${t.consultation.enteredRoomSuffix}`
                      : t.consultation.joinRoomTitle}
                  </span>
                </div>
                <p className="text-xs text-[#051650]/80 dark:text-[#eef3ff]/80">
                  {inCall ? t.consultation.joinRoomDescActive : t.consultation.joinRoomDescIdle}
                </p>
              </div>
              <button
                type="button"
                onClick={handleEnterUserRoom}
                className="inline-flex items-center gap-2 rounded-xl bg-[#5eaf73] hover:bg-[#4e9961] px-5 py-2.5 text-xs font-bold text-[#00072d] shrink-0 cursor-pointer"
              >
                <PhoneCall className="h-4 w-4" />
                <span>
                  {inCall
                    ? t.consultation.viewCallRoomBtn
                    : remotePeerInCall
                    ? t.consultation.joinCallNowBtn
                    : t.consultation.enterRoomBtn}
                </span>
              </button>
            </div>

            {/* Consultant Chat + Web Appointment Calendar */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Real-time WebSocket Chat */}
              <div className="lg:col-span-6 min-w-0 rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 flex flex-col h-[420px] sm:h-[460px]">
                <div className="border-b border-[#0a2472]/10 dark:border-white/10 p-4 flex items-center justify-between">
                  <div className="flex items-center gap-2 font-display font-bold text-sm text-[#00072d] dark:text-white">
                    <MessageSquare className="h-4 w-4 text-[#123499] dark:text-[#5eaf73]" />
                    <span>{t.consultation.chatTitle}</span>
                  </div>
                  <span className="text-xs font-mono-num text-[#5eaf73]">
                    {onlinePeers.length} online
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {messages.map((m) => {
                    const isSelf = m.senderRole === 'client';
                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}
                      >
                        <span className="text-[10px] text-[#051650]/60 dark:text-[#eef3ff]/60 mb-0.5">
                          {m.senderName}
                        </span>
                        <div
                          className={`max-w-[85%] rounded-xl px-3.5 py-2 text-sm ${
                            isSelf
                              ? 'bg-[#0a2472] text-white'
                              : 'bg-[#f1f5ff] dark:bg-[#00072d] text-[#00072d] dark:text-white'
                          }`}
                        >
                          {m.text}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <form
                  onSubmit={handleSendConsultChat}
                  className="border-t border-[#0a2472]/10 dark:border-white/10 p-3 flex gap-2"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder={t.consultation.chatPlaceholder}
                    className="flex-1 rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-[#f8faff] dark:bg-[#00072d] px-3.5 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-[#0a2472] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </div>

              {/* Web Appointment Calendar */}
              <div className="lg:col-span-6 min-w-0 rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 p-4 sm:p-5 space-y-4">
                <div className="flex items-center gap-2 font-display font-bold text-base text-[#00072d] dark:text-white">
                  <Calendar className="h-4 w-4 text-[#123499] dark:text-[#5eaf73]" />
                  <span>{t.consultation.calendarTitle}</span>
                </div>

                <form onSubmit={handleBookAppointment} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">
                      {t.consultation.dateLabel}
                    </label>
                    <input
                      type="date"
                      required
                      value={appDate}
                      onChange={(e) => setAppDate(e.target.value)}
                      className="w-full rounded-lg border border-[#0a2472]/20 dark:border-white/20 bg-[#f8faff] dark:bg-[#00072d] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">
                      {t.consultation.timeLabel}
                    </label>
                    <input
                      type="time"
                      required
                      value={appTime}
                      onChange={(e) => setAppTime(e.target.value)}
                      className="w-full rounded-lg border border-[#0a2472]/20 dark:border-white/20 bg-[#f8faff] dark:bg-[#00072d] px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold mb-1">
                      {t.consultation.consultantLabel}
                    </label>
                    <select
                      value={appConsultant}
                      onChange={(e) => setAppConsultant(e.target.value)}
                      className="w-full rounded-lg border border-[#0a2472]/20 dark:border-white/20 bg-[#f8faff] dark:bg-[#00072d] px-3 py-2 text-xs"
                    >
                      <option value="M. Jafar Armansyah">M. Jafar Armansyah (CEO & Strategy)</option>
                      <option value="Davina Alegra Saragih">Davina Alegra Saragih (COO & Ops)</option>
                      <option value="Nadya Shavira Maulida">Nadya Shavira Maulida (CFO & Accounting)</option>
                      <option value="Annisa Zami">Annisa Zami (CTO & Product)</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold mb-1">
                      {t.consultation.topicLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={appTopic}
                      onChange={(e) => setAppTopic(e.target.value)}
                      placeholder="Contoh: Review Margin & Arus Kas Bulan Ini"
                      className="w-full rounded-lg border border-[#0a2472]/20 dark:border-white/20 bg-[#f8faff] dark:bg-[#00072d] px-3 py-2 text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submittingApp}
                    className="sm:col-span-2 rounded-xl bg-[#0a2472] hover:bg-[#123499] py-2.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
                  >
                    {submittingApp ? t.consultation.submittingAppBtn : t.consultation.bookBtn}
                  </button>
                </form>

                {appointmentNotice && (
                  <div
                    className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                      appointmentNotice.kind === 'success'
                        ? 'border-[#5eaf73] bg-[#5eaf73]/15 text-[#14532d] dark:text-[#bbf7d0]'
                        : appointmentNotice.kind === 'error'
                        ? 'border-red-400/50 bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-200'
                        : 'border-[#0a2472]/25 bg-[#dbe7ff] dark:bg-[#00072d] text-[#0a2472] dark:text-[#eef3ff]'
                    }`}
                  >
                    {appointmentNotice.text}
                  </div>
                )}

                {/* Scheduled Appointments List */}
                <div className="space-y-2 pt-2 border-t border-[#0a2472]/10 dark:border-white/10 max-h-48 overflow-y-auto">
                  {appointments.map((app) => (
                    <div
                      key={app.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#0a2472]/12 dark:border-white/12 bg-[#f8faff] dark:bg-[#00072d]/50 p-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#00072d] dark:text-white break-words">
                          {app.date} · {app.time} — {app.topic}
                        </p>
                        <p className="text-[#051650]/70 dark:text-[#eef3ff]/70">
                          {app.consultantName} · Status:{' '}
                          <span className="font-semibold uppercase text-[#123499] dark:text-[#5eaf73]">
                            {app.status}
                          </span>
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 text-[11px] font-medium text-[#051650]/65 dark:text-[#eef3ff]/65">
                        {app.status === 'confirmed' ? (
                          <button
                            type="button"
                            onClick={handleEnterUserRoom}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#5eaf73] hover:bg-[#4e9961] px-3 py-1.5 text-xs font-bold text-[#00072d] cursor-pointer"
                          >
                            <PhoneCall className="h-3.5 w-3.5" />
                            <span>{t.consultation.enterRoomBtn}</span>
                          </button>
                        ) : app.status === 'requested' ? (
                          <span>{t.consultation.pendingAccBadge}</span>
                        ) : app.status === 'rejected' ? (
                          <span className="text-red-600 dark:text-red-400">
                            {t.consultation.rejectedBadge}
                          </span>
                        ) : (
                          <span>{t.consultation.completedBadge}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Two-Way Video Call Room */}
            <div ref={callRoomRef}>
            <TwoWayCallRoom
              roomId={effectiveRoomId}
              title={t.consultation.videoCallTitle}
              subtitle={
                latestConfirmedAppointment
                  ? `${latestConfirmedAppointment.date} ${latestConfirmedAppointment.time} (${activeCallFounderName})`
                  : remotePeerInCall || remotePeer
                  ? `${activeCallFounderName} · ${remotePeerInCall?.roleLabel || remotePeer?.roleLabel || t.consultation.consultantMode}`
                  : t.consultation.ruleNotice
              }
              selfName={user.ownerName}
              selfRoleLabel={`User · ${user.companyName}`}
              partnerFallbackName={activeCallFounderName}
              partnerRoleLabel={t.consultation.consultantMode}
              localVideoRef={localVideoRef}
              remoteVideoRef={remoteVideoRef}
              inCall={inCall}
              canStartCall={canAccessConsult}
              camActive={camActive}
              micActive={micActive}
              speakerActive={speakerActive}
              remoteConnected={remoteConnected}
              remoteHasVideo={remoteHasVideo}
              remoteHasAudio={remoteHasAudio}
              audioBlocked={audioBlocked}
              connectionState={connectionState}
              connectionError={connectionError}
              uiStatus={uiStatus}
              remotePeer={remotePeer}
              remotePeerInCall={remotePeerInCall}
              messages={messages}
              selfRole="client"
              callNotice={callStatus}
              joinButtonLabel={t.consultation.enterRoomBtn}
              acceptIncomingLabel={t.consultation.joinCallNowBtn}
              onRequestMediaConsent={startCall}
              onEndCall={teardownCall}
              onReconnectCall={reconnectCall}
              onToggleCam={toggleCam}
              onToggleMic={toggleMic}
              onToggleSpeaker={toggleSpeaker}
              onUnlockAudio={unlockRemoteAudio}
              onSendChat={sendChatMessage}
            />
            </div>
          </div>
        )}
      </section>

      <MediaPermissionModal
        t={t}
        isOpen={showMediaConsent}
        onClose={() => setShowMediaConsent(false)}
        onApproved={handleMediaApproved}
        onDeclineTextOnly={handleMediaDeclined}
      />
    </div>
  );
}
