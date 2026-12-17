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

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun.cloudflare.com:3478' },
  ],
  iceCandidatePoolSize: 4,
};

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
  const pendingJoinCallRef = useRef<{ camActive: boolean; micActive: boolean } | null>(null);
  const localVideoElRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoElRef = useRef<HTMLVideoElement | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const signalingQueueRef = useRef<Promise<void>>(Promise.resolve());
  const inCallRef = useRef(false);
  const camActiveRef = useRef(true);
  const micActiveRef = useRef(true);
  const speakerActiveRef = useRef(true);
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

  const remoteVideoRef = useCallback((el: HTMLVideoElement | null) => {
    remoteVideoElRef.current = el;
    if (el && remoteStreamRef.current) {
      if (el.srcObject !== remoteStreamRef.current) {
        el.srcObject = remoteStreamRef.current;
      }
      el.muted = true;
      el.play().catch(() => {});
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
      el.play().catch(() => {});
    }
  }, []);

  const attachRemoteStreamToElements = useCallback((stream: MediaStream | null) => {
    const videoEl = remoteVideoElRef.current;
    if (videoEl) {
      if (videoEl.srcObject !== stream) {
        videoEl.srcObject = stream;
      }
      videoEl.muted = true; // Dedicated audio element carries speaker output
      if (stream) {
        videoEl.play().catch(() => {});
      }
    }

    const audioEl = remoteAudioRef.current;
    if (audioEl) {
      if (audioEl.srcObject !== stream) {
        audioEl.srcObject = stream;
      }
      audioEl.muted = !speakerActiveRef.current;
      audioEl.volume = 1;
      if (stream && stream.getAudioTracks().length > 0) {
        audioEl
          .play()
          .then(() => setAudioBlocked(false))
          .catch(() => {
            setAudioBlocked(true);
          });
      }
    }
  }, []);

  const unlockRemoteAudio = useCallback(() => {
    speakerActiveRef.current = true;
    setSpeakerActive(true);
    const audioEl = remoteAudioRef.current;
    if (audioEl) {
      audioEl.muted = false;
      audioEl.volume = 1;
      audioEl
        .play()
        .then(() => {
          setAudioBlocked(false);
        })
        .catch(() => {});
    }
  }, []);

  const flushPendingIce = useCallback(async (pc: RTCPeerConnection) => {
    if (!pc.remoteDescription) return;
    while (pendingIceRef.current.length > 0) {
      const candidate = pendingIceRef.current.shift();
      if (candidate) {
        await pc.addIceCandidate(new RTCIceCandidate(candidate)).catch(() => {});
      }
    }
  }, []);

  const setupPeerConnection = useCallback(
    (stream: MediaStream) => {
      if (pcRef.current) {
        pcRef.current.onicecandidate = null;
        pcRef.current.ontrack = null;
        pcRef.current.onconnectionstatechange = null;
        pcRef.current.oniceconnectionstatechange = null;
        pcRef.current.close();
        pcRef.current = null;
      }
      pendingIceRef.current = [];

      const pc = new RTCPeerConnection(RTC_CONFIG);
      pcRef.current = pc;

      const remoteStream = new MediaStream();
      remoteStreamRef.current = remoteStream;

      const videoTracks = stream.getVideoTracks();
      const audioTracks = stream.getAudioTracks();

      if (videoTracks.length > 0) {
        videoTracks.forEach((track) => pc.addTrack(track, stream));
      } else if (role === 'consultant') {
        // Consultant (offerer) explicitly opens a recvonly video m-line so user's video still arrives
        pc.addTransceiver('video', { direction: 'recvonly' });
      }

      if (audioTracks.length > 0) {
        audioTracks.forEach((track) => pc.addTrack(track, stream));
      } else if (role === 'consultant') {
        // Consultant (offerer) explicitly opens a recvonly audio m-line so user's audio still arrives
        pc.addTransceiver('audio', { direction: 'recvonly' });
      }

      pc.ontrack = (event) => {
        const targetStream = remoteStreamRef.current ?? new MediaStream();
        remoteStreamRef.current = targetStream;

        if (event.streams && event.streams[0]) {
          event.streams[0].getTracks().forEach((t) => {
            if (!targetStream.getTracks().some((existing) => existing.id === t.id)) {
              targetStream.addTrack(t);
            }
          });
        } else if (
          !targetStream.getTracks().some((existing) => existing.id === event.track.id)
        ) {
          targetStream.addTrack(event.track);
        }

        if (event.track.kind === 'video') {
          setRemoteHasVideo(true);
          event.track.onunmute = () => {
            setRemoteHasVideo(true);
            attachRemoteStreamToElements(targetStream);
          };
          event.track.onended = () => setRemoteHasVideo(false);
        }
        if (event.track.kind === 'audio') {
          setRemoteHasAudio(true);
          event.track.onunmute = () => {
            setRemoteHasAudio(true);
            attachRemoteStreamToElements(targetStream);
          };
          event.track.onended = () => setRemoteHasAudio(false);
        }

        setRemoteConnected(true);
        attachRemoteStreamToElements(targetStream);
      };

      pc.onicecandidate = (event) => {
        if (event.candidate && wsRef.current?.readyState === WebSocket.OPEN) {
          wsRef.current.send(
            JSON.stringify({
              type: 'webrtc:ice',
              candidate: event.candidate.toJSON(),
            })
          );
        }
      };

      const syncConnectionStatus = () => {
        const state = pc.connectionState || pc.iceConnectionState;
        setConnectionState(state);
        if (
          pc.connectionState === 'connected' ||
          pc.iceConnectionState === 'connected' ||
          pc.iceConnectionState === 'completed'
        ) {
          setRemoteConnected(true);
        } else if (
          pc.connectionState === 'disconnected' ||
          pc.connectionState === 'failed' ||
          pc.connectionState === 'closed'
        ) {
          setRemoteConnected(false);
        }
      };

      pc.onconnectionstatechange = syncConnectionStatus;
      pc.oniceconnectionstatechange = syncConnectionStatus;

      return pc;
    },
    [attachRemoteStreamToElements, role]
  );

  const sendConsultantOffer = useCallback(
    async (ws: WebSocket, forceRebuild = false) => {
      const stream = localStreamRef.current;
      if (!stream || !inCallRef.current || ws.readyState !== WebSocket.OPEN) return;

      let pc = pcRef.current;
      if (
        !pc ||
        forceRebuild ||
        pc.signalingState !== 'stable' ||
        pc.connectionState === 'failed' ||
        pc.connectionState === 'closed' ||
        pc.iceConnectionState === 'failed'
      ) {
        pc = setupPeerConnection(stream);
      }

      setConnectionState('connecting');
      const offer = await pc.createOffer({ iceRestart: forceRebuild });
      await pc.setLocalDescription(offer);
      ws.send(JSON.stringify({ type: 'webrtc:offer', sdp: pc.localDescription }));
    },
    [setupPeerConnection]
  );

  const teardownCall = useCallback(() => {
    pendingJoinCallRef.current = null;
    inCallRef.current = false;
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'webrtc:leave-call' }));
    }
    localStreamRef.current?.getTracks().forEach((track) => track.stop());
    localStreamRef.current = null;
    if (pcRef.current) {
      pcRef.current.onicecandidate = null;
      pcRef.current.ontrack = null;
      pcRef.current.onconnectionstatechange = null;
      pcRef.current.oniceconnectionstatechange = null;
      pcRef.current.close();
      pcRef.current = null;
    }
    pendingIceRef.current = [];
    remoteStreamRef.current = null;
    attachLocalStreamToElement(null);
    attachRemoteStreamToElements(null);
    setInCall(false);
    setRemoteConnected(false);
    setRemoteHasVideo(false);
    setRemoteHasAudio(false);
    setAudioBlocked(false);
    setConnectionState('idle');
  }, [attachLocalStreamToElement, attachRemoteStreamToElements]);

  // Manage WebSocket connection for room presence, chat, and WebRTC signaling (with keepalive & auto-reconnect)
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
            })
          );
        } else if (inCallRef.current) {
          // Recover active call membership seamlessly after a WS reconnect
          ws.send(
            JSON.stringify({
              type: 'webrtc:join-call',
              camActive: camActiveRef.current,
              micActive: micActiveRef.current,
            })
          );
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
          onAccessDeniedRef.current?.(String(data.reason || 'Akses konsultasi ditolak.'));
          return;
        }

        if (data.type === 'appointment:updated' && data.appointment) {
          onAppointmentUpdatedRef.current?.(data.appointment as Appointment);
          return;
        }

        // Serialize all WebRTC SDP/ICE transitions to prevent concurrent signaling races
        signalingQueueRef.current = signalingQueueRef.current
          .then(async () => {
            if (disposed || wsRef.current !== ws) return;

            if (data.type === 'webrtc:peer-joined') {
              if (!inCallRef.current || !localStreamRef.current) return;

              if (role === 'consultant') {
                // Consultant is the deterministic offer initiator
                await sendConsultantOffer(ws, true);
              } else {
                // Client resets stale closed/failed PC if needed and waits for Consultant's offer
                const pc = pcRef.current;
                if (!pc || pc.connectionState === 'failed' || pc.connectionState === 'closed') {
                  setupPeerConnection(localStreamRef.current);
                }
                setConnectionState('connecting');
              }
              return;
            }

            if (data.type === 'webrtc:request-offer') {
              if (role === 'consultant' && inCallRef.current && localStreamRef.current) {
                await sendConsultantOffer(ws, true);
              }
              return;
            }

            if (data.type === 'webrtc:offer' && data.sdp) {
              if (!inCallRef.current || !localStreamRef.current) return;
              // Rebuild clean answerer PC when receiving a fresh offer if current PC isn't cleanly stable
              let pc = pcRef.current;
              if (
                !pc ||
                pc.connectionState === 'failed' ||
                pc.connectionState === 'closed' ||
                pc.signalingState !== 'stable'
              ) {
                pc = setupPeerConnection(localStreamRef.current);
              }

              setConnectionState('connecting');
              await pc.setRemoteDescription(
                new RTCSessionDescription(data.sdp as RTCSessionDescriptionInit)
              );
              await flushPendingIce(pc);
              const answer = await pc.createAnswer();
              await pc.setLocalDescription(answer);
              ws.send(JSON.stringify({ type: 'webrtc:answer', sdp: pc.localDescription }));
              return;
            }

            if (data.type === 'webrtc:answer' && data.sdp) {
              const pc = pcRef.current;
              if (!pc) return;
              if (pc.signalingState === 'have-local-offer') {
                await pc.setRemoteDescription(
                  new RTCSessionDescription(data.sdp as RTCSessionDescriptionInit)
                );
                await flushPendingIce(pc);
              }
              return;
            }

            if (data.type === 'webrtc:ice' && data.candidate) {
              const candidate = data.candidate as RTCIceCandidateInit;
              const pc = pcRef.current;
              if (pc && pc.remoteDescription) {
                await pc.addIceCandidate(new RTCIceCandidate(candidate)).catch(() => {});
              } else {
                pendingIceRef.current.push(candidate);
              }
              return;
            }

            if (data.type === 'webrtc:peer-left') {
              setRemoteConnected(false);
              setRemoteHasVideo(false);
              setRemoteHasAudio(false);
              setConnectionState('waiting');
              if (remoteStreamRef.current) {
                remoteStreamRef.current.getTracks().forEach((t) => t.stop());
                remoteStreamRef.current = null;
              }
              attachRemoteStreamToElements(null);
            }
          })
          .catch(() => {
            // Keep signaling queue alive even if a single transient SDP/ICE step errors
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
    attachRemoteStreamToElements,
    setupPeerConnection,
    sendConsultantOffer,
  ]);

  // Keep speaker mute state synced to audio element without restarting WebSocket
  useEffect(() => {
    speakerActiveRef.current = speakerActive;
    if (remoteAudioRef.current) {
      remoteAudioRef.current.muted = !speakerActive;
    }
  }, [speakerActive]);

  // Sync role label without reconnecting WS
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

  const remotePeer =
    onlinePeers.find((p) => p.peerId !== peerIdRef.current && p.role !== role) ||
    onlinePeers.find((p) => p.peerId !== peerIdRef.current);

  const remotePeerInCall =
    onlinePeers.find(
      (p) => p.peerId !== peerIdRef.current && p.role !== role && p.inCall
    ) || onlinePeers.find((p) => p.peerId !== peerIdRef.current && p.inCall);

  // Client safety net: if both sides are inCall but WebRTC hasn't connected yet, nudge consultant for an offer
  useEffect(() => {
    if (
      role !== 'client' ||
      !inCall ||
      !remotePeerInCall ||
      remoteConnected ||
      connectionState === 'connected'
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      const pc = pcRef.current;
      if (
        wsRef.current?.readyState === WebSocket.OPEN &&
        (!pc || !pc.remoteDescription || pc.connectionState === 'failed')
      ) {
        wsRef.current.send(JSON.stringify({ type: 'webrtc:request-offer' }));
      }
    }, 2200);

    return () => window.clearInterval(timer);
  }, [role, inCall, remotePeerInCall, remoteConnected, connectionState]);

  const startCallWithStream = useCallback(
    async (stream: MediaStream, choices: { camera: boolean; microphone: boolean }) => {
      localStreamRef.current = stream;
      attachLocalStreamToElement(stream);
      setupPeerConnection(stream);

      const finalCam = choices.camera && stream.getVideoTracks().length > 0;
      const finalMic = choices.microphone && stream.getAudioTracks().length > 0;

      inCallRef.current = true;
      camActiveRef.current = finalCam;
      micActiveRef.current = finalMic;

      setInCall(true);
      setCamActive(finalCam);
      setMicActive(finalMic);
      setConnectionState('waiting');

      // Broadcast join; server notifies both peers (including if partner is already inCall)
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: 'webrtc:join-call',
            camActive: finalCam,
            micActive: finalMic,
          })
        );
      } else {
        pendingJoinCallRef.current = { camActive: finalCam, micActive: finalMic };
      }
    },
    [attachLocalStreamToElement, setupPeerConnection]
  );

  const reconnectCall = useCallback(() => {
    if (!inCallRef.current || !localStreamRef.current) return;
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;

    if (role === 'consultant') {
      void sendConsultantOffer(ws, true);
    } else {
      setupPeerConnection(localStreamRef.current);
      setConnectionState('connecting');
      ws.send(JSON.stringify({ type: 'webrtc:request-offer' }));
    }
  }, [role, sendConsultantOffer, setupPeerConnection]);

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
      if (remoteAudioRef.current) {
        remoteAudioRef.current.muted = !next;
        if (next) {
          remoteAudioRef.current.play().catch(() => {});
        }
      }
      return next;
    });
  }, []);

  return {
    localVideoRef,
    remoteVideoRef,
    remoteAudioRef,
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
