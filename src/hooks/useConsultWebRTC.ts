import { useCallback, useEffect, useRef, useState } from 'react';
import type { Appointment, ConsultMessage, LiveRoomPeer } from '../types';

interface UseConsultWebRTCOptions {
  roomId: string;
  role: 'client' | 'consultant';
  displayName: string;
  roleLabel?: string;
  enabled: boolean;
  onAppointmentUpdated?: (appointment: Appointment) => void;
  onAccessDenied?: (reason: string) => void;
}

/**
 * Konfigurasi STUN & TURN WebRTC:
 * - STUN publik Google untuk menemukan alamat IP/port publik.
 * - TURN (opsional via env VITE_TURN_URLS, VITE_TURN_USERNAME, VITE_TURN_CREDENTIAL)
 *   diperlukan jika peserta berada di balik firewall/symmetric NAT ketat.
 *   Penyedia TURN gratis/terkelola yang direkomendasikan: Metered.ca (Open Relay) atau Twilio Network Traversal.
 */
function buildRtcConfiguration(): RTCConfiguration {
  const iceServers: RTCIceServer[] = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ];

  const turnUrlsRaw = (import.meta.env.VITE_TURN_URLS as string | undefined)?.trim();
  const turnUsername = (import.meta.env.VITE_TURN_USERNAME as string | undefined)?.trim();
  const turnCredential = (import.meta.env.VITE_TURN_CREDENTIAL as string | undefined)?.trim();

  if (turnUrlsRaw) {
    const urls = turnUrlsRaw
      .split(',')
      .map((u) => u.trim())
      .filter(Boolean);
    if (urls.length > 0) {
      iceServers.push({
        urls,
        ...(turnUsername ? { username: turnUsername } : {}),
        ...(turnCredential ? { credential: turnCredential } : {}),
      });
    }
  }

  return {
    iceServers,
    iceCandidatePoolSize: 4,
  };
}

const RTC_CONFIG = buildRtcConfiguration();
const DISCONNECT_GRACE_MS = 4000;

export type UiCallStatus = 'idle' | 'connecting' | 'connected' | 'failed';

