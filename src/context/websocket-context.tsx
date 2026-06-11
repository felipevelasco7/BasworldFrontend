"use client";

import { createContext, useContext, ReactNode, useEffect, useRef, useCallback } from "react";

export interface WebSocketMessage<T = unknown> {
  eventType: "CREATE" | "UPDATE" | "DELETE" | "REFRESH_ALL";
  entityType: string;
  data: T;
  timestamp: string;
}

interface StompSubscription {
  unsubscribe(): void;
}

interface StompFrame {
  body: string;
}

interface StompClient {
  activate(): void;
  deactivate(): void;
  subscribe(destination: string, callback: (message: StompFrame) => void): StompSubscription;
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

type PendingSubscription = {
  entityTypes: string[];
  handler: (msg: WebSocketMessage) => void;
  debug: boolean;
};

type SubscriptionEntry = {
  subscription: StompSubscription;
  handlers: Set<(msg: WebSocketMessage) => void>;
};

const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined);

export function WebSocketProvider({ children }: { children: ReactNode }) {
  const clientRef = useRef<StompClient | null>(null);
  const subscriptionsRef = useRef<Map<string, SubscriptionEntry>>(new Map());
  const isConnectingRef = useRef<boolean>(false);
  const connectionReadyRef = useRef<boolean>(false);
  const isMountedRef = useRef<boolean>(true);
  const pendingSubscriptionsRef = useRef<PendingSubscription[]>([]);
  const isConnected = useRef<boolean>(false);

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
                  const parsedMessage = JSON.parse(message.body) as WebSocketMessage;
                  if (debug) {
                    console.log(
                      `[WebSocket] Received ${parsedMessage.eventType} for ${entityType}`,
                    );
                  }
                  const entry = subscriptionsRef.current.get(entityType);
                  if (entry) {
                    entry.handlers.forEach((h) => h(parsedMessage));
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
            if (debug) console.log(`[WebSocket] Subscribed to /topic/${entityType}`);
          } catch (error) {
            if (debug) console.log(`[WebSocket] Failed to subscribe to ${entityType}`, error);
          }
        } else {
          const existing = subscriptionsRef.current.get(entityType);
          if (existing) {
            existing.handlers.add(handler);
          }
        }
      }
    },
    [],
  );

  const initializeConnection = useCallback(async () => {
    if (isConnectingRef.current) return clientRef.current;
    if (clientRef.current?.connected || connectionReadyRef.current) return clientRef.current;

    isConnectingRef.current = true;

    try {
      const { Client } = await import("@stomp/stompjs");
      const SockJS = (await import("sockjs-client")).default;

      const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api";
      const backendUrl = apiUrl.replace(/\/api$/, "");
      const sockJSUrl = `${backendUrl}/ws`;

      const client = new Client({
        webSocketFactory: () => new SockJS(sockJSUrl) as WebSocket,
        reconnectDelay: 5000,
        heartbeatIncoming: 4000,
        heartbeatOutgoing: 4000,

        onConnect: () => {
          if (isMountedRef.current) {
            console.log("[WebSocket] Connected globally");
            connectionReadyRef.current = true;
            isConnectingRef.current = false;
            isConnected.current = true;

            if (pendingSubscriptionsRef.current.length > 0) {
              const pending = [...pendingSubscriptionsRef.current];
              pendingSubscriptionsRef.current = [];
              pending.forEach(({ entityTypes, handler, debug }) => {
                subscribeToTypes(entityTypes, handler, debug, clientRef.current ?? undefined);
              });
            }
          }
        },

        onDisconnect: () => {
          if (isMountedRef.current) {
            console.log("[WebSocket] Disconnected");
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
      clientRef.current = client as unknown as StompClient;
      return clientRef.current;
    } catch (error) {
      console.log("[WebSocket] Failed to initialize:", error);
      isConnectingRef.current = false;
      connectionReadyRef.current = false;
      throw error;
    }
  }, [subscribeToTypes]);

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
            pendingSubscriptionsRef.current.push({ entityTypes: types, handler, debug });
            if (debug) console.log("[WebSocket] Queuing subscriptions until connected");
          }
        } catch (error) {
          if (debug) console.log("[WebSocket] Failed to subscribe", error);
        }
      };

      subscribeNow();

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

export function useWebSocketContext(
  entityTypes: string | string[],
  onMessage: (message: WebSocketMessage) => void,
  debug: boolean = false,
) {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error("useWebSocketContext must be used within WebSocketProvider");
  }

  // Keep a ref to the latest handler so the stable wrapper always calls the current version
  // without triggering re-subscription when the handler reference changes.
  const onMessageRef = useRef(onMessage);
  useEffect(() => {
    onMessageRef.current = onMessage;
  });

  const stableHandler = useCallback((msg: WebSocketMessage) => {
    onMessageRef.current(msg);
  }, []);

  // Serialize to a string so inline array literals don't cause re-subscription on every render.
  const entityTypesStr = Array.isArray(entityTypes) ? entityTypes.join(",") : entityTypes;

  useEffect(() => {
    const types = entityTypesStr.split(",");
    return context.subscribe(types, stableHandler, debug);
  }, [context, entityTypesStr, stableHandler, debug]);
}
