import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  Activity,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Download,
  FileSpreadsheet,
  LogOut,
  MessageSquare,
  PhoneCall,
  Radio,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Users,
  Video,
  XCircle,
} from 'lucide-react';
import { useConsultWebRTC } from '../hooks/useConsultWebRTC';
import { formatIDR } from '../utils/pdfReport';
import { MediaPermissionModal } from './MediaPermissionModal';
import { TwoWayCallRoom } from './TwoWayCallRoom';
import type { TranslationDict } from '../i18n/translations';
import type {
  Appointment,
  AuthActivityType,
  FounderOverviewResponse,
  FounderSession,
  SubscriptionPlanId,
} from '../types';

const PLAN_LABELS: Record<SubscriptionPlanId, string> = {
  trial: 'Trial (90 Hari)',
  murah: 'Paket Murah',
  sedang: 'Paket Sedang',
  lengkap: 'Paket Lengkap',
};

interface FounderConsoleViewProps {
  t: TranslationDict;
  founderSession: FounderSession;
  onFounderLogout: () => void;
}

export function FounderConsoleView({
  t,
  founderSession,
  onFounderLogout,
}: FounderConsoleViewProps) {
  const activeFounder = founderSession.founderName;
  const selfRoleLabel = `Konsultan · ${founderSession.roleTitle}`;
  const [overview, setOverview] = useState<FounderOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [monitorConnected, setMonitorConnected] = useState(false);

  // Filters for business directory & ACC appointment queue
  const [searchQuery, setSearchQuery] = useState('');
  const [planFilter, setPlanFilter] = useState<'all' | SubscriptionPlanId>('all');
  const [appointmentFilter, setAppointmentFilter] = useState<
    'all' | 'requested' | 'confirmed' | 'completed' | 'rejected'
  >('all');
  const [activityFilter, setActivityFilter] = useState<'all' | AuthActivityType>('all');
  const [excelDownloading, setExcelDownloading] = useState(false);
  const [excelFeedback, setExcelFeedback] = useState<string>('');

  // Selected consultation room for monitoring, chat & 2-way WebRTC call
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');
  const [chatInput, setChatInput] = useState('');
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const accSectionRef = useRef<HTMLDivElement | null>(null);
  const roomPanelRef = useRef<HTMLDivElement | null>(null);
  const authActivitySectionRef = useRef<HTMLElement | null>(null);

  // Media consent & WebRTC call state
  const [showMediaModal, setShowMediaModal] = useState(false);
  const [callNotice, setCallNotice] = useState('');
  const [liveAlert, setLiveAlert] = useState<string>('');

  const monitorWsRef = useRef<WebSocket | null>(null);

  const {
    localVideoRef,
    remoteVideoRef,
    onlinePeers: roomPeers,
    messages: roomMessages,
    setMessages: setRoomMessages,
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
    roomId: selectedRoomId,
    role: 'consultant',
    displayName: activeFounder,
    roleLabel: selfRoleLabel,
    enabled: Boolean(selectedRoomId),
  });

  const fetchOverview = useCallback(async () => {
    try {
      const res = await fetch('/api/founder/overview', {
        headers: { Authorization: `Bearer ${founderSession.token}` },
      });
      if (res.status === 401) {
        onFounderLogout();
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as FounderOverviewResponse;
      setOverview(data);
      setSelectedRoomId((current) => {
        if (current) return current;
        if (data.appointments.length > 0) return data.appointments[0].roomId;
        if (data.businesses.length > 0) return data.businesses[0].roomId;
        return '';
      });
    } finally {
      setLoading(false);
    }
  }, [founderSession.token, onFounderLogout]);

  const [actionFeedback, setActionFeedback] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);

  // Load initial overview + subscribe to global monitor WebSocket with auto-reconnect & safety poll
  useEffect(() => {
    let disposed = false;
    let reconnectTimer: number | null = null;
    let pingTimer: number | null = null;

    fetchOverview();

    const connectMonitor = () => {
      if (disposed) return;
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${proto}//${window.location.host}/ws`);
      monitorWsRef.current = ws;

      ws.onopen = () => {
        if (disposed) {
          ws.close();
          return;
        }
        setMonitorConnected(true);
        ws.send(JSON.stringify({ type: 'monitor:subscribe' }));
        fetchOverview();
        pingTimer = window.setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'ping' }));
          }
        }, 20000);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'pong') return;
          if (data.type === 'monitor:refresh') {
            fetchOverview();
          } else if (data.type === 'appointment:created' && data.appointment) {
            const app = data.appointment as Appointment;
            setLiveAlert(
              `Pengajuan janji temu baru masuk dari ${app.companyName} (${app.ownerName}) · ${app.date} ${app.time}`
            );
            fetchOverview();
          } else if (data.type === 'appointment:updated') {
            fetchOverview();
          }
        } catch {
          // Ignore malformed WS message
        }
      };

      ws.onclose = () => {
        setMonitorConnected(false);
        if (pingTimer !== null) {
          window.clearInterval(pingTimer);
          pingTimer = null;
        }
        if (monitorWsRef.current === ws) {
          monitorWsRef.current = null;
        }
        if (!disposed) {
          reconnectTimer = window.setTimeout(connectMonitor, 1800);
        }
      };
    };

    connectMonitor();

    const pollTimer = window.setInterval(() => {
      if (!disposed && document.visibilityState === 'visible') {
        fetchOverview();
      }
    }, 8000);

    const handleResume = () => {
      if (!disposed && document.visibilityState === 'visible') {
        fetchOverview();
        if (!monitorWsRef.current || monitorWsRef.current.readyState === WebSocket.CLOSED) {
          connectMonitor();
        }
      }
    };

    window.addEventListener('focus', handleResume);
    document.addEventListener('visibilitychange', handleResume);

    return () => {
      disposed = true;
      window.removeEventListener('focus', handleResume);
      document.removeEventListener('visibilitychange', handleResume);
      window.clearInterval(pollTimer);
      if (reconnectTimer !== null) {
        window.clearTimeout(reconnectTimer);
      }
      if (pingTimer !== null) {
        window.clearInterval(pingTimer);
      }
      if (monitorWsRef.current) {
        monitorWsRef.current.onclose = null;
        monitorWsRef.current.close();
        monitorWsRef.current = null;
      }
    };
  }, [fetchOverview]);

  // Fetch initial chat history when selecting a room
  useEffect(() => {
    if (!selectedRoomId) {
      setRoomMessages([]);
      return;
    }

    let cancelled = false;
    fetch(`/api/founder/rooms/${encodeURIComponent(selectedRoomId)}`, {
      headers: { Authorization: `Bearer ${founderSession.token}` },
    })
      .then((r) => {
        if (r.status === 401) {
          onFounderLogout();
          return null;
        }
        return r.ok ? r.json() : null;
      })
      .then((data) => {
        if (!cancelled && data) {
          setRoomMessages(Array.isArray(data.messages) ? data.messages : []);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [selectedRoomId, founderSession.token, onFounderLogout, setRoomMessages]);

  const handleEnterRoom = useCallback(
    (targetRoomId: string, promptConnect = true) => {
      const switchingRoom = targetRoomId !== selectedRoomId;
      setSelectedRoomId(targetRoomId);
      setCallNotice('');
      window.setTimeout(() => {
        roomPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      if (promptConnect && (!inCall || switchingRoom)) {
        setShowMediaModal(true);
      }
    },
    [selectedRoomId, inCall]
  );

  const handleUpdateAppointment = async (
    id: string,
    status: Appointment['status'],
    openRoomAfter?: string
  ) => {
    setActionBusyId(id);
    setActionFeedback(null);
    try {
      const res = await fetch(`/api/founder/appointments/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${founderSession.token}`,
        },
        body: JSON.stringify({ status, consultantName: activeFounder }),
      });
      if (res.status === 401) {
        onFounderLogout();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setActionFeedback({
          kind: 'error',
          text: data.error || 'Gagal memperbarui status janji temu.',
        });
        return;
      }

      if (data.appointment) {
        const updated = data.appointment as Appointment;
        setOverview((prev) =>
          prev
            ? {
                ...prev,
                appointments: prev.appointments.map((a) =>
                  a.id === updated.id ? updated : a
                ),
              }
            : prev
        );
        const label =
          updated.status === 'confirmed'
            ? `Janji temu "${updated.companyName}" berhasil DI-ACC! Notifikasi real-time dikirim ke perangkat user.`
            : updated.status === 'rejected'
            ? `Pengajuan "${updated.companyName}" ditolak.`
            : updated.status === 'completed'
            ? `Konsultasi "${updated.companyName}" ditandai selesai.`
            : `Status janji temu "${updated.companyName}" dikembalikan ke menunggu ACC.`;
        setActionFeedback({ kind: 'success', text: label });
      }

      await fetchOverview();
      if (openRoomAfter) {
        handleEnterRoom(openRoomAfter, false);
      }
    } catch {
      setActionFeedback({
        kind: 'error',
        text: 'Koneksi terganggu saat mengirim ACC ke server.',
      });
    } finally {
      setActionBusyId(null);
    }
  };

  const handleSendRoomChat = (e: FormEvent) => {
    e.preventDefault();
    if (sendChatMessage(chatInput)) {
      setChatInput('');
    }
  };

  const startCallWithApprovedStream = (
    stream: MediaStream,
    choices: { camera: boolean; microphone: boolean }
  ) => {
    setShowMediaModal(false);
    setCallNotice('');
    startCallWithStream(stream, choices);
  };

  const handleDeclineMedia = () => {
    setShowMediaModal(false);
    setCallNotice(
      'Panggilan video dibatalkan karena akses kamera/mikrofon ditolak. Anda tetap dapat berkomunikasi melalui chat teks.'
    );
  };

  const filteredBusinesses = useMemo(() => {
    if (!overview) return [];
    const q = searchQuery.trim().toLowerCase();
    return overview.businesses.filter((b) => {
      if (planFilter !== 'all' && b.plan !== planFilter) return false;
      if (!q) return true;
      return (
        b.companyName.toLowerCase().includes(q) ||
        b.ownerName.toLowerCase().includes(q) ||
        b.businessType.toLowerCase().includes(q)
      );
    });
  }, [overview, searchQuery, planFilter]);

  const activeRoomMeta = useMemo(() => {
    if (!overview || !selectedRoomId) return null;
    return overview.liveRooms.find((r) => r.roomId === selectedRoomId) || null;
  }, [overview, selectedRoomId]);

  const filteredAppointments = useMemo(() => {
    if (!overview) return [];
    if (appointmentFilter === 'all') return overview.appointments;
    return overview.appointments.filter((a) => a.status === appointmentFilter);
  }, [overview, appointmentFilter]);

  const filteredActivities = useMemo(() => {
    const list = overview?.authActivities ?? [];
    if (activityFilter === 'all') return list;
    return list.filter((act) => act.activityType === activityFilter);
  }, [overview, activityFilter]);

  const handleDownloadAccountsExcel = async () => {
    setExcelDownloading(true);
    setExcelFeedback('');
    try {
      const res = await fetch('/api/founder/export-accounts-excel', {
        headers: { Authorization: `Bearer ${founderSession.token}` },
      });
      if (res.status === 401) {
        onFounderLogout();
        return;
      }
      if (!res.ok) {
        setExcelFeedback('Gagal mengunduh file Excel biodata akun.');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `CuanRapi-Biodata-Akun-Aktivitas-${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      setExcelFeedback('Spreadsheet Excel (.xlsx) biodata akun & aktivitas berhasil diunduh.');
    } catch {
      setExcelFeedback('Koneksi terganggu saat mengunduh Excel.');
    } finally {
      setExcelDownloading(false);
    }
  };

  const stats = overview?.stats;

  return (
    <div className="space-y-8">
      {/* Control Header */}
      <div className="rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#123499] dark:text-[#5eaf73]">
            <span className="inline-flex items-center gap-1.5">
              <Radio className="h-3.5 w-3.5" />
              <span>{monitorConnected ? t.founderPortal.liveSyncLabel : 'Syncing...'}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">
              {stats?.connectedDevicesCount ?? 0} device user · {stats?.connectedFoundersCount ?? 1} device founder terhubung
            </span>
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#00072d] dark:text-white">
            {t.founderPortal.consoleTitle}
          </h2>
          <p className="mt-1 text-sm text-[#051650]/75 dark:text-[#eef3ff]/75 max-w-2xl">
            {t.founderPortal.consoleSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="rounded-xl border border-[#0a2472]/15 dark:border-white/20 bg-white dark:bg-[#00072d] px-3.5 py-2">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-[#123499] dark:text-[#5eaf73]">
              Akun Founder Terverifikasi
            </p>
            <p className="text-xs font-bold text-[#00072d] dark:text-white">
              {founderSession.founderName} ·{' '}
              <span className="font-medium text-[#051650]/75 dark:text-[#eef3ff]/75">
                {founderSession.roleTitle}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              authActivitySectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#5eaf73] hover:bg-[#4e9961] px-3.5 py-2.5 text-xs font-bold text-[#00072d] cursor-pointer"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Aktivitas Login &amp; Excel</span>
          </button>

          <button
            type="button"
            onClick={fetchOverview}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0a2472] hover:bg-[#123499] dark:bg-[#1f47b2] px-4 py-2.5 text-xs font-semibold text-white cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{t.founderPortal.refreshBtn}</span>
          </button>

          <button
            type="button"
            onClick={onFounderLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] hover:bg-red-50 dark:hover:bg-red-950/40 px-3.5 py-2.5 text-xs font-semibold text-[#00072d] dark:text-white cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Keluar Founder</span>
          </button>
        </div>
      </div>

      {liveAlert && (
        <div className="rounded-xl border-2 border-[#5eaf73] bg-[#5eaf73]/15 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold text-[#00072d] dark:text-white">
          <div className="flex items-center gap-2">
            <Radio className="h-4 w-4 text-[#2d7a47] dark:text-[#5eaf73] animate-pulse" />
            <span>{liveAlert}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setAppointmentFilter('requested');
                accSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="rounded-lg bg-[#0a2472] px-3 py-1.5 text-white cursor-pointer"
            >
              Lihat Antrean ACC
            </button>
            <button
              type="button"
              onClick={() => setLiveAlert('')}
              className="rounded-lg border border-[#0a2472]/25 px-2.5 py-1.5 cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="rounded-xl border border-[#0a2472]/15 dark:border-white/15 bg-white dark:bg-[#051650]/75 p-4">
          <div className="flex items-center justify-between text-xs text-[#051650]/70 dark:text-[#eef3ff]/70">
            <span>{t.founderPortal.kpiTotalUsers}</span>
            <Users className="h-4 w-4 text-[#123499] dark:text-[#5eaf73]" />
          </div>
          <p className="mt-2 font-mono-num text-2xl font-bold text-[#00072d] dark:text-white">
            {stats?.totalUsers ?? 0}
          </p>
        </div>

        <div className="rounded-xl border border-[#0a2472]/15 dark:border-white/15 bg-white dark:bg-[#051650]/75 p-4">
          <div className="flex items-center justify-between text-xs text-[#051650]/70 dark:text-[#eef3ff]/70">
            <span>{t.founderPortal.kpiPayingCustomers}</span>
            <Building2 className="h-4 w-4 text-[#5eaf73]" />
          </div>
          <p className="mt-2 font-mono-num text-2xl font-bold text-[#00072d] dark:text-white">
            {stats?.payingCustomersCount ?? 0}
          </p>
        </div>

        <div className="rounded-xl border border-[#0a2472]/15 dark:border-white/15 bg-white dark:bg-[#051650]/75 p-4">
          <div className="flex items-center justify-between text-xs text-[#051650]/70 dark:text-[#eef3ff]/70">
            <span>{t.founderPortal.kpiTrialUsers}</span>
            <Clock className="h-4 w-4 text-[#123499] dark:text-[#93c5fd]" />
          </div>
          <p className="mt-2 font-mono-num text-2xl font-bold text-[#00072d] dark:text-white">
            {stats?.trialUsersCount ?? 0}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setAppointmentFilter('requested');
            accSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          className="text-left rounded-xl border border-amber-400/50 bg-amber-50/70 dark:bg-[#051650]/90 hover:border-amber-500 p-4 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-amber-800 dark:text-amber-300">
            <span>{t.founderPortal.kpiPendingAcc}</span>
            <CalendarCheck className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 font-mono-num text-2xl font-bold text-[#00072d] dark:text-white">
            {stats?.pendingAppointments ?? 0}{' '}
            <span className="text-xs font-normal text-[#051650]/60 dark:text-[#eef3ff]/60">
              / {stats?.totalAppointments ?? 0}
            </span>
          </p>
        </button>

        <div className="rounded-xl border border-[#0a2472]/15 dark:border-white/15 bg-white dark:bg-[#051650]/75 p-4">
          <div className="flex items-center justify-between text-xs text-[#051650]/70 dark:text-[#eef3ff]/70">
            <span>{t.founderPortal.kpiTotalTx}</span>
            <Activity className="h-4 w-4 text-[#123499] dark:text-[#5eaf73]" />
          </div>
          <p className="mt-2 font-mono-num text-2xl font-bold text-[#00072d] dark:text-white">
            {stats?.totalTransactions ?? 0}
          </p>
          <p className="mt-0.5 font-mono-num text-[11px] text-[#051650]/65 dark:text-[#eef3ff]/65 truncate">
            {formatIDR(stats?.totalCashFlowVolume ?? 0)}
          </p>
        </div>

        <div className="rounded-xl border border-[#0a2472]/15 dark:border-white/15 bg-white dark:bg-[#051650]/75 p-4">
          <div className="flex items-center justify-between text-xs text-[#051650]/70 dark:text-[#eef3ff]/70">
            <span>{t.founderPortal.kpiOnlineRooms}</span>
            <Video className="h-4 w-4 text-[#5eaf73]" />
          </div>
          <p className="mt-2 font-mono-num text-2xl font-bold text-[#00072d] dark:text-white">
            {stats?.onlineUsersCount ?? 0}{' '}
            <span className="text-xs font-normal text-[#5eaf73]">
              · {stats?.activeCallRoomsCount ?? 0} call
            </span>
          </p>
        </div>
      </div>

      {/* Split Workspace: Tools ACC Janji Temu + Live Room Monitoring & 2-Way Video Call */}
      <div
        ref={accSectionRef}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* Left: Tools ACC Janji Temu Konsultasi */}
        <div className="lg:col-span-5 min-w-0 rounded-2xl border-2 border-[#0a2472]/25 dark:border-[#5eaf73]/40 bg-[#eaf1ff] dark:bg-[#051650]/85 p-4 sm:p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#123499] dark:text-[#5eaf73]">
                <CalendarCheck className="h-3.5 w-3.5" />
                <span>Tools ACC Janji Temu</span>
              </span>
              <h3 className="mt-0.5 font-display text-lg font-bold text-[#00072d] dark:text-white">
                {t.founderPortal.appointmentsTitle}
              </h3>
              <p className="mt-0.5 text-xs text-[#051650]/75 dark:text-[#eef3ff]/75">
                {t.founderPortal.appointmentsSubtitle}
              </p>
            </div>
          </div>

          {/* Filter Status Tabs for ACC Queue */}
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', `Semua (${overview?.appointments.length ?? 0})`],
                ['requested', `Menunggu ACC (${stats?.pendingAppointments ?? 0})`],
                ['confirmed', `Sudah ACC (${stats?.confirmedAppointments ?? 0})`],
                ['completed', `Selesai (${stats?.completedAppointments ?? 0})`],
                ['rejected', 'Ditolak'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setAppointmentFilter(key)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                  appointmentFilter === key
                    ? 'bg-[#0a2472] text-white dark:bg-[#5eaf73] dark:text-[#00072d]'
                    : 'bg-white/80 dark:bg-[#00072d]/60 text-[#051650] dark:text-white/80 hover:bg-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {actionFeedback && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                actionFeedback.kind === 'success'
                  ? 'border-[#5eaf73] bg-[#5eaf73]/15 text-[#14532d] dark:text-[#bbf7d0]'
                  : 'border-red-400/50 bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-200'
              }`}
            >
              {actionFeedback.text}
            </div>
          )}

          {filteredAppointments.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#0a2472]/25 dark:border-white/20 p-6 text-center text-xs text-[#051650]/70 dark:text-[#eef3ff]/70">
              {overview?.appointments.length
                ? 'Tidak ada janji temu pada filter status ini.'
                : t.founderPortal.emptyAppointments}
            </div>
          ) : (
            <div className="space-y-3 max-h-[560px] overflow-y-auto pr-1">
              {filteredAppointments.map((app) => {
                const isBusy = actionBusyId === app.id;
                const statusLabel =
                  app.status === 'confirmed'
                    ? t.founderPortal.statusConfirmed
                    : app.status === 'completed'
                    ? t.founderPortal.statusCompleted
                    : app.status === 'rejected'
                    ? 'Ditolak'
                    : t.founderPortal.statusRequested;

                return (
                  <div
                    key={app.id}
                    className={`rounded-xl border p-4 space-y-2.5 bg-white dark:bg-[#00072d]/60 ${
                      selectedRoomId === app.roomId
                        ? 'border-[#0a2472] dark:border-[#5eaf73]'
                        : 'border-[#0a2472]/15 dark:border-white/15'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#00072d] dark:text-white">
                          {app.companyName}
                        </p>
                        <p className="text-xs text-[#051650]/75 dark:text-[#eef3ff]/75">
                          User: <strong>{app.ownerName}</strong> · Konsultan: {app.consultantName}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                          app.status === 'confirmed'
                            ? 'text-[#2d7a47] dark:text-[#5eaf73]'
                            : app.status === 'completed'
                            ? 'text-[#051650]/65 dark:text-[#eef3ff]/65'
                            : app.status === 'rejected'
                            ? 'text-red-600 dark:text-red-400'
                            : 'text-amber-600 dark:text-amber-300'
                        }`}
                      >
                        {app.status === 'rejected' ? (
                          <XCircle className="h-3.5 w-3.5" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        <span>{statusLabel}</span>
                      </span>
                    </div>

                    <p className="text-xs font-medium text-[#00072d] dark:text-white">
                      {app.topic}
                    </p>
                    <p className="font-mono-num text-[11px] text-[#051650]/70 dark:text-[#eef3ff]/70">
                      {app.date} · {app.time}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {app.status === 'requested' && (
                        <>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleUpdateAppointment(app.id, 'confirmed', app.roomId)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#5eaf73] hover:bg-[#4e9961] px-3 py-1.5 text-xs font-bold text-[#00072d] cursor-pointer disabled:opacity-50"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>{t.founderPortal.accBtn}</span>
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleUpdateAppointment(app.id, 'rejected')}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-300 dark:border-red-500/40 px-3 py-1.5 text-xs font-semibold text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer disabled:opacity-50"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Tolak</span>
                          </button>
                        </>
                      )}
                      {app.status === 'confirmed' && (
                        <>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleUpdateAppointment(app.id, 'completed')}
                            className="rounded-lg border border-[#0a2472]/20 dark:border-white/20 px-3 py-1.5 text-xs font-semibold text-[#051650] dark:text-white hover:bg-[#eaf1ff] dark:hover:bg-white/10 cursor-pointer disabled:opacity-50"
                          >
                            {t.founderPortal.completeBtn}
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleUpdateAppointment(app.id, 'requested')}
                            className="rounded-lg border border-amber-300 dark:border-amber-500/40 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:text-amber-200 hover:bg-amber-50 dark:hover:bg-amber-950/30 cursor-pointer disabled:opacity-50"
                          >
                            Batalkan ACC
                          </button>
                        </>
                      )}
                      {(app.status === 'rejected' || app.status === 'completed') && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleUpdateAppointment(app.id, 'confirmed', app.roomId)}
                          className="rounded-lg border border-[#5eaf73] px-3 py-1.5 text-xs font-semibold text-[#2d7a47] dark:text-[#5eaf73] hover:bg-[#5eaf73]/15 cursor-pointer disabled:opacity-50"
                        >
                          ACC Ulang
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleEnterRoom(app.roomId)}
                        className="rounded-lg bg-[#0a2472] hover:bg-[#123499] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        {t.founderPortal.openRoomBtn}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Live Room Monitoring, Chat & 2-Way Call */}
        <div
          ref={roomPanelRef}
          className="lg:col-span-7 min-w-0 rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#00072d] text-white p-4 sm:p-5 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div className="min-w-0">
              <h3 className="font-display text-lg font-bold">{t.founderPortal.monitorTitle}</h3>
              <p className="text-xs text-white/75 mt-0.5">{t.founderPortal.monitorSubtitle}</p>
            </div>

            {overview && overview.liveRooms.length > 0 && (
              <select
                value={selectedRoomId}
                onChange={(e) => setSelectedRoomId(e.target.value)}
                className="w-full sm:w-auto sm:max-w-xs rounded-xl border border-white/20 bg-[#051650] px-3 py-2 text-xs font-semibold text-white"
              >
                {overview.liveRooms.map((r) => (
                  <option key={r.roomId} value={r.roomId}>
                    {r.companyName} ·{' '}
                    {r.plan === 'lengkap'
                      ? 'Paket Lengkap (Unlimited)'
                      : r.plan === 'sedang'
                      ? `Paket Sedang (${r.consultCallsUsed ?? 0}/5x)`
                      : PLAN_LABELS[r.plan || 'trial']}{' '}
                    ({r.peers.length} online)
                  </option>
                ))}
              </select>
            )}
          </div>

          {activeRoomMeta?.plan && activeRoomMeta.plan !== 'lengkap' && activeRoomMeta.plan !== 'sedang' && (
            <div className="rounded-xl border border-amber-400/50 bg-amber-500/15 px-4 py-2.5 text-xs text-amber-200">
              Usaha ini berstatus <strong>{PLAN_LABELS[activeRoomMeta.plan]}</strong>. Jaringan panggilan &amp; pengajuan ke Founder hanya aktif bagi pengguna <strong>Paket Sedang (maks 5x)</strong> atau <strong>Paket Lengkap (Unlimited)</strong>.
            </div>
          )}

          {activeRoomMeta?.plan === 'sedang' && (
            <div
              className={`rounded-xl border px-4 py-2.5 text-xs ${
                (activeRoomMeta.consultCallsUsed ?? 0) >= 5
                  ? 'border-rose-400/50 bg-rose-500/15 text-rose-200'
                  : 'border-[#5eaf73]/50 bg-[#5eaf73]/15 text-[#bbf7d0]'
              }`}
            >
              Status <strong>Paket Sedang</strong> · Kuota panggilan terpakai:{' '}
              <strong className="font-mono-num">{activeRoomMeta.consultCallsUsed ?? 0}/5x</strong>
              {(activeRoomMeta.consultCallsUsed ?? 0) >= 5
                ? ' (Kuota habis — perlu upgrade ke Paket Lengkap untuk lanjut)'
                : ` (Sisa ${Math.max(0, 5 - (activeRoomMeta.consultCallsUsed ?? 0))}x panggilan)`}
            </div>
          )}

          {!selectedRoomId ? (
            <div className="rounded-xl border border-dashed border-white/20 p-8 text-center text-xs text-white/70">
              {overview && overview.liveRooms.length === 0
                ? t.founderPortal.noRoomsYet
                : t.founderPortal.selectRoomPrompt}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Two-Way Video Call Room */}
              <TwoWayCallRoom
                roomId={selectedRoomId}
                title={`${t.founderPortal.activeRoomLabel}: ${activeRoomMeta?.companyName || selectedRoomId}`}
                subtitle={`Konsultan aktif: ${activeFounder} · ${roomPeers.length} partisipan online · ${
                  roomPeers.map((p) => `${p.name}${p.inCall ? ' (in call)' : ''}`).join(', ') ||
                  t.founderPortal.offlineTag
                }`}
                selfName={activeFounder}
                selfRoleLabel={selfRoleLabel}
                partnerFallbackName={activeRoomMeta?.ownerName || 'Pengguna UMKM'}
                partnerRoleLabel={
                  activeRoomMeta?.companyName
                    ? `User · ${activeRoomMeta.companyName}`
                    : 'User UMKM'
                }
                localVideoRef={localVideoRef}
                remoteVideoRef={remoteVideoRef}
                inCall={inCall}
                canStartCall={Boolean(selectedRoomId)}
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
                messages={roomMessages}
                selfRole="consultant"
                callNotice={callNotice}
                joinButtonLabel={t.founderPortal.startFounderCallBtn}
                acceptIncomingLabel="Terima & Lihat Gambar User"
                onRequestMediaConsent={() => setShowMediaModal(true)}
                onEndCall={teardownCall}
                onReconnectCall={reconnectCall}
                onToggleCam={toggleCam}
                onToggleMic={toggleMic}
                onToggleSpeaker={toggleSpeaker}
                onUnlockAudio={unlockRemoteAudio}
                onSendChat={sendChatMessage}
              />

              {/* Room Live Chat Monitor */}
              <div className="rounded-xl border border-white/10 bg-[#051650]/70 flex flex-col h-56">
                <div className="border-b border-white/10 px-4 py-2.5 flex items-center gap-2 text-xs font-semibold">
                  <MessageSquare className="h-3.5 w-3.5 text-[#5eaf73]" />
                  <span>Live Chat Ruang: {activeRoomMeta?.companyName || selectedRoomId}</span>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                  {roomMessages.map((msg) => {
                    const isFounderSide = msg.senderRole === 'consultant';
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isFounderSide ? 'items-end' : 'items-start'}`}
                      >
                        <span className="text-[10px] text-white/60 mb-0.5">{msg.senderName}</span>
                        <div
                          className={`max-w-[85%] rounded-xl px-3 py-1.5 text-xs ${
                            isFounderSide
                              ? 'bg-[#5eaf73] text-[#00072d] font-medium'
                              : 'bg-white/10 text-white'
                          }`}
                        >
                          {msg.text}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <form
                  onSubmit={handleSendRoomChat}
                  className="border-t border-white/10 p-2.5 flex gap-2"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder={t.founderPortal.chatWithClientPlaceholder}
                    className="flex-1 rounded-lg border border-white/15 bg-[#00072d] px-3 py-1.5 text-xs text-white placeholder:text-white/45"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-[#5eaf73] hover:bg-[#4e9961] px-3.5 py-1.5 text-xs font-semibold text-[#00072d] cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Distribution Analytics (Plan + Business Sector) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/75 p-5 space-y-4">
          <h3 className="font-display text-base font-bold text-[#00072d] dark:text-white">
            {t.founderPortal.planDistTitle}
          </h3>
          <div className="space-y-3">
            {(overview?.planBreakdown ?? []).map((item) => (
              <div key={item.plan} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-medium text-[#00072d] dark:text-white">
                  <span>{PLAN_LABELS[item.plan]}</span>
                  <span className="font-mono-num">
                    {item.count} ({item.percentage}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#0a2472]/10 dark:bg-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      item.plan === 'lengkap'
                        ? 'bg-[#5eaf73]'
                        : item.plan === 'sedang'
                        ? 'bg-[#123499]'
                        : 'bg-[#3b66d9]'
                    }`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/75 p-5 space-y-4">
          <h3 className="font-display text-base font-bold text-[#00072d] dark:text-white">
            {t.founderPortal.businessDistTitle}
          </h3>
          {overview && overview.businessTypeBreakdown.length > 0 ? (
            <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
              {overview.businessTypeBreakdown.map((item) => (
                <div key={item.businessType} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-medium text-[#00072d] dark:text-white">
                    <span className="truncate pr-2">{item.businessType}</span>
                    <span className="font-mono-num shrink-0">
                      {item.count} ({item.percentage}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#0a2472]/10 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#0a2472] dark:bg-[#5eaf73]"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#051650]/70 dark:text-[#eef3ff]/70">
              {t.founderPortal.emptyBusinesses}
            </p>
          )}
        </div>
      </div>

      {/* Registered Business Directory (Nama-nama usaha yang menggunakan jasa Cuanrapi) */}
      <section className="rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-white dark:bg-[#051650]/75 overflow-hidden">
        <div className="border-b border-[#0a2472]/10 dark:border-white/10 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-bold text-[#00072d] dark:text-white">
              {t.founderPortal.directoryTitle}
            </h3>
            <p className="text-xs text-[#051650]/70 dark:text-[#eef3ff]/70">
              {t.founderPortal.directorySubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#051650]/50 dark:text-white/50" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.founderPortal.searchBusinessPlaceholder}
                className="rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-[#f6f8ff] dark:bg-[#00072d] pl-8 pr-3 py-2 text-xs text-[#00072d] dark:text-white w-full sm:w-60"
              />
            </div>

            <select
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value as 'all' | SubscriptionPlanId)}
              className="w-full sm:w-auto rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-[#f6f8ff] dark:bg-[#00072d] px-3 py-2 text-xs font-medium text-[#00072d] dark:text-white"
            >
              <option value="all">{t.founderPortal.filterAllPlans}</option>
              <option value="trial">{PLAN_LABELS.trial}</option>
              <option value="murah">{PLAN_LABELS.murah}</option>
              <option value="sedang">{PLAN_LABELS.sedang}</option>
              <option value="lengkap">{PLAN_LABELS.lengkap}</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          {filteredBusinesses.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#051650]/70 dark:text-[#eef3ff]/70">
              {t.founderPortal.emptyBusinesses}
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-[#eaf1ff] dark:bg-[#00072d]/60 text-[#051650]/80 dark:text-[#eef3ff]/80 uppercase text-[11px]">
                <tr>
                  <th className="px-4 py-3 font-semibold">{t.founderPortal.colCompany}</th>
                  <th className="px-4 py-3 font-semibold">{t.founderPortal.colOwner}</th>
                  <th className="px-4 py-3 font-semibold">{t.founderPortal.colCategory}</th>
                  <th className="px-4 py-3 font-semibold">{t.founderPortal.colPlan}</th>
                  <th className="px-4 py-3 font-semibold">{t.founderPortal.colTransactions}</th>
                  <th className="px-4 py-3 font-semibold">{t.founderPortal.colStatus}</th>
                  <th className="px-4 py-3 font-semibold text-right">{t.founderPortal.colAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0a2472]/10 dark:divide-white/10">
                {filteredBusinesses.map((biz) => (
                  <tr
                    key={biz.id}
                    className={`hover:bg-[#f4f7ff] dark:hover:bg-[#00072d]/40 transition-colors ${
                      selectedRoomId === biz.roomId ? 'bg-[#eaf1ff]/70 dark:bg-[#123499]/25' : ''
                    }`}
                  >
                    <td className="px-4 py-3 font-semibold text-[#00072d] dark:text-white">
                      {biz.companyName}
                    </td>
                    <td className="px-4 py-3 text-[#051650]/80 dark:text-[#eef3ff]/80">
                      {biz.ownerName}
                    </td>
                    <td className="px-4 py-3 text-[#051650]/80 dark:text-[#eef3ff]/80">
                      {biz.businessType}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      <span
                        className={
                          biz.plan === 'lengkap' || biz.plan === 'sedang'
                            ? 'text-[#2d7a47] dark:text-[#5eaf73] font-semibold'
                            : 'text-[#051650]/75 dark:text-[#eef3ff]/75'
                        }
                      >
                        {PLAN_LABELS[biz.plan]}
                      </span>
                      <span className="block text-[10px] text-[#051650]/60 dark:text-[#eef3ff]/55">
                        {biz.plan === 'lengkap'
                          ? 'Unlimited Konsultasi'
                          : biz.plan === 'sedang'
                          ? `Kuota ${biz.consultCallsUsed ?? 0}/5x Call`
                          : 'Jaringan Founder Terkunci'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono-num">
                      {biz.transactionCount} trx · {formatIDR(biz.totalVolume)}
                    </td>
                    <td className="px-4 py-3">
                      {biz.inCall ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#2d7a47] dark:text-[#5eaf73]">
                          <PhoneCall className="h-3.5 w-3.5" />
                          <span>{t.founderPortal.inCallTag}</span>
                        </span>
                      ) : biz.isOnline ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#123499] dark:text-[#93c5fd]">
                          <Radio className="h-3.5 w-3.5" />
                          <span>{t.founderPortal.onlineTag}</span>
                        </span>
                      ) : (
                        <span className="text-[#051650]/55 dark:text-[#eef3ff]/55">
                          {t.founderPortal.offlineTag}
                        </span>
                      )}
                      <span className="block font-mono-num text-[10px] text-[#051650]/60 dark:text-[#eef3ff]/55 mt-0.5">
                        Login: {biz.loginCount ?? 0}x
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          handleEnterRoom(
                            biz.roomId,
                            biz.plan === 'lengkap' ||
                              (biz.plan === 'sedang' && (biz.consultCallsUsed ?? 0) < 5)
                          )
                        }
                        className="rounded-lg bg-[#0a2472] hover:bg-[#123499] dark:bg-[#1f47b2] px-3 py-1.5 text-[11px] font-semibold text-white cursor-pointer"
                      >
                        {t.founderPortal.openRoomBtn}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Saved Registration & Login Activity Log + Excel (.xlsx) Export */}
      <section
        id="founder-auth-activities"
        ref={authActivitySectionRef}
        className="scroll-mt-24 rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-white dark:bg-[#051650]/75 overflow-hidden"
      >
        <div className="border-b border-[#0a2472]/10 dark:border-white/10 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#123499] dark:text-[#5eaf73]">
              <FileSpreadsheet className="h-4 w-4" />
              <span>Profil Founder · Portal Founder · Aktivitas Login</span>
            </div>
            <h3 className="font-display text-lg font-bold text-[#00072d] dark:text-white">
              Aktivitas Daftar &amp; Login User + Export Excel (.xlsx)
            </h3>
            <p className="text-xs text-[#051650]/70 dark:text-[#eef3ff]/70 max-w-2xl">
              Seluruh riwayat pendaftaran akun dan login berulang tersimpan otomatis. File Excel berisi 2 sheet:
              <strong> Biodata &amp; Akun</strong> (termasuk status enkripsi password scrypt) dan{' '}
              <strong>Aktivitas Daftar &amp; Login</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={excelDownloading}
              onClick={handleDownloadAccountsExcel}
              className="inline-flex items-center gap-2 rounded-xl bg-[#5eaf73] hover:bg-[#4e9961] px-4 py-2.5 text-xs font-bold text-[#00072d] transition-colors cursor-pointer disabled:opacity-60"
            >
              <Download className="h-4 w-4" />
              <span>
                {excelDownloading
                  ? 'Menyiapkan Excel...'
                  : 'Download Excel (.xlsx) Biodata & Aktivitas'}
              </span>
            </button>
          </div>
        </div>

        <div className="px-5 py-3 bg-[#eaf1ff]/70 dark:bg-[#00072d]/45 border-b border-[#0a2472]/10 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', `Semua (${overview?.authActivities?.length ?? 0})`],
                ['register', 'Daftar Akun'],
                ['login', 'Login Berhasil'],
                ['login_failed', 'Login Gagal'],
                ['password_reset', 'Reset Password'],
                ['logout', 'Logout'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActivityFilter(key)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                  activityFilter === key
                    ? 'bg-[#0a2472] text-white dark:bg-[#5eaf73] dark:text-[#00072d]'
                    : 'bg-white dark:bg-[#051650] text-[#051650] dark:text-white/80 hover:bg-[#dbe7ff]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#051650]/75 dark:text-[#eef3ff]/75">
            <ShieldCheck className="h-3.5 w-3.5 text-[#2d7a47] dark:text-[#5eaf73] shrink-0" />
            <span>Password disimpan terenkripsi (scrypt + salt)</span>
          </span>
        </div>

        {excelFeedback && (
          <div className="mx-5 mt-4 rounded-xl border border-[#5eaf73]/50 bg-[#5eaf73]/15 px-3.5 py-2.5 text-xs font-semibold text-[#14532d] dark:text-[#bbf7d0]">
            {excelFeedback}
          </div>
        )}

        <div className="overflow-x-auto max-h-96 overflow-y-auto">
          {filteredActivities.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#051650]/70 dark:text-[#eef3ff]/70">
              Belum ada catatan aktivitas daftar atau login pada filter ini.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-[#eaf1ff] dark:bg-[#00072d] text-[#051650]/80 dark:text-[#eef3ff]/80 uppercase text-[11px]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Waktu</th>
                  <th className="px-4 py-3 font-semibold">Aktivitas</th>
                  <th className="px-4 py-3 font-semibold">Perusahaan &amp; Pemilik</th>
                  <th className="px-4 py-3 font-semibold">Email / Identifier</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0a2472]/10 dark:divide-white/10">
                {filteredActivities.map((act) => {
                  const typeLabel =
                    act.activityType === 'register'
                      ? 'Daftar Akun'
                      : act.activityType === 'login'
                      ? 'Login'
                      : act.activityType === 'login_failed'
                      ? 'Login Gagal'
                      : act.activityType === 'password_reset'
                      ? 'Reset Password'
                      : 'Logout';
                  return (
                    <tr key={act.id} className="hover:bg-[#f4f7ff] dark:hover:bg-[#00072d]/40">
                      <td className="px-4 py-2.5 font-mono-num whitespace-nowrap text-[#051650]/80 dark:text-[#eef3ff]/80">
                        {new Date(act.timestamp).toLocaleString('id-ID', {
                          timeZone: 'Asia/Jakarta',
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <span
                          className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                            act.activityType === 'register'
                              ? 'bg-[#123499]/15 text-[#123499] dark:bg-[#1f47b2]/40 dark:text-[#93c5fd]'
                              : act.activityType === 'login'
                              ? 'bg-[#5eaf73]/20 text-[#2d7a47] dark:text-[#5eaf73]'
                              : act.activityType === 'login_failed'
                              ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                              : 'bg-slate-200 text-slate-700 dark:bg-white/10 dark:text-white/80'
                          }`}
                        >
                          {typeLabel}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <p className="font-semibold text-[#00072d] dark:text-white">
                          {act.companyName || '-'}
                        </p>
                        <p className="text-[11px] text-[#051650]/70 dark:text-[#eef3ff]/70">
                          {act.ownerName || '-'}
                        </p>
                      </td>
                      <td className="px-4 py-2.5">
                        <p className="text-[#00072d] dark:text-white">{act.email || '-'}</p>
                        {act.identifierUsed && (
                          <p className="text-[10px] text-[#051650]/65 dark:text-[#eef3ff]/65">
                            Input: {act.identifierUsed}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <span
                          className={`font-semibold ${
                            act.status === 'success'
                              ? 'text-[#2d7a47] dark:text-[#5eaf73]'
                              : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {act.status === 'success' ? 'Berhasil' : 'Gagal'}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-[11px] text-[#051650]/75 dark:text-[#eef3ff]/75">
                        {act.notes || '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Explicit User Consent Modal for Camera & Microphone */}
      <MediaPermissionModal
        t={t}
        isOpen={showMediaModal}
        onClose={() => setShowMediaModal(false)}
        onApproved={startCallWithApprovedStream}
        onDeclineTextOnly={handleDeclineMedia}
      />
    </div>
  );
}
