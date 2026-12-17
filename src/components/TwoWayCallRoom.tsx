import { useState, type FormEvent, type Ref } from 'react';
import {
  Ban,
  Columns2,
  Flag,
  MessageSquare,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  PictureInPicture2,
  Radio,
  RefreshCw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { ConsultMessage, LiveRoomPeer } from '../types';

interface TwoWayCallRoomProps {
  roomId: string;
  title: string;
  subtitle: string;
  selfName: string;
  selfRoleLabel: string;
  partnerFallbackName: string;
  partnerRoleLabel: string;
  localVideoRef: Ref<HTMLVideoElement>;
  remoteVideoRef: Ref<HTMLVideoElement>;
  inCall: boolean;
  canStartCall: boolean;
  camActive: boolean;
  micActive: boolean;
  speakerActive: boolean;
  remoteConnected: boolean;
  remoteHasVideo: boolean;
  remoteHasAudio: boolean;
  audioBlocked: boolean;
  connectionState: string;
  connectionError?: string;
  uiStatus?: 'idle' | 'connecting' | 'connected' | 'failed';
  remotePeer?: LiveRoomPeer;
  remotePeerInCall?: LiveRoomPeer;
  messages: ConsultMessage[];
  selfRole: 'client' | 'consultant';
  callNotice: string;
  joinButtonLabel: string;
  acceptIncomingLabel: string;
  onRequestMediaConsent: () => void;
  onEndCall: () => void;
  onReconnectCall?: () => void;
  onToggleCam: () => void;
  onToggleMic: () => void;
  onToggleSpeaker: () => void;
  onUnlockAudio: () => void;
  onSendChat: (text: string) => boolean;
}

export function TwoWayCallRoom({
  roomId,
  title,
  subtitle,
  selfName,
  selfRoleLabel,
  partnerFallbackName,
  partnerRoleLabel,
  localVideoRef,
  remoteVideoRef,
  inCall,
  canStartCall,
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
  messages,
  selfRole,
  callNotice,
  joinButtonLabel,
  acceptIncomingLabel,
  onRequestMediaConsent,
  onEndCall,
  onReconnectCall,
  onToggleCam,
  onToggleMic,
  onToggleSpeaker,
  onUnlockAudio,
  onSendChat,
}: TwoWayCallRoomProps) {
  const [layoutMode, setLayoutMode] = useState<'split' | 'pip'>('split');
  const [showInCallChat, setShowInCallChat] = useState(false);
  const [showSafetyModal, setShowSafetyModal] = useState(false);
  const [safetyReason, setSafetyReason] = useState('');
  const [safetySubmitting, setSafetySubmitting] = useState(false);
  const [safetyFeedback, setSafetyFeedback] = useState('');
  const [isPartnerBlocked, setIsPartnerBlocked] = useState(false);
  const [chatText, setChatText] = useState('');

  const activeRemotePeer = remotePeerInCall || remotePeer;
  const partnerName = activeRemotePeer?.name || partnerFallbackName;
  const effectivePartnerRole = activeRemotePeer?.roleLabel || partnerRoleLabel;
  const partnerMicOn = activeRemotePeer ? activeRemotePeer.micActive !== false : remoteHasAudio;
  const partnerCamOn = activeRemotePeer ? activeRemotePeer.camActive !== false : remoteHasVideo;
  const hasRemoteMedia = remoteConnected || remoteHasVideo || remoteHasAudio;

  const resolvedUiStatus: 'idle' | 'connecting' | 'connected' | 'failed' =
    uiStatus ??
    (hasRemoteMedia || connectionState === 'connected' || connectionState === 'completed'
      ? 'connected'
      : connectionState === 'failed'
      ? 'failed'
      : inCall || connectionState === 'connecting' || connectionState === 'checking'
      ? 'connecting'
      : 'idle');

  const statusBadgeLabel =
    resolvedUiStatus === 'connected'
      ? 'Terhubung'
      : resolvedUiStatus === 'failed'
      ? 'Gagal'
      : 'Menghubungkan';

  const statusBadgeClasses =
    resolvedUiStatus === 'connected'
      ? 'bg-[#5eaf73]/25 text-[#5eaf73] border-[#5eaf73]/50'
      : resolvedUiStatus === 'failed'
      ? 'bg-red-500/25 text-red-300 border-red-400/50'
      : 'bg-amber-400/20 text-amber-200 border-amber-300/40';

  const statusHint =
    resolvedUiStatus === 'connected'
      ? 'terhubung 2 arah'
      : resolvedUiStatus === 'connecting'
      ? 'menyambungkan video & audio...'
      : resolvedUiStatus === 'failed'
      ? 'koneksi gagal — coba sambung ulang'
      : remotePeerInCall
      ? 'menghubungkan ke ruang...'
      : 'menunggu masuk panggilan';

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (onSendChat(chatText)) {
      setChatText('');
    }
  };

  const handleSafetySubmit = async (actionType: 'report' | 'block') => {
    const cleanReason =
      safetyReason.trim() ||
      (actionType === 'block'
        ? 'Memblokir partisipan demi keamanan sesi.'
        : 'Melaporkan perilaku tidak sesuai pedoman sesi.');

    setSafetySubmitting(true);
    try {
      const res = await fetch('/api/safety/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId,
          reporterName: selfName,
          targetName: partnerName,
          reason: cleanReason,
          actionType,
        }),
      });
      if (res.ok) {
        if (actionType === 'block') {
          setIsPartnerBlocked(true);
          onEndCall();
          setSafetyFeedback(`Partisipan ${partnerName} telah diblokir dan panggilan diakhiri.`);
        } else {
          setSafetyFeedback('Laporan keamanan telah dikirim ke tim moderasi Cuanrapi.');
        }
        setShowSafetyModal(false);
        setSafetyReason('');
      }
    } finally {
      setSafetySubmitting(false);
    }
  };

  const triggerJoinWithAudioUnlock = () => {
    onUnlockAudio();
    onRequestMediaConsent();
  };

  return (
    <div className="rounded-2xl border border-[#0a2472]/20 dark:border-white/15 bg-[#00072d] text-white p-3.5 sm:p-5 md:p-6 space-y-4 sm:space-y-5">
      {/* Top Bar: Title + Layout Mode Switcher (2 Arah Setara 50:50 vs PiP) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 border-b border-white/10 pb-4">
        <div className="min-w-0">
          <h3 className="font-display text-base sm:text-lg md:text-xl font-bold break-words">{title}</h3>
          <p className="text-xs text-white/75 mt-0.5 break-words">{subtitle}</p>
        </div>

        {/* Pengalih Mode Tampilan + Live Connection Badge */}
        <div className="flex flex-wrap items-center gap-2.5">
          {remoteConnected && inCall ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#5eaf73]/20 border border-[#5eaf73]/60 px-3 py-1 text-[11px] font-semibold text-[#5eaf73]">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              <span>Terhubung Real-Time (2 Arah)</span>
            </span>
          ) : remotePeer ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#123499]/50 border border-[#93c5fd]/40 px-3 py-1 text-[11px] font-semibold text-[#93c5fd]">
              <Radio className="h-3.5 w-3.5" />
              <span>{remotePeer.name} di Ruang</span>
            </span>
          ) : null}

          <div
            className="inline-flex rounded-xl border border-white/15 bg-[#051650] p-1"
            role="group"
            aria-label="Mode Tampilan Video"
          >
            <button
              type="button"
              onClick={() => setLayoutMode('split')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                layoutMode === 'split'
                  ? 'bg-[#5eaf73] text-[#00072d]'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" />
              <span>2 Arah (Setara)</span>
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('pip')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                layoutMode === 'pip'
                  ? 'bg-[#5eaf73] text-[#00072d]'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <PictureInPicture2 className="h-3.5 w-3.5" />
              <span>PiP</span>
            </button>
          </div>
        </div>
      </div>

      {/* Incoming Peer Alert (in call OR present in room) */}
      {remotePeerInCall && !inCall && !isPartnerBlocked ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#5eaf73]/70 bg-[#5eaf73]/15 px-4 py-3 text-xs text-white">
          <span>
            <strong>{remotePeerInCall.name}</strong> ({remotePeerInCall.roleLabel || partnerRoleLabel}) sudah masuk &amp; menunggu panggilan video 2 arah.
          </span>
          <button
            type="button"
            onClick={triggerJoinWithAudioUnlock}
            className="rounded-lg bg-[#5eaf73] px-3.5 py-1.5 font-semibold text-[#00072d] cursor-pointer"
          >
            {acceptIncomingLabel}
          </button>
        </div>
      ) : remotePeer && !inCall && !isPartnerBlocked && canStartCall ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#93c5fd]/40 bg-[#123499]/35 px-4 py-3 text-xs text-white">
          <span>
            <strong>{remotePeer.name}</strong> ({remotePeer.roleLabel || partnerRoleLabel}) sudah berada di ruang secara real-time.
          </span>
          <button
            type="button"
            onClick={triggerJoinWithAudioUnlock}
            className="rounded-lg bg-[#5eaf73] px-3.5 py-1.5 font-semibold text-[#00072d] cursor-pointer"
          >
            Hubungkan Kamera &amp; Audio Sekarang
          </button>
        </div>
      ) : null}

      {audioBlocked && inCall && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/60 bg-amber-500/20 px-4 py-2.5 text-xs text-amber-100">
          <span>Browser menahan audio otomatis. Klik tombol berikut agar suara lawan bicara terdengar.</span>
          <button
            type="button"
            onClick={onUnlockAudio}
            className="rounded-lg bg-amber-300 px-3 py-1.5 font-semibold text-[#00072d] cursor-pointer"
          >
            Aktifkan Suara
          </button>
        </div>
      )}

      {connectionError && inCall && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-400/60 bg-red-500/20 px-4 py-2.5 text-xs text-red-100">
          <span>{connectionError}</span>
          {onReconnectCall && (
            <button
              type="button"
              onClick={onReconnectCall}
              className="rounded-lg bg-red-300 px-3 py-1.5 font-semibold text-[#00072d] cursor-pointer"
            >
              Sambung Ulang
            </button>
          )}
        </div>
      )}

      {(callNotice || safetyFeedback) && (
        <div className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs text-amber-200">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>{safetyFeedback || callNotice}</span>
        </div>
      )}

      {/* Video Stage Area + Optional In-Call Chat */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <div className={showInCallChat ? 'xl:col-span-8 min-w-0' : 'xl:col-span-12 min-w-0'}>
          {layoutMode === 'split' ? (
            /* MODE 2 ARAH SETARA 50/50 SIDE-BY-SIDE */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Layar Lawan Bicara / Konsultan atau User (Kiri) */}
              <div className="relative h-[220px] sm:h-[290px] lg:h-auto lg:min-h-[320px] lg:aspect-video rounded-xl bg-[#051650] overflow-hidden border border-white/15 flex items-center justify-center">
                <video
                  ref={remoteVideoRef}
                  autoPlay
                  playsInline
                  className="h-full w-full object-cover"
                />
                {(!hasRemoteMedia || (remotePeerInCall && !partnerCamOn)) && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center bg-[#051650]/75">
                    <span className="text-sm font-semibold text-white">{partnerName}</span>
                    <span className="mt-1 text-xs text-white/65">
                      {isPartnerBlocked
                        ? 'Partisipan diblokir oleh Anda.'
                        : hasRemoteMedia && !partnerCamOn
                        ? 'Kamera sedang dimatikan (audio aktif)'
                        : `Menunggu kamera ${partnerName} (${statusHint})`}
                    </span>
                  </div>
                )}

                {/* Partner Corner Real-Time Mic & Camera Status */}
                <div className="absolute top-3 right-3 flex items-center gap-1.5 rounded-lg bg-black/70 px-2.5 py-1 text-[11px] backdrop-blur-xs">
                  <span
                    className={`inline-flex items-center gap-1 font-medium ${
                      partnerCamOn ? 'text-[#5eaf73]' : 'text-red-400'
                    }`}
                  >
                    {partnerCamOn ? <Video className="h-3.5 w-3.5" /> : <VideoOff className="h-3.5 w-3.5" />}
                    <span>{partnerCamOn ? 'Cam On' : 'Cam Off'}</span>
                  </span>
                  <span className="text-white/40" aria-hidden="true">·</span>
                  <span
                    className={`inline-flex items-center gap-1 font-medium ${
                      partnerMicOn ? 'text-[#5eaf73]' : 'text-red-400'
                    }`}
                  >
                    {partnerMicOn ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
                    <span>{partnerMicOn ? 'Mic On' : 'Mic Off'}</span>
                  </span>
                </div>

                {/* Partner Name, Status Badge & Role (Bottom Left) */}
                <div className="absolute bottom-3 left-3 max-w-[88%] rounded-lg bg-black/75 px-3 py-1.5 backdrop-blur-xs">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold text-white truncate">{partnerName}</p>
                    {(inCall || remotePeerInCall) && (
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold border ${statusBadgeClasses}`}
                      >
                        {statusBadgeLabel}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#5eaf73] font-medium truncate">
                    {effectivePartnerRole}
                  </p>
                </div>
              </div>

              {/* Layar Diri Kita (Kanan) */}
              <div className="relative h-[220px] sm:h-[290px] lg:h-auto lg:min-h-[320px] lg:aspect-video rounded-xl bg-[#051650] overflow-hidden border border-white/15 flex items-center justify-center">
                <video
                  ref={localVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className="h-full w-full object-cover scale-x-[-1]"
                />
                {!inCall && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                    <span className="text-sm font-semibold text-white">{selfName} (Anda)</span>
                    <span className="mt-1 text-xs text-white/65">
                      Klik Mulai Panggilan &amp; setujui izin kamera agar video Anda tampil setara 50:50
                    </span>
                  </div>
                )}

                {/* Self Corner Real-Time Mic & Camera Status */}
                <div className="absolute top-3 right-3 flex items-center gap-1.5 rounded-lg bg-black/70 px-2.5 py-1 text-[11px] backdrop-blur-xs">
                  <span
                    className={`inline-flex items-center gap-1 font-medium ${
                      camActive && inCall ? 'text-[#5eaf73]' : 'text-red-400'
                    }`}
                  >
                    {camActive && inCall ? <Video className="h-3.5 w-3.5" /> : <VideoOff className="h-3.5 w-3.5" />}
                    <span>{camActive && inCall ? 'Cam On' : 'Cam Off'}</span>
                  </span>
                  <span className="text-white/40" aria-hidden="true">·</span>
                  <span
                    className={`inline-flex items-center gap-1 font-medium ${
                      micActive && inCall ? 'text-[#5eaf73]' : 'text-red-400'
                    }`}
                  >
                    {micActive && inCall ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
                    <span>{micActive && inCall ? 'Mic On' : 'Mic Off'}</span>
                  </span>
                </div>

                {/* Self Name & Role Badge (Bottom Left) */}
                <div className="absolute bottom-3 left-3 max-w-[85%] rounded-lg bg-black/75 px-3 py-1.5 backdrop-blur-xs">
                  <p className="text-xs font-bold text-white truncate">{selfName} (Anda)</p>
                  <p className="text-[11px] text-[#93c5fd] font-medium truncate">
                    {selfRoleLabel}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* MODE PiP (PICTURE-IN-PICTURE) */
            <div className="relative h-[260px] sm:h-[360px] lg:h-auto lg:min-h-[400px] lg:aspect-video w-full rounded-xl bg-[#051650] overflow-hidden border border-white/15 flex items-center justify-center">
              {/* Partner Full Frame */}
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className="h-full w-full object-cover"
              />
              {(!hasRemoteMedia || (remotePeerInCall && !partnerCamOn)) && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center bg-[#051650]/75">
                  <span className="text-base font-semibold text-white">{partnerName}</span>
                  <span className="mt-1 text-xs text-white/65">
                    {hasRemoteMedia && !partnerCamOn
                      ? 'Kamera sedang dimatikan (audio aktif)'
                      : `Menunggu kamera ${partnerName} (${statusHint})`}
                  </span>
                </div>
              )}

              {/* Partner Corner Real-Time Status */}
              <div className="absolute top-3 right-3 flex items-center gap-1.5 rounded-lg bg-black/70 px-2.5 py-1 text-[11px] backdrop-blur-xs">
                <span className={`inline-flex items-center gap-1 ${partnerCamOn ? 'text-[#5eaf73]' : 'text-red-400'}`}>
                  {partnerCamOn ? <Video className="h-3.5 w-3.5" /> : <VideoOff className="h-3.5 w-3.5" />}
                  <span>{partnerCamOn ? 'Cam On' : 'Cam Off'}</span>
                </span>
                <span className="text-white/40" aria-hidden="true">·</span>
                <span className={`inline-flex items-center gap-1 ${partnerMicOn ? 'text-[#5eaf73]' : 'text-red-400'}`}>
                  {partnerMicOn ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
                  <span>{partnerMicOn ? 'Mic On' : 'Mic Off'}</span>
                </span>
              </div>

              {/* Partner Info + Connection Badge */}
              <div className="absolute bottom-3 left-3 max-w-[65%] rounded-lg bg-black/75 px-3 py-1.5 backdrop-blur-xs">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-bold text-white truncate">{partnerName}</p>
                  {(inCall || remotePeerInCall) && (
                    <span
                      className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold border ${statusBadgeClasses}`}
                    >
                      {statusBadgeLabel}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#5eaf73] font-medium truncate">
                  {effectivePartnerRole}
                </p>
              </div>

              {/* Self Camera PiP Corner */}
              <div className="absolute bottom-3 right-3 w-28 sm:w-44 md:w-52 aspect-video rounded-xl bg-[#00072d] overflow-hidden border-2 border-white/35 shadow-2xl z-10 flex items-center justify-center">
                <video
                  ref={localVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className="h-full w-full object-cover scale-x-[-1]"
                />
                <div className="absolute top-1.5 right-1.5 flex items-center gap-1 rounded bg-black/70 px-1.5 py-0.5 text-[10px]">
                  {camActive && inCall ? (
                    <Video className="h-3 w-3 text-[#5eaf73]" />
                  ) : (
                    <VideoOff className="h-3 w-3 text-red-400" />
                  )}
                  {micActive && inCall ? (
                    <Mic className="h-3 w-3 text-[#5eaf73]" />
                  ) : (
                    <MicOff className="h-3 w-3 text-red-400" />
                  )}
                </div>
                <span className="absolute bottom-1.5 left-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] text-white truncate max-w-[85%]">
                  {selfName} (Anda)
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Side Drawer inside Call: In-Call Chat */}
        {showInCallChat && (
          <div className="xl:col-span-4 rounded-xl border border-white/15 bg-[#051650] flex flex-col max-h-[430px] overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#93c5fd]">
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Obrolan Teks Dalam Panggilan</span>
              </span>
              <button
                type="button"
                onClick={() => setShowInCallChat(false)}
                className="text-white/60 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {messages.map((m) => {
                const isSelf = m.senderRole === selfRole;
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}
                  >
                    <span className="text-[10px] text-white/55 mb-0.5">{m.senderName}</span>
                    <div
                      className={`max-w-[85%] rounded-lg px-2.5 py-1.5 text-xs ${
                        isSelf
                          ? 'bg-[#5eaf73] text-[#00072d] font-medium'
                          : 'bg-white/10 text-white'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                );
              })}
            </div>
            <form
              onSubmit={handleChatSubmit}
              className="border-t border-white/10 p-2.5 flex gap-2"
            >
              <input
                type="text"
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                placeholder="Tulis pesan teks selama panggilan..."
                className="flex-1 rounded-lg border border-white/15 bg-[#00072d] px-3 py-1.5 text-xs text-white"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#5eaf73] px-3 py-1.5 text-xs font-semibold text-[#00072d] cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Bottom Control Bar: Media Controls + In-Call Chat + Safety Report/Block */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
        <div className="flex flex-wrap items-center gap-2">
          {!inCall ? (
            <button
              type="button"
              disabled={!canStartCall || isPartnerBlocked}
              onClick={triggerJoinWithAudioUnlock}
              className="inline-flex items-center gap-2 rounded-xl bg-[#5eaf73] hover:bg-[#4e9961] px-5 py-2.5 text-xs font-semibold text-[#00072d] cursor-pointer disabled:opacity-45"
            >
              <PhoneCall className="h-4 w-4" />
              <span>{joinButtonLabel}</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onToggleCam}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-3.5 py-2 text-xs font-semibold cursor-pointer"
              >
                {camActive ? (
                  <Video className="h-3.5 w-3.5 text-[#5eaf73]" />
                ) : (
                  <VideoOff className="h-3.5 w-3.5 text-red-400" />
                )}
                <span>{camActive ? 'Kamera Aktif' : 'Kamera Mati'}</span>
              </button>

              <button
                type="button"
                onClick={onToggleMic}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-3.5 py-2 text-xs font-semibold cursor-pointer"
              >
                {micActive ? (
                  <Mic className="h-3.5 w-3.5 text-[#5eaf73]" />
                ) : (
                  <MicOff className="h-3.5 w-3.5 text-red-400" />
                )}
                <span>{micActive ? 'Mikrofon Aktif' : 'Mikrofon Mati'}</span>
              </button>

              <button
                type="button"
                onClick={onToggleSpeaker}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-3.5 py-2 text-xs font-semibold cursor-pointer"
              >
                {speakerActive ? (
                  <Volume2 className="h-3.5 w-3.5 text-[#5eaf73]" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 text-red-400" />
                )}
                <span>{speakerActive ? 'Speaker Aktif' : 'Speaker Bisu'}</span>
              </button>

              {inCall && !remoteConnected && remotePeerInCall && onReconnectCall && (
                <button
                  type="button"
                  onClick={onReconnectCall}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 px-3.5 py-2 text-xs font-bold text-[#00072d] cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Sambung Ulang</span>
                </button>
              )}

              <button
                type="button"
                onClick={onEndCall}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-700 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <PhoneOff className="h-3.5 w-3.5" />
                <span>Akhiri Panggilan</span>
              </button>
            </>
          )}
        </div>

        {/* Right Side Control Tools: In-Call Chat & Safety Report/Block */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowInCallChat((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              showInCallChat
                ? 'bg-[#123499] text-white'
                : 'bg-white/10 hover:bg-white/20 text-white'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Obrolan Teks</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSafetyModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-400/40 bg-red-500/15 hover:bg-red-500/25 px-3.5 py-2 text-xs font-semibold text-red-200 cursor-pointer"
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>Laporkan / Blokir</span>
          </button>
        </div>
      </div>

      {/* Safety Report & Block Modal */}
      {showSafetyModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#051650] text-white p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-red-300">
                <ShieldAlert className="h-5 w-5" />
                <h4 className="font-display text-base font-bold">Keamanan: Pelaporan &amp; Pemblokiran</h4>
              </div>
              <button
                type="button"
                onClick={() => setShowSafetyModal(false)}
                className="text-white/60 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-white/75">
              Laporkan kendala etika/keamanan atau blokir partisipan <strong>{partnerName}</strong> jika Anda merasa tidak nyaman.
            </p>

            <textarea
              rows={3}
              value={safetyReason}
              onChange={(e) => setSafetyReason(e.target.value)}
              placeholder="Tuliskan alasan pelaporan atau pemblokiran..."
              className="w-full rounded-xl border border-white/20 bg-[#00072d] px-3.5 py-2.5 text-xs text-white"
            />

            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                disabled={safetySubmitting}
                onClick={() => handleSafetySubmit('report')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-500/20 px-4 py-2 text-xs font-semibold text-amber-200 cursor-pointer"
              >
                <Flag className="h-3.5 w-3.5" />
                <span>Kirim Laporan</span>
              </button>
              <button
                type="button"
                disabled={safetySubmitting}
                onClick={() => handleSafetySubmit('block')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-700 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <Ban className="h-3.5 w-3.5" />
                <span>Blokir &amp; Putus Panggilan</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
