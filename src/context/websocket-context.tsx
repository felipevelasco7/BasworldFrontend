"use client";

import { createContext, useContext, ReactNode, useEffect, useRef, useCallback } from "react";

export interface WebSocketMessage<T = any> {
  eventType: "CREATE" | "UPDATE" | "DELETE" | "REFRESH_ALL";
  entityType: string;
  data: T;
  timestamp: string;
}

interface StompClient {
  activate(): void;
  deactivate(): void;
  subscribe(destination: string, callback: (message: any) => void): any;
  connected: boolean;
}

interface WebSocketContextType {
  isConnected: boolean;
  subscribe: (
    entityType: string | string[],
    handler: (msg: WebSocketMessage) => void,
    debug?: boolean,
  ) => () => void;
}

const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined);

/**
 * Global WebSocket Context Provider
 * Manages a single WebSocket connection shared across all pages
 */
export function WebSocketProvider({ children }: { children: ReactNode }) {
  const clientRef = useRef<StompClient | null>(null);
  const subscriptionsRef = useRef<Map<string, { subscription: any; handlers: Set<any> }>>(
    new Map(),
  );
  const isConnectingRef = useRef(false);
  const connectionReadyRef = useRef(false);
  const isMountedRef = useRef(true);
  const pendingSubscriptionsRef = useRef<
    Array<{ entityTypes: string[]; handler: any; debug: boolean }>
  >([]);
  const isConnected = useRef(false);
  const initializeConnection = useCallback(async () => {
    if (isConnectingRef.current) {
      return clientRef.current;
    }

    if (clientRef.current?.connected || connectionReadyRef.current) {
      return clientRef.current;
    }

    isConnectingRef.current = true;

    try {
      const { Client } = await import("@stomp/stompjs");
      const SockJS = (await import("sockjs-client")).default;

      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8080";
      const sockJSUrl = `${backendUrl}/ws`;

      const client = new Client({
        // SockJS factory — required when backend uses .withSockJS()
        webSocketFactory: () => new SockJS(sockJSUrl),
        reconnectDelay: 5000,
        heartbeatIncoming: 4000,
        heartbeatOutgoing: 4000,

        onConnect: () => {
          if (isMountedRef.current) {
            console.log("[WebSocket] Connected globally");
            connectionReadyRef.current = true;
            isConnectingRef.current = false;
            isConnected.current = true;
            // Process any pending subscriptions
            if (pendingSubscriptionsRef.current.length > 0) {
              const pending = [...pendingSubscriptionsRef.current];
              pendingSubscriptionsRef.current = [];
              pending.forEach(({ entityTypes, handler, debug }) => {
                subscribeToTypes(entityTypes, handler, debug, client);
              });
            }
          }
        },

        onDisconnect: () => {
          if (isMountedRef.current) {
            console.log("[WebSocket]  Disconnected");
            connectionReadyRef.current = false;
            isConnected.current = false;
          }
        },

        onStompError: (frame) => {
          console.log("[WebSocket] STOMP error", frame);
          connectionReadyRef.current = false;
          isConnectingRef.current = false;
        },

        onWebSocketError: (error) => {
          console.log("[WebSocket] WebSocket error:", error);
          connectionReadyRef.current = false;
          isConnectingRef.current = false;
        },
      });

      client.activate();
      clientRef.current = client;
      return client;
    } catch (error) {
      console.log("[WebSocket] Failed to initialize:", error);
      isConnectingRef.current = false;
      connectionReadyRef.current = false;
      throw error;
    }
  }, []);

  const subscribeToTypes = useCallback(
    (
      types: string[],
      handler: (msg: WebSocketMessage) => void,
      debug: boolean = false,
      client?: StompClient,
    ) => {
      const targetClient = client || clientRef.current;
      if (!targetClient) return;

      for (const entityType of types) {
        if (!subscriptionsRef.current.has(entityType)) {
          try {
            const subscription = targetClient.subscribe(`/topic/${entityType}`, (message) => {
              if (isMountedRef.current) {
                try {
                  const parsedMessage: WebSocketMessage = JSON.parse(message.body);
                  if (debug) {
                    console.log(
                      `[WebSocket] 📨 Received ${parsedMessage.eventType} for ${entityType}`,
                    );
                  }

                  // Call all handlers for this entity type
                  const handlers = subscriptionsRef.current.get(entityType)?.handlers;
                  if (handlers) {
                    handlers.forEach((h) => h(parsedMessage));
                  }
                } catch (error) {
                  if (debug) console.log("[WebSocket] Failed to parse message", error);
                }
              }
            });

            subscriptionsRef.current.set(entityType, {
              subscription,
              handlers: new Set([handler]),
            });
            if (debug) console.log(`[WebSocket]  Subscribed to /topic/${entityType}`);
          } catch (error) {
            if (debug) console.log(`[WebSocket] Failed to subscribe to ${entityType}`, error);
          }
        } else {
          // Add handler to existing subscription
          const existing = subscriptionsRef.current.get(entityType);
          if (existing) {
            existing.handlers.add(handler);
          }
        }
      }
    },
    [],
  );

  const subscribe = useCallback(
    (
      entityType: string | string[],
      handler: (msg: WebSocketMessage) => void,
      debug: boolean = false,
    ) => {
      const types = Array.isArray(entityType) ? entityType : [entityType];

      const subscribeNow = async () => {
        try {
          const client = await initializeConnection();

          if (connectionReadyRef.current && client?.connected) {
            subscribeToTypes(types, handler, debug, client);
          } else {
            // Queue for later
            pendingSubscriptionsRef.current.push({ entityTypes: types, handler, debug });
            if (debug) console.log("[WebSocket] Queuing subscriptions until connected");
          }
        } catch (error) {
          if (debug) console.log("[WebSocket] Failed to subscribe", error);
        }
      };

      subscribeNow();

      // Return unsubscribe function
      return () => {
        types.forEach((t) => {
          const existing = subscriptionsRef.current.get(t);
          if (existing) {
            existing.handlers.delete(handler);
            if (existing.handlers.size === 0) {
              existing.subscription?.unsubscribe?.();
              subscriptionsRef.current.delete(t);
            }
          }
        });
      };
    },
    [initializeConnection, subscribeToTypes],
  );

  useEffect(() => {
    // Initialize connection on mount
    initializeConnection();

    return () => {
      isMountedRef.current = false;
    };
  }, [initializeConnection]);

  return (
    <WebSocketContext.Provider value={{ isConnected: isConnected.current, subscribe }}>
      {children}
    </WebSocketContext.Provider>
  );
}

/**
 * Hook to use WebSocket from context
 */
export function useWebSocketContext(
  entityTypes: string | string[],
  onMessage: (message: WebSocketMessage) => void,
  debug: boolean = false,
) {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error("useWebSocketContext must be used within WebSocketProvider");
  }

  useEffect(() => {
    const unsubscribe = context.subscribe(entityTypes, onMessage, debug);
    return unsubscribe;
  }, [context, entityTypes, onMessage, debug]);
}
