import { useEffect, useRef, useCallback, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Message } from '@stack-trace/contracts';
import { apiClient } from '@/api/client';

interface RealtimeEvent {
  type: 'message.created' | 'message.acknowledged' | 'message.read' | 'message.deleted' | 'conversation.updated';
  payload: any;
  conversation_id: string;
  timestamp: string;
}

interface UseRealtimeOptions {
  conversationId: string;
  onMessageCreated?: (message: Message) => void;
  onMessageAcknowledged?: (clientMessageId: string, serverMessage: Message) => void;
  onMessageRead?: (messageIds: string[]) => void;
  onMessageDeleted?: (messageId: string) => void;
  onConversationUpdated?: (conversation: any) => void;
  enabled?: boolean;
}

interface RealtimeState {
  isConnected: boolean;
  isConnecting: boolean;
  error: Error | null;
  reconnectAttempt: number;
}

const WS_BASE_URL = __DEV__
  ? 'ws://localhost:8080/v1/realtime'
  : 'wss://api.stacktrace.app/v1/realtime';

const MAX_RECONNECT_ATTEMPTS = 10;
const BASE_RECONNECT_DELAY = 1000;
const MAX_RECONNECT_DELAY = 30000;

export function useRealtime({
  conversationId,
  onMessageCreated,
  onMessageAcknowledged,
  onMessageRead,
  onMessageDeleted,
  onConversationUpdated,
  enabled = true,
}: UseRealtimeOptions) {
  const { accessToken } = useAuth();
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptRef = useRef(0);
  const messageQueueRef = useRef<RealtimeEvent[]>([]);
  const isMountedRef = useRef(true);
  const shouldReconnectRef = useRef(true);

  const [state, setState] = useState<RealtimeState>({
    isConnected: false,
    isConnecting: false,
    error: null,
    reconnectAttempt: 0,
  });

  const processMessageQueue = useCallback(() => {
    while (messageQueueRef.current.length > 0) {
      const event = messageQueueRef.current.shift();
      if (event) {
        handleEvent(event);
      }
    }
  }, []);

  const handleEvent = useCallback((event: RealtimeEvent) => {
    if (!isMountedRef.current) return;

    switch (event.type) {
      case 'message.created':
        onMessageCreated?.(event.payload);
        break;
      case 'message.acknowledged':
        onMessageAcknowledged?.(event.payload.client_message_id, event.payload.message);
        break;
      case 'message.read':
        onMessageRead?.(event.payload.message_ids);
        break;
      case 'message.deleted':
        onMessageDeleted?.(event.payload.message_id);
        break;
      case 'conversation.updated':
        onConversationUpdated?.(event.payload);
        break;
    }
  }, [onMessageCreated, onMessageAcknowledged, onMessageRead, onMessageDeleted, onConversationUpdated]);

  const connect = useCallback(async () => {
    if (!enabled || !conversationId || !accessToken) return;
    if (wsRef.current?.readyState === WebSocket.OPEN) return;
    if (state.isConnecting) return;

    setState((prev) => ({ ...prev, isConnecting: true, error: null }));

    try {
      const wsUrl = `${WS_BASE_URL}?conversation_id=${conversationId}&token=${encodeURIComponent(accessToken)}`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        if (!isMountedRef.current) {
          ws.close();
          return;
        }
        console.log('[Realtime] Connected');
        reconnectAttemptRef.current = 0;
        setState({
          isConnected: true,
          isConnecting: false,
          error: null,
          reconnectAttempt: 0,
        });
        processMessageQueue();
      };

      ws.onmessage = (event) => {
        try {
          const data: RealtimeEvent = JSON.parse(event.data);
          if (wsRef.current?.readyState === WebSocket.OPEN) {
            handleEvent(data);
          } else {
            messageQueueRef.current.push(data);
          }
        } catch (error) {
          console.error('[Realtime] Failed to parse message:', error);
        }
      };

      ws.onclose = (event) => {
        if (!isMountedRef.current) return;
        console.log('[Realtime] Disconnected:', event.code, event.reason);
        wsRef.current = null;
        setState((prev) => ({ ...prev, isConnected: false, isConnecting: false }));

        if (shouldReconnectRef.current && enabled) {
          scheduleReconnect();
        }
      };

      ws.onerror = (error) => {
        console.error('[Realtime] Error:', error);
        setState((prev) => ({
          ...prev,
          error: error instanceof Error ? error : new Error('WebSocket error'),
        }));
      };
    } catch (error) {
      console.error('[Realtime] Connection failed:', error);
      setState((prev) => ({
        ...prev,
        isConnecting: false,
        error: error instanceof Error ? error : new Error('Connection failed'),
      }));
      scheduleReconnect();
    }
  }, [conversationId, accessToken, enabled, state.isConnecting, handleEvent, processMessageQueue]);

  const scheduleReconnect = useCallback(() => {
    if (reconnectAttemptRef.current >= MAX_RECONNECT_ATTEMPTS) {
      console.error('[Realtime] Max reconnect attempts reached');
      setState((prev) => ({
        ...prev,
        error: new Error('Max reconnection attempts reached'),
      }));
      return;
    }

    const delay = Math.min(
      BASE_RECONNECT_DELAY * Math.pow(2, reconnectAttemptRef.current) + Math.random() * 1000,
      MAX_RECONNECT_DELAY
    );

    reconnectAttemptRef.current += 1;
    setState((prev) => ({ ...prev, reconnectAttempt: reconnectAttemptRef.current }));

    console.log(`[Realtime] Reconnecting in ${delay}ms (attempt ${reconnectAttemptRef.current})`);

    reconnectTimeoutRef.current = setTimeout(() => {
      if (isMountedRef.current && shouldReconnectRef.current) {
        connect();
      }
    }, delay);
  }, [connect]);

  const disconnect = useCallback(() => {
    shouldReconnectRef.current = false;
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    if (wsRef.current) {
      wsRef.current.close(1000, 'Client disconnect');
      wsRef.current = null;
    }
    setState({
      isConnected: false,
      isConnecting: false,
      error: null,
      reconnectAttempt: 0,
    });
  }, []);

  const send = useCallback((data: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data));
      return true;
    }
    return false;
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    shouldReconnectRef.current = enabled;

    if (enabled && conversationId && accessToken) {
      connect();
    }

    return () => {
      isMountedRef.current = false;
      shouldReconnectRef.current = false;
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close(1000, 'Unmount');
      }
    };
  }, [enabled, conversationId, accessToken, connect]);

  return {
    ...state,
    connect,
    disconnect,
    send,
  };
}

export type { RealtimeEvent };