export function useConsultWebRTC({
  roomId,
  role,
  displayName,
  roleLabel,
  enabled,
  onAppointmentUpdated,
  onAccessDenied,
}: UseConsultWebRTCOptions) {
  const wsRef = useRef<WebSocket | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteStreamRef = useRef<MediaStream | null>(null);
  const pendingIceRef = useRef<RTCIceCandidateInit[]>([]);
  const pendingJoinCallRef = useRef<{
    camActive: boolean;
    micActive: boolean;
    callSessionId: string;
  } | null>(null);
  const localVideoElRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoElRef = useRef<HTMLVideoElement | null>(null);
  const signalingQueueRef = useRef<Promise<void>>(Promise.resolve());

  const inCallRef = useRef(false);
  const camActiveRef = useRef(true);
  const micActiveRef = useRef(true);
  const speakerActiveRef = useRef(true);
  const offerCreatedRef = useRef(false);
  const iceRestartAttemptedRef = useRef(false);
  const disconnectTimerRef = useRef<number | null>(null);
  const callSessionIdRef = useRef<string>('');
  const roleLabelRef = useRef(roleLabel);
  roleLabelRef.current = roleLabel;

  const peerIdRef = useRef<string>(
    `${role}-${Math.random().toString(36).slice(2, 9)}`
  );
  const onAppointmentUpdatedRef = useRef(onAppointmentUpdated);
  onAppointmentUpdatedRef.current = onAppointmentUpdated;
  const onAccessDeniedRef = useRef(onAccessDenied);
  onAccessDeniedRef.current = onAccessDenied;

  const [onlinePeers, setOnlinePeers] = useState<LiveRoomPeer[]>([]);
  const [messages, setMessages] = useState<ConsultMessage[]>([]);
  const [inCall, setInCall] = useState(false);
  const [camActive, setCamActive] = useState(true);
  const [micActive, setMicActive] = useState(true);
  const [speakerActive, setSpeakerActive] = useState(true);
  const [remoteConnected, setRemoteConnected] = useState(false);
  const [remoteHasVideo, setRemoteHasVideo] = useState(false);
  const [remoteHasAudio, setRemoteHasAudio] = useState(false);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [connectionState, setConnectionState] = useState<string>('idle');
  const [connectionError, setConnectionError] = useState<string>('');

  const clearDisconnectTimer = useCallback(() => {
    if (disconnectTimerRef.current !== null) {
      window.clearTimeout(disconnectTimerRef.current);
      disconnectTimerRef.current = null;
    }
  }, []);

  const attachLocalStreamToElement = useCallback((stream: MediaStream | null) => {
    const el = localVideoElRef.current;
    if (!el) return;
    if (el.srcObject !== stream) {
      el.srcObject = stream;
    }
    el.muted = true;
    if (stream) {
      el.play().catch((err) => {
        console.warn('[WebRTC] Gagal memutar preview video lokal:', err);
      });
    }
  }, []);

  const playRemoteVideoElement = useCallback(async (videoEl: HTMLVideoElement) => {
    videoEl.muted = !speakerActiveRef.current;
    videoEl.volume = speakerActiveRef.current ? 1 : 0;
    try {
      await videoEl.play();
      setAudioBlocked(false);
    } catch (err) {
      console.warn('[WebRTC] Autoplay video/audio remote diblokir browser:', err);
      setAudioBlocked(true);
    }
  }, []);

  const attachRemoteStreamToElement = useCallback(
    (stream: MediaStream | null) => {
      const videoEl = remoteVideoElRef.current;
      if (!videoEl) return;
      if (videoEl.srcObject !== stream) {
        videoEl.srcObject = stream;
      }
      if (stream) {
        void playRemoteVideoElement(videoEl);
      } else {
        videoEl.muted = false;
        setAudioBlocked(false);
      }
    },
    [playRemoteVideoElement]
  );

  const localVideoRef = useCallback((el: HTMLVideoElement | null) => {
    localVideoElRef.current = el;
    if (el && localStreamRef.current) {
      if (el.srcObject !== localStreamRef.current) {
        el.srcObject = localStreamRef.current;
      }
      el.muted = true;
      el.play().catch(() => {});
    }
  }, []);

  const remoteVideoRef = useCallback(
    (el: HTMLVideoElement | null) => {
      remoteVideoElRef.current = el;
      if (el && remoteStreamRef.current) {
        if (el.srcObject !== remoteStreamRef.current) {
          el.srcObject = remoteStreamRef.current;
        }
        void playRemoteVideoElement(el);
      }
    },
    [playRemoteVideoElement]
  );

  const unlockRemoteAudio = useCallback(() => {
    speakerActiveRef.current = true;
    setSpeakerActive(true);
    const videoEl = remoteVideoElRef.current;
    if (videoEl) {
      videoEl.muted = false;
      videoEl.volume = 1;
      void (async () => {
        try {
          await videoEl.play();
          setAudioBlocked(false);
          console.log('[WebRTC] Suara remote diaktifkan oleh pengguna.');
        } catch (err) {
          console.warn('[WebRTC] Masih gagal mengaktifkan audio remote:', err);
          setAudioBlocked(true);
        }
      })();
    }
  }, []);

  const flushPendingIce = useCallback(async (pc: RTCPeerConnection) => {
    if (!pc.remoteDescription || !pc.remoteDescription.type) return;
    while (pendingIceRef.current.length > 0) {
      const candidate = pendingIceRef.current.shift();
      if (!candidate) continue;
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
        console.log('[WebRTC] ICE candidate dari antrean berhasil ditambahkan.');
      } catch (err) {
        console.warn('[WebRTC] Gagal menambahkan ICE candidate dari antrean:', err);
      }
    }
  }, []);

  const closePeerConnection = useCallback(() => {
    clearDisconnectTimer();
    offerCreatedRef.current = false;
    pendingIceRef.current = [];
    if (pcRef.current) {
      pcRef.current.onicecandidate = null;
      pcRef.current.ontrack = null;
      pcRef.current.onconnectionstatechange = null;
      pcRef.current.oniceconnectionstatechange = null;
      pcRef.current.onsignalingstatechange = null;
      pcRef.current.onicegatheringstatechange = null;
      pcRef.current.close();
      pcRef.current = null;
    }
  }, [clearDisconnectTimer]);

  const sendCallerOffer = useCallback(async (isIceRestart = false) => {
    if (role !== 'client') {
      console.warn('[WebRTC] Callee (Konsultan) tidak diperbolehkan membuat offer.');
      return;
    }
    const pc = pcRef.current;
    const ws = wsRef.current;
    if (!pc || !inCallRef.current || !ws || ws.readyState !== WebSocket.OPEN) return;

    if (!isIceRestart && offerCreatedRef.current) {
      return;
    }
    if (pc.signalingState !== 'stable' && !isIceRestart) {
      console.log('[WebRTC] Melewati createOffer karena signalingState:', pc.signalingState);
      return;
    }

    try {
      offerCreatedRef.current = true;
      setConnectionState('connecting');
      setConnectionError('');
      const offer = await pc.createOffer(isIceRestart ? { iceRestart: true } : undefined);
      await pc.setLocalDescription(offer);
      console.log(
        `[WebRTC] Offer dibuat & dikirim oleh Caller (client)${isIceRestart ? ' [ICE Restart]' : ''}.`
      );
      ws.send(
        JSON.stringify({
          type: 'webrtc:offer',
          sdp: pc.localDescription,
          isIceRestart,
        })
      );
    } catch (err) {
      offerCreatedRef.current = false;
      console.error('[WebRTC] Gagal membuat/mengirim offer:', err);
    }
  }, [role]);

  const createSessionPeerConnection = useCallback(
    (stream: MediaStream): RTCPeerConnection => {
      closePeerConnection();
      iceRestartAttemptedRef.current = false;

      console.log('[WebRTC] Membuat RTCPeerConnection baru untuk sesi:', {
        role,
        roomId,
        videoTracks: stream.getVideoTracks().length,
        audioTracks: stream.getAudioTracks().length,
      });

      const pc = new RTCPeerConnection(RTC_CONFIG);
      pcRef.current = pc;

      const remoteStream = new MediaStream();
      remoteStreamRef.current = remoteStream;

      // WAJIB: addTrack semua track lokal SEBELUM createOffer / createAnswer
      const videoTracks = stream.getVideoTracks();
      const audioTracks = stream.getAudioTracks();

      if (videoTracks.length > 0) {
        videoTracks.forEach((track) => {
          pc.addTrack(track, stream);
        });
      } else {
        pc.addTransceiver('video', { direction: 'recvonly' });
      }

      if (audioTracks.length > 0) {
        audioTracks.forEach((track) => {
          pc.addTrack(track, stream);
        });
      } else {
        pc.addTransceiver('audio', { direction: 'recvonly' });
      }

      pc.ontrack = (event) => {
        console.log('[WebRTC] TRACK REMOTE DITERIMA:', event.track.kind, {
          trackId: event.track.id,
          readyState: event.track.readyState,
          streamsCount: event.streams?.length ?? 0,
        });

        let targetStream: MediaStream;
        if (event.streams && event.streams[0]) {
          targetStream = event.streams[0];
          remoteStreamRef.current = targetStream;
        } else {
          const assembled = remoteStreamRef.current ?? new MediaStream();
          if (!assembled.getTracks().some((t) => t.id === event.track.id)) {
            assembled.addTrack(event.track);
          }
          targetStream = assembled;
          remoteStreamRef.current = targetStream;
        }

        if (event.track.kind === 'video') {
          setRemoteHasVideo(true);
          event.track.onunmute = () => {
            console.log('[WebRTC] Track video remote unmute.');
            setRemoteHasVideo(true);
            attachRemoteStreamToElement(targetStream);
          };
          event.track.onended = () => setRemoteHasVideo(false);
        }
        if (event.track.kind === 'audio') {
          setRemoteHasAudio(true);
          event.track.onunmute = () => {
            console.log('[WebRTC] Track audio remote unmute.');
            setRemoteHasAudio(true);
            attachRemoteStreamToElement(targetStream);
          };
          event.track.onended = () => setRemoteHasAudio(false);
        }

        setRemoteConnected(true);
        setConnectionError('');
        attachRemoteStreamToElement(targetStream);
      };

      pc.onicecandidate = (event) => {
        if (event.candidate && wsRef.current?.readyState === WebSocket.OPEN) {
          console.log('[WebRTC] ICE candidate dikirim:', event.candidate.type || 'candidate');
          wsRef.current.send(
            JSON.stringify({
              type: 'webrtc:ice',
              candidate: event.candidate.toJSON(),
            })
          );
        }
      };

      pc.onsignalingstatechange = () => {
        console.log('[WebRTC] onsignalingstatechange:', pc.signalingState);
      };

      pc.onicegatheringstatechange = () => {
        console.log('[WebRTC] onicegatheringstatechange:', pc.iceGatheringState);
      };

      pc.oniceconnectionstatechange = () => {
        const iceState = pc.iceConnectionState;
        console.log('[WebRTC] oniceconnectionstatechange:', iceState);

        if (iceState === 'connected' || iceState === 'completed') {
          clearDisconnectTimer();
          setConnectionState('connected');
          setConnectionError('');
          setRemoteConnected(true);
        } else if (iceState === 'checking') {
          clearDisconnectTimer();
          setConnectionState('connecting');
        } else if (iceState === 'disconnected') {
          setConnectionState('connecting');
          clearDisconnectTimer();
          disconnectTimerRef.current = window.setTimeout(() => {
            if (!pcRef.current || pcRef.current !== pc || !inCallRef.current) return;
            if (pc.iceConnectionState === 'disconnected') {
              console.warn('[WebRTC] Status disconnected melewati batas waktu, ditandai gagal.');
              setConnectionState('failed');
              setConnectionError(
                'Koneksi media terputus sementara (>4 detik). Silakan tekan Sambung Ulang.'
              );
            }
          }, DISCONNECT_GRACE_MS);
        } else if (iceState === 'failed') {
          clearDisconnectTimer();
          if (!iceRestartAttemptedRef.current) {
            iceRestartAttemptedRef.current = true;
            console.warn('[WebRTC] ICE connection failed — mencoba pc.restartIce() satu kali.');
            setConnectionState('connecting');
            try {
              pc.restartIce();
              if (role === 'client') {
                void sendCallerOffer(true);
              } else if (wsRef.current?.readyState === WebSocket.OPEN) {
                wsRef.current.send(JSON.stringify({ type: 'webrtc:request-ice-restart' }));
              }
            } catch (err) {
              console.error('[WebRTC] restartIce gagal dijalankan:', err);
              setConnectionState('failed');
              setConnectionError(
                'Koneksi peer-to-peer gagal (ICE failed). Periksa jaringan atau konfigurasi TURN server.'
              );
            }
          } else {
            console.error('[WebRTC] ICE tetap gagal setelah restartIce.');
            setConnectionState('failed');
            setConnectionError(
              'Koneksi video & audio gagal terhubung setelah mencoba restart ICE. Periksa jaringan/firewall atau aktifkan TURN server.'
            );
          }
        }
      };

      pc.onconnectionstatechange = () => {
        const connState = pc.connectionState;
        console.log('[WebRTC] onconnectionstatechange:', connState);

        if (connState === 'connected') {
          clearDisconnectTimer();
          setConnectionState('connected');
          setConnectionError('');
          setRemoteConnected(true);
        } else if (connState === 'connecting' || connState === 'new') {
          setConnectionState('connecting');
        } else if (connState === 'failed') {
          if (iceRestartAttemptedRef.current) {
            setConnectionState('failed');
            setConnectionError(
              'Koneksi WebRTC gagal terbentuk. Silakan klik Sambung Ulang atau periksa koneksi jaringan.'
            );
          }
        }
      };

      return pc;
    },
    [
      attachRemoteStreamToElement,
      clearDisconnectTimer,
      closePeerConnection,
      role,
      roomId,
      sendCallerOffer,
    ]
  );

  const teardownCall = useCallback(() => {
    console.log('[WebRTC] Mengakhiri panggilan & membersihkan media/signaling.');
    pendingJoinCallRef.current = null;
    inCallRef.current = false;
    callSessionIdRef.current = '';

    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'webrtc:leave-call' }));
    }

    localStreamRef.current?.getTracks().forEach((track) => track.stop());
    localStreamRef.current = null;

    closePeerConnection();

    if (remoteStreamRef.current) {
      remoteStreamRef.current.getTracks().forEach((t) => t.stop());
      remoteStreamRef.current = null;
    }

    attachLocalStreamToElement(null);
    attachRemoteStreamToElement(null);

    setInCall(false);
    setRemoteConnected(false);
    setRemoteHasVideo(false);
    setRemoteHasAudio(false);
    setAudioBlocked(false);
    setConnectionState('idle');
    setConnectionError('');
  }, [attachLocalStreamToElement, attachRemoteStreamToElement, closePeerConnection]);

  // Kelola koneksi WebSocket untuk presence, chat, dan WebRTC signaling
  useEffect(() => {
    if (!enabled || !roomId) {
      setOnlinePeers([]);
      return;
    }

    let disposed = false;
    let reconnectTimer: number | null = null;
    let pingTimer: number | null = null;

    const connectWs = () => {
      if (disposed) return;

      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${proto}//${window.location.host}/ws`);
      wsRef.current = ws;

      ws.onopen = () => {
        if (disposed) {
          ws.close();
          return;
        }

        ws.send(
          JSON.stringify({
            type: 'join',
            roomId,
            peerId: peerIdRef.current,
            role,
            name: displayName,
            camActive: camActiveRef.current,
            micActive: micActiveRef.current,
            roleLabel:
              roleLabelRef.current ||
              (role === 'consultant' ? 'Konsultan Founder' : 'Pengguna UMKM'),
          })
        );

        const queued = pendingJoinCallRef.current;
        if (queued) {
          pendingJoinCallRef.current = null;
          ws.send(
            JSON.stringify({
              type: 'webrtc:join-call',
              camActive: queued.camActive,
              micActive: queued.micActive,
              callSessionId: queued.callSessionId,
            })
          );
          if (role === 'client') {
            void sendCallerOffer(false);
          }
        } else if (inCallRef.current) {
          ws.send(
            JSON.stringify({
              type: 'webrtc:join-call',
              camActive: camActiveRef.current,
              micActive: micActiveRef.current,
              callSessionId: callSessionIdRef.current || peerIdRef.current,
            })
          );
          if (role === 'client' && !offerCreatedRef.current) {
            void sendCallerOffer(false);
          }
        }

        pingTimer = window.setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'ping' }));
          }
        }, 20000);
      };

      ws.onmessage = (event) => {
        let data: Record<string, unknown>;
        try {
          data = JSON.parse(event.data) as Record<string, unknown>;
        } catch {
          return;
        }

        if (data.type === 'pong') return;

        if (data.type === 'room:presence') {
          setOnlinePeers(Array.isArray(data.peers) ? (data.peers as LiveRoomPeer[]) : []);
          return;
        }

        if (data.type === 'chat:message' && data.message) {
          const incomingMsg = data.message as ConsultMessage;
          setMessages((prev) =>
            prev.some((m) => m.id === incomingMsg.id) ? prev : [...prev, incomingMsg]
          );
          return;
        }

        if (data.type === 'room:access-denied') {
          const reason = String(data.reason || 'Akses konsultasi ditolak.');
          if (inCallRef.current) {
            teardownCall();
          }
          onAccessDeniedRef.current?.(reason);
          return;
        }

        if (data.type === 'appointment:updated' && data.appointment) {
          onAppointmentUpdatedRef.current?.(data.appointment as Appointment);
          return;
        }

        // Serialisasi seluruh transisi SDP/ICE WebRTC agar bebas race condition
        signalingQueueRef.current = signalingQueueRef.current
          .then(async () => {
            if (disposed || wsRef.current !== ws) return;

            // Abaikan sinyal yang berasal dari diri sendiri
            if (data.fromPeerId && data.fromPeerId === peerIdRef.current) return;

            if (data.type === 'webrtc:peer-joined') {
              console.log('[WebRTC] Peer bergabung ke panggilan:', data.name, data.role);
              if (!inCallRef.current || !localStreamRef.current) return;
              setConnectionState((prev) => (prev === 'connected' ? prev : 'connecting'));

              // Caller ('client') mengirim offer jika belum ada offer aktif pada sesi PC ini
              if (role === 'client' && pcRef.current && !offerCreatedRef.current) {
                await sendCallerOffer(false);
              }
              return;
            }

            if (data.type === 'webrtc:request-ice-restart') {
              if (role === 'client' && inCallRef.current && pcRef.current) {
                console.log('[WebRTC] Menerima permintaan ICE restart dari Konsultan.');
                await sendCallerOffer(true);
              }
              return;
            }

            if (data.type === 'webrtc:offer' && data.sdp) {
              // Hanya Callee ('consultant') yang menerima offer dari Caller ('client')
              if (role !== 'consultant') {
                console.warn('[WebRTC] Mengabaikan offer masuk karena role saat ini adalah caller.');
                return;
              }
              if (data.fromRole && data.fromRole !== 'client') {
                console.warn('[WebRTC] Mengabaikan offer dari role tidak valid:', data.fromRole);
                return;
              }
              if (!inCallRef.current || !localStreamRef.current) {
                console.log('[WebRTC] Offer diterima sebelum masuk call, menunggu join-call.');
                return;
              }

              let pc = pcRef.current;
              if (!pc || pc.signalingState === 'closed') {
                pc = createSessionPeerConnection(localStreamRef.current);
              }

              console.log('[WebRTC] Offer diterima oleh Callee (consultant).');
              setConnectionState('connecting');
              setConnectionError('');

              await pc.setRemoteDescription(
                new RTCSessionDescription(data.sdp as RTCSessionDescriptionInit)
              );
              await flushPendingIce(pc);

              const answer = await pc.createAnswer();
              await pc.setLocalDescription(answer);
              console.log('[WebRTC] Answer dibuat & dikirim oleh Callee (consultant).');
              ws.send(JSON.stringify({ type: 'webrtc:answer', sdp: pc.localDescription }));
              return;
            }

            if (data.type === 'webrtc:answer' && data.sdp) {
              // Hanya Caller ('client') yang menerima answer dari Callee ('consultant')
              if (role !== 'client') {
                console.warn('[WebRTC] Mengabaikan answer masuk karena role saat ini adalah callee.');
                return;
              }
              if (data.fromRole && data.fromRole !== 'consultant') {
                console.warn('[WebRTC] Mengabaikan answer dari role tidak valid:', data.fromRole);
                return;
              }

              const pc = pcRef.current;
              if (!pc) return;

              console.log('[WebRTC] Answer diterima oleh Caller (client).');
              if (pc.signalingState === 'have-local-offer') {
                await pc.setRemoteDescription(
                  new RTCSessionDescription(data.sdp as RTCSessionDescriptionInit)
                );
                await flushPendingIce(pc);
              } else {
                console.log(
                  '[WebRTC] Answer dilewati karena signalingState:',
                  pc.signalingState
                );
              }
              return;
            }

            if (data.type === 'webrtc:ice' && data.candidate) {
              if (data.fromRole && data.fromRole === role) return;
              const candidate = data.candidate as RTCIceCandidateInit;
              const pc = pcRef.current;
              console.log('[WebRTC] ICE candidate diterima dari:', data.fromRole || 'peer');

              if (pc && pc.remoteDescription && pc.remoteDescription.type) {
                try {
                  await pc.addIceCandidate(new RTCIceCandidate(candidate));
                  console.log('[WebRTC] ICE candidate langsung ditambahkan.');
                } catch (err) {
                  console.warn('[WebRTC] Gagal menambahkan ICE candidate:', err);
                }
              } else {
                console.log(
                  '[WebRTC] remoteDescription belum terpasang — ICE candidate dimasukkan ke antrean.'
                );
                pendingIceRef.current.push(candidate);
              }
              return;
            }

            if (data.type === 'webrtc:peer-left') {
              console.log('[WebRTC] Lawan bicara meninggalkan panggilan.');
              clearDisconnectTimer();
              setRemoteConnected(false);
              setRemoteHasVideo(false);
              setRemoteHasAudio(false);
              setConnectionError('');
              if (remoteStreamRef.current) {
                remoteStreamRef.current.getTracks().forEach((t) => t.stop());
                remoteStreamRef.current = null;
              }
              attachRemoteStreamToElement(null);

              // Reset RTCPeerConnection bersih agar siap menerima sesi baru saat lawan masuk kembali
              if (inCallRef.current && localStreamRef.current) {
                createSessionPeerConnection(localStreamRef.current);
                setConnectionState('connecting');
                if (role === 'client') {
                  await sendCallerOffer(false);
                }
              } else {
                setConnectionState('idle');
              }
            }
          })
          .catch((err) => {
            console.error('[WebRTC] Kesalahan pada alur signaling:', err);
          });
      };

      ws.onclose = () => {
        if (pingTimer !== null) {
          window.clearInterval(pingTimer);
          pingTimer = null;
        }
        if (wsRef.current === ws) {
          wsRef.current = null;
        }
        if (!disposed) {
          reconnectTimer = window.setTimeout(connectWs, 1500);
        }
      };
    };

    connectWs();

    return () => {
      disposed = true;
      if (reconnectTimer !== null) {
        window.clearTimeout(reconnectTimer);
      }
      if (pingTimer !== null) {
        window.clearInterval(pingTimer);
      }
      teardownCall();
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [
    enabled,
    roomId,
    role,
    displayName,
    teardownCall,
    flushPendingIce,
    attachRemoteStreamToElement,
    createSessionPeerConnection,
    sendCallerOffer,
    clearDisconnectTimer,
  ]);

  // Sinkronkan status speaker ke elemen <video> remote secara langsung
  useEffect(() => {
    speakerActiveRef.current = speakerActive;
    const videoEl = remoteVideoElRef.current;
    if (videoEl) {
      videoEl.muted = !speakerActive;
      videoEl.volume = speakerActive ? 1 : 0;
    }
  }, [speakerActive]);

  // Sinkronkan perubahan roleLabel tanpa memutus WebSocket
  useEffect(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN && roleLabel) {
      wsRef.current.send(
        JSON.stringify({
          type: 'webrtc:media-state',
          roleLabel,
        })
      );
    }
  }, [roleLabel]);

  const reversedPeers = [...onlinePeers].reverse();

  const remotePeerInCall =
    reversedPeers.find(
      (p) => p.peerId !== peerIdRef.current && p.role !== role && p.inCall
    ) || reversedPeers.find((p) => p.peerId !== peerIdRef.current && p.inCall);

  const remotePeer =
    remotePeerInCall ||
    reversedPeers.find((p) => p.peerId !== peerIdRef.current && p.role !== role) ||
    reversedPeers.find((p) => p.peerId !== peerIdRef.current);

  const startCallWithStream = useCallback(
    async (stream: MediaStream, choices: { camera: boolean; microphone: boolean }) => {
      const sessionId =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `call-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      callSessionIdRef.current = sessionId;
      localStreamRef.current = stream;
      attachLocalStreamToElement(stream);

      const finalCam = choices.camera && stream.getVideoTracks().length > 0;
      const finalMic = choices.microphone && stream.getAudioTracks().length > 0;

      // 1. Buat RTCPeerConnection 1x per sesi & addTrack semua track lokal SEBELUM createOffer/createAnswer
      createSessionPeerConnection(stream);

      inCallRef.current = true;
      camActiveRef.current = finalCam;
      micActiveRef.current = finalMic;

      setInCall(true);
      setCamActive(finalCam);
      setMicActive(finalMic);
      setConnectionState('connecting');
      setConnectionError('');

      const ws = wsRef.current;
      if (ws?.readyState === WebSocket.OPEN) {
        ws.send(
          JSON.stringify({
            type: 'webrtc:join-call',
            camActive: finalCam,
            micActive: finalMic,
            callSessionId: sessionId,
          })
        );
        // 2. Caller (User / 'client') langsung membuat offer jika berperan sebagai caller
        if (role === 'client') {
          await sendCallerOffer(false);
        }
      } else {
        pendingJoinCallRef.current = {
          camActive: finalCam,
          micActive: finalMic,
          callSessionId: sessionId,
        };
      }
    },
    [attachLocalStreamToElement, createSessionPeerConnection, role, sendCallerOffer]
  );

  const reconnectCall = useCallback(() => {
    if (!inCallRef.current || !localStreamRef.current) return;
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;

    setConnectionState('connecting');
    setConnectionError('');
    createSessionPeerConnection(localStreamRef.current);

    if (role === 'client') {
      void sendCallerOffer(true);
    } else {
      ws.send(JSON.stringify({ type: 'webrtc:request-offer' }));
      ws.send(JSON.stringify({ type: 'webrtc:request-ice-restart' }));
    }
  }, [createSessionPeerConnection, role, sendCallerOffer]);

  const sendChatMessage = useCallback((text: string) => {
    const clean = text.trim();
    if (!clean || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      return false;
    }
    wsRef.current.send(JSON.stringify({ type: 'chat:send', text: clean }));
    return true;
  }, []);

  const toggleCam = useCallback(() => {
    setCamActive((prev) => {
      const next = !prev;
      camActiveRef.current = next;
      localStreamRef.current?.getVideoTracks().forEach((t) => {
        t.enabled = next;
      });
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: 'webrtc:media-state', camActive: next }));
      }
      return next;
    });
  }, []);

  const toggleMic = useCallback(() => {
    setMicActive((prev) => {
      const next = !prev;
      micActiveRef.current = next;
      localStreamRef.current?.getAudioTracks().forEach((t) => {
        t.enabled = next;
      });
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: 'webrtc:media-state', micActive: next }));
      }
      return next;
    });
  }, []);

  const toggleSpeaker = useCallback(() => {
    setSpeakerActive((prev) => {
      const next = !prev;
      speakerActiveRef.current = next;
      const videoEl = remoteVideoElRef.current;
      if (videoEl) {
        videoEl.muted = !next;
        videoEl.volume = next ? 1 : 0;
        if (next) {
          videoEl
            .play()
            .then(() => setAudioBlocked(false))
            .catch(() => setAudioBlocked(true));
        }
      }
      return next;
    });
  }, []);

  const uiStatus: UiCallStatus =
    connectionState === 'connected' || connectionState === 'completed' || remoteConnected
      ? 'connected'
      : connectionState === 'failed'
      ? 'failed'
      : inCall || connectionState === 'connecting'
      ? 'connecting'
      : 'idle';

  return {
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
  };
}
