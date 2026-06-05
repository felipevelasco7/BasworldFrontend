"use client";

import { useEffect, useRef, useCallback } from "react";
import { toast } from "sonner";

export interface WebSocketMessage<T = any> {
  eventType: "CREATE" | "UPDATE" | "DELETE" | "REFRESH_ALL";
  entityType: string;
  data: T;
  timestamp: string;
}

export type WebSocketHandler<T = any> = (message: WebSocketMessage<T>) => void;

interface UseWebSocketOptions {
  entityTypes: string | string[];
  onMessage: WebSocketHandler;
  onConnect?: () => void;
  onDisconnect?: () => void;
  debug?: boolean;
}

interface StompClient {
  activate(): void;
  deactivate(): void;
  subscribe(destination: string, callback: (message: any) => void): any;
  connected: boolean;
}

/**
 * Custom hook for WebSocket real-time updates using SockJS + STOMP
 *
 * Usage:
 * useWebSocket({
 *   entityTypes: 'PRODUCT',
 *   onMessage: (msg) => refetch(),
 *   debug: true
 * });
 */
export function useWebSocket(options: UseWebSocketOptions) {
  const { entityTypes, onMessage, onConnect, onDisconnect, debug = false } = options;

  const clientRef = useRef<StompClient | null>(null);
  const subscriptionsRef = useRef<Map<string, any>>(new Map());
  const isMountedRef = useRef(true);
  const isConnectingRef = useRef(false);
  const connectionReadyRef = useRef(false);
  const pendingSubscriptionsRef = useRef<string[]>([]);

  const log = useCallback(
    (message: string, data?: any) => {
      if (debug) {
        console.log(`[WebSocket] ${message}`, data);
      }
    },
    [debug],
  );

  const subscribeToTypes = useCallback(
    (types: string[], client: StompClient) => {
      for (const entityType of types) {
        if (subscriptionsRef.current.has(entityType)) {
          log(`Already subscribed to ${entityType}`);
          continue;
        }

        try {
          const subscription = client.subscribe(`/topic/${entityType}`, (message) => {
            if (isMountedRef.current) {
              try {
                const parsedMessage: WebSocketMessage = JSON.parse(message.body);
                log(`Received ${parsedMessage.eventType} for ${entityType}`, parsedMessage.data);
                onMessage(parsedMessage);
              } catch (error) {
                log("Failed to parse WebSocket message", error);
              }
            }
          });

          subscriptionsRef.current.set(entityType, subscription);
          log(`Subscribed to /topic/${entityType}`);
        } catch (error) {
          log(`Failed to subscribe to ${entityType}`, error);
        }
      }
    },
    [onMessage, log],
  );

  const initializeConnection = useCallback(async () => {
    if (isConnectingRef.current) {
      log("Connection attempt already in progress");
      return clientRef.current;
    }

    if (clientRef.current?.connected || connectionReadyRef.current) {
      log("Connection already established");
      return clientRef.current;
    }

    isConnectingRef.current = true;

    try {
      const { Client } = await import("@stomp/stompjs");
      const SockJS = (await import("sockjs-client")).default;

      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8080";
      const sockJSUrl = `${backendUrl}/ws`;

      log(`Connecting via SockJS at: ${sockJSUrl}`);

      const client = new Client({
        // SockJS factory instead of brokerURL — required when backend uses .withSockJS()
        webSocketFactory: () => new SockJS(sockJSUrl),
        reconnectDelay: 5000,
        heartbeatIncoming: 4000,
        heartbeatOutgoing: 4000,

        onConnect: () => {
          if (isMountedRef.current) {
            log("WebSocket connected successfully!");
            connectionReadyRef.current = true;
            isConnectingRef.current = false;
            onConnect?.();

            if (pendingSubscriptionsRef.current.length > 0) {
              const pending = [...pendingSubscriptionsRef.current];
              pendingSubscriptionsRef.current = [];
              log(`Processing pending subscriptions: ${pending.join(", ")}`);
              subscribeToTypes(pending, client);
            }
          }
        },

        onDisconnect: () => {
          if (isMountedRef.current) {
            log("WebSocket disconnected");
            connectionReadyRef.current = false;
            onDisconnect?.();
          }
        },

        onStompError: (frame) => {
          log("STOMP error", frame);
          connectionReadyRef.current = false;
          isConnectingRef.current = false;
          if (isMountedRef.current) {
            toast.error("Connection error - attempting to reconnect");
          }
        },

        onWebSocketError: (error) => {
          log("WebSocket error:", error);
          connectionReadyRef.current = false;
          isConnectingRef.current = false;
        },

        onWebSocketClose: (event) => {
          log("WebSocket closed:", {
            code: event.code,
            reason: event.reason,
            wasClean: event.wasClean,
          });
          connectionReadyRef.current = false;
        },
      });

      log("Activating client...");
      client.activate();
      clientRef.current = client;

      log("Client activation requested");
      return client;
    } catch (error) {
      log("Failed to initialize WebSocket:", error);
      isConnectingRef.current = false;
      connectionReadyRef.current = false;
      if (isMountedRef.current) {
        toast.error("Failed to connect to real-time updates");
      }
      throw error;
    }
  }, [onConnect, onDisconnect, log, subscribeToTypes]);

  const subscribe = useCallback(async () => {
    try {
      const types = Array.isArray(entityTypes) ? entityTypes : [entityTypes];
      const client = await initializeConnection();

      if (connectionReadyRef.current && client?.connected) {
        subscribeToTypes(types, client);
      } else {
        pendingSubscriptionsRef.current.push(...types);
        log("Queuing subscriptions until connection is ready");
      }
    } catch (error) {
      log("Failed to subscribe", error);
    }
  }, [entityTypes, initializeConnection, subscribeToTypes, log]);

  useEffect(() => {
    subscribe();

    return () => {
      subscriptionsRef.current.forEach((subscription) => {
        subscription?.unsubscribe?.();
      });
      subscriptionsRef.current.clear();
    };
  }, [subscribe]);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);
}
