import { useEffect, useRef } from 'react';
import type { Appointment, BookkeepingAdjustments, Transaction, UserProfile } from '../types';

interface UseGlobalSyncOptions {
  token: string | null;
  onUserUpdated: (user: UserProfile) => void;
  onFullTransactionsSync: (transactions: Transaction[]) => void;
  onTransactionCreated: (tx: Transaction) => void;
  onTransactionUpdated?: (tx: Transaction) => void;
  onTransactionDeleted: (id: string) => void;
  onAdjustmentsUpdated?: (adjustments: BookkeepingAdjustments) => void;
  onAppointmentEvent?: (appointment: Appointment) => void;
  onSessionInvalid?: () => void;
}

function getOrCreateDeviceId(): string {
  try {
    const existing = localStorage.getItem('cuanrapi_device_id');
    if (existing) return existing;
    const created = `dev-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem('cuanrapi_device_id', created);
    return created;
  } catch {
    return `dev-${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function useGlobalSync({
  token,
  onUserUpdated,
  onFullTransactionsSync,
  onTransactionCreated,
  onTransactionUpdated,
  onTransactionDeleted,
  onAdjustmentsUpdated,
  onAppointmentEvent,
  onSessionInvalid,
}: UseGlobalSyncOptions) {
  const callbacksRef = useRef({
    onUserUpdated,
    onFullTransactionsSync,
    onTransactionCreated,
    onTransactionUpdated,
    onTransactionDeleted,
    onAdjustmentsUpdated,
    onAppointmentEvent,
    onSessionInvalid,
  });
  callbacksRef.current = {
    onUserUpdated,
    onFullTransactionsSync,
    onTransactionCreated,
    onTransactionUpdated,
    onTransactionDeleted,
    onAdjustmentsUpdated,
    onAppointmentEvent,
    onSessionInvalid,
  };

  useEffect(() => {
    if (!token) return;

    let disposed = false;
    let ws: WebSocket | null = null;
    let reconnectTimer: number | null = null;
    let pingTimer: number | null = null;
    const deviceId = getOrCreateDeviceId();

    const syncFromHttp = () => {
      if (disposed) return;
      fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((r) => (r.status === 401 ? Promise.reject('unauthorized') : r.ok ? r.json() : null))
        .then((data) => {
          if (!disposed && data?.user) {
            callbacksRef.current.onUserUpdated(data.user as UserProfile);
            return Promise.all([
              fetch('/api/transactions', {
                headers: { Authorization: `Bearer ${token}` },
              }).then((tr) => (tr.ok ? tr.json() : null)),
              fetch('/api/bookkeeping/adjustments', {
                headers: { Authorization: `Bearer ${token}` },
              }).then((ar) => (ar.ok ? ar.json() : null)),
            ]).then(([txData, adjData]) => {
              if (!disposed && txData && Array.isArray(txData.transactions)) {
                callbacksRef.current.onFullTransactionsSync(txData.transactions as Transaction[]);
              }
              if (!disposed && adjData?.adjustments) {
                callbacksRef.current.onAdjustmentsUpdated?.(
                  adjData.adjustments as BookkeepingAdjustments
                );
              }
            });
          }
        })
        .catch((err) => {
          if (err === 'unauthorized' && !disposed) {
            callbacksRef.current.onSessionInvalid?.();
          }
        });
    };

    const connect = () => {
      if (disposed) return;
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const socket = new WebSocket(`${proto}//${window.location.host}/ws`);
      ws = socket;

      socket.onopen = () => {
        if (disposed) {
          socket.close();
          return;
        }
        socket.send(
          JSON.stringify({
            type: 'session:subscribe',
            token,
            deviceId,
            deviceLabel: navigator.userAgent.slice(0, 48),
          })
        );
        pingTimer = window.setInterval(() => {
          if (socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ type: 'ping' }));
          }
        }, 20000);
      };

      socket.onmessage = (event) => {
        let data: Record<string, unknown>;
        try {
          data = JSON.parse(event.data) as Record<string, unknown>;
        } catch {
          return;
        }

        if (data.type === 'pong') return;

        if (data.type === 'sync:unauthorized') {
          callbacksRef.current.onSessionInvalid?.();
          return;
        }

        if (data.type === 'sync:state') {
          if (data.user) {
            callbacksRef.current.onUserUpdated(data.user as UserProfile);
          }
          if (Array.isArray(data.transactions)) {
            callbacksRef.current.onFullTransactionsSync(data.transactions as Transaction[]);
          }
          if (data.adjustments) {
            callbacksRef.current.onAdjustmentsUpdated?.(
              data.adjustments as BookkeepingAdjustments
            );
          }
          return;
        }

        if (data.type === 'sync:user-updated' && data.user) {
          callbacksRef.current.onUserUpdated(data.user as UserProfile);
          return;
        }

        if (data.type === 'sync:tx-created' && data.transaction) {
          callbacksRef.current.onTransactionCreated(data.transaction as Transaction);
          return;
        }

        if (data.type === 'sync:tx-updated' && data.transaction) {
          callbacksRef.current.onTransactionUpdated?.(data.transaction as Transaction);
          return;
        }

        if (data.type === 'sync:tx-deleted' && typeof data.transactionId === 'string') {
          callbacksRef.current.onTransactionDeleted(data.transactionId);
          return;
        }

        if (data.type === 'sync:adjustments-updated' && data.adjustments) {
          callbacksRef.current.onAdjustmentsUpdated?.(
            data.adjustments as BookkeepingAdjustments
          );
          return;
        }

        if (data.type === 'appointment:updated' && data.appointment) {
          callbacksRef.current.onAppointmentEvent?.(data.appointment as Appointment);
        }
      };

      socket.onclose = () => {
        if (pingTimer !== null) {
          window.clearInterval(pingTimer);
          pingTimer = null;
        }
        if (ws === socket) ws = null;
        if (!disposed) {
          reconnectTimer = window.setTimeout(connect, 1800);
        }
      };
    };

    connect();

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        syncFromHttp();
        if (!ws || ws.readyState === WebSocket.CLOSED) {
          connect();
        }
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      disposed = true;
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      if (reconnectTimer !== null) window.clearTimeout(reconnectTimer);
      if (pingTimer !== null) window.clearInterval(pingTimer);
      if (ws) {
        ws.onclose = null;
        ws.close();
        ws = null;
      }
    };
  }, [token]);
}
