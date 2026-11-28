// import type { Order } from "@/types/order";

// export type OrderAlert = Pick<Order, "id" | "order_number" | "order_source" | "total" | "created_at"> & { customer_name: string };
// export type AlertConnection = "connecting" | "live" | "disconnected" | "unconfigured";
// const KEY = "bwb_order_alerts";
// const EVENT = "bwb-order-alerts";
// const READ_KEY = "bwb_alert_reads_";

// function read<T>(key: string, fallback: T): T {
//   try { return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback; } catch { return fallback; }
// }

// export function parseOrderAlert(value: unknown): OrderAlert | null {
//   if (!value || typeof value !== "object") return null;
//   const a = value as Partial<Record<keyof OrderAlert, unknown>>;
//   if (typeof a.id !== "string" || !a.id || typeof a.order_number !== "string" ||
//     (a.order_source !== "online" && a.order_source !== "physical") ||
//     typeof a.total !== "number" || !Number.isFinite(a.total) || a.total < 0 ||
//     typeof a.customer_name !== "string" || typeof a.created_at !== "string" || !Number.isFinite(Date.parse(a.created_at))) return null;
//   return { id: a.id, order_number: a.order_number, order_source: a.order_source, total: a.total, customer_name: a.customer_name, created_at: a.created_at };
// }

// /** Uses VITE_WS_URL, or derives ws(s)://<api host>/orders/events from VITE_API_BASE_URL. */
// export function resolveSocketUrl(env: Record<string, string | undefined> = import.meta.env): string {
//   const explicit = env["VITE_WS_URL"]?.trim();
//   if (explicit) return explicit;
//   const api = env["VITE_API_BASE_URL"]?.trim();
//   if (!api) return "";
//   try {
//     const url = new URL(api);
//     url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
//     url.pathname = "/orders/events";
//     url.search = "";
//     url.hash = "";
//     return url.toString();
//   } catch { return ""; }
// }

// async function refreshAccessToken(): Promise<boolean> {
//   try {
//     const { api } = await import("./api");
//     const { data } = await api.post<{ token?: string; accessToken?: string }>("/auth/refresh");
//     const token = data.accessToken ?? data.token;
//     if (!token) return false;
//     sessionStorage.setItem("auth_token", token);
//     return true;
//   } catch { return false; }
// }

// export const notificationsService = {
//   list(): OrderAlert[] {
//     const stored = read<unknown>(KEY, []);
//     return (Array.isArray(stored) ? stored : []).map(parseOrderAlert).filter((a): a is OrderAlert => a !== null);
//   },
//   publish(order: Order) {
//     this.save({ id: order.id, order_number: order.order_number, order_source: order.order_source, total: order.total, customer_name: order.customer.name, created_at: order.created_at });
//   },
//   save(alert: OrderAlert) {
//     const list = this.list();
//     if (list.some((a) => a.id === alert.id)) return;
//     localStorage.setItem(KEY, JSON.stringify([alert, ...list].slice(0, 200)));
//     window.dispatchEvent(new Event(EVENT));
//   },
//   readIds(userId: string): string[] { const ids = read<unknown>(READ_KEY + userId, []); return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string") : []; },
//   markRead(userId: string, ids: string[]) {
//     localStorage.setItem(READ_KEY + userId, JSON.stringify([...new Set([...this.readIds(userId), ...ids])].slice(-400)));
//     window.dispatchEvent(new Event(EVENT));
//   },
//   subscribe(userId: string, onChange: (alerts: OrderAlert[], readIds: string[]) => void, onNew: (alert: OrderAlert) => void, onConnection: (state: AlertConnection) => void, socketUrl = resolveSocketUrl(), refreshToken: () => Promise<boolean> = refreshAccessToken) {
//     let seen = new Set(this.list().map((a) => a.id));
//     let stopped = false;
//     let socket: WebSocket | undefined;
//     let timer: ReturnType<typeof setTimeout> | undefined;
//     let attempt = 0;
//     let triedRefresh = false;
//     const refresh = () => {
//       const alerts = this.list();
//       for (const alert of [...alerts].reverse()) if (!seen.has(alert.id)) onNew(alert);
//       seen = new Set(alerts.map((a) => a.id));
//       onChange(alerts, this.readIds(userId));
//     };
//     const storage = (event: StorageEvent) => { if (event.key === KEY || event.key === READ_KEY + userId || event.key === null) refresh(); };
//     window.addEventListener(EVENT, refresh);
//     window.addEventListener("storage", storage);
//     refresh();
//     const connect = () => {
//       if (stopped) return;
//       onConnection("connecting");
//       try {
//         const url = new URL(socketUrl);
//         if (!["ws:", "wss:"].includes(url.protocol) || (window.location.protocol === "https:" && url.protocol !== "wss:")) {
//           onConnection("unconfigured"); return;
//         }
//         const current = new WebSocket(url);
//         socket = current;
//         current.onopen = () => {
//           if (stopped) return;
//           // Token stays out of URLs/logs. The server must validate both token and role.
//           current.send(JSON.stringify({ type: "authenticate", token: sessionStorage.getItem("auth_token") ?? localStorage.getItem("auth_token"), last_event_at: this.list()[0]?.created_at ?? null }));
//         };
//         current.onmessage = (event) => {
//           if (stopped) return;
//           try {
//             const message = JSON.parse(event.data);
//             if (message.type === "ready") { attempt = 0; triedRefresh = false; onConnection("live"); }
//             if (message.type === "order.created") {
//               const alert = parseOrderAlert(message.order);
//               if (alert) this.save(alert);
//             }
//           } catch { /* Ignore invalid frames, never turn them into alerts. */ }
//         };
//         current.onerror = () => { onConnection("disconnected"); current.close(); };
//         current.onclose = (event) => {
//           if (stopped) return;
//           onConnection("disconnected");
//           // Access tokens expire after 15 minutes. On 4401 renew the token once and reconnect;
//           // only give up when renewal fails (the admin must sign in again) or access is denied.
//           if (event.code === 4401 && !triedRefresh) {
//             triedRefresh = true;
//             void refreshToken().then((ok) => { if (ok && !stopped) connect(); });
//             return;
//           }
//           if (event.code === 1008 || event.code === 4401 || event.code === 4403) return;
//           timer = setTimeout(connect, Math.min(1000 * 2 ** attempt++, 30000));
//         };
//       } catch { onConnection("unconfigured"); }
//     };
//     if (!socketUrl) onConnection("unconfigured");
//     else connect();
//     return () => {
//       stopped = true;
//       window.removeEventListener(EVENT, refresh);
//       window.removeEventListener("storage", storage);
//       if (timer) clearTimeout(timer);
//       if (socket) { socket.onopen = null; socket.onmessage = null; socket.onerror = null; socket.onclose = null; socket.close(); }
//     };
//   },
// };




import type { Order } from "@/types/order";

export type OrderAlert = Pick<Order, "id" | "order_number" | "order_source" | "total" | "created_at"> & { customer_name: string };
export type AlertConnection = "connecting" | "live" | "disconnected" | "unconfigured";

const KEY = "bwb_order_alerts";
const EVENT = "bwb-order-alerts";
const READ_KEY = "bwb_alert_reads_";
const MAX_ALERTS = 200;
const MAX_READ_IDS = 400;
const HEARTBEAT_MS = 25_000; // proxies (Railway etc.) drop idle sockets, so keep the line warm
const PONG_TIMEOUT_MS = 10_000;
const MAX_BACKOFF_MS = 30_000;

function read<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback; } catch { return fallback; }
}

function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* quota/private mode: never crash the app because of alerts */ }
}

export function parseOrderAlert(value: unknown): OrderAlert | null {
  if (!value || typeof value !== "object") return null;
  const a = value as Partial<Record<keyof OrderAlert, unknown>>;
  if (typeof a.id !== "string" || !a.id || typeof a.order_number !== "string" ||
    (a.order_source !== "online" && a.order_source !== "physical") ||
    typeof a.total !== "number" || !Number.isFinite(a.total) || a.total < 0 ||
    typeof a.customer_name !== "string" || typeof a.created_at !== "string" || !Number.isFinite(Date.parse(a.created_at))) return null;
  return { id: a.id, order_number: a.order_number, order_source: a.order_source, total: a.total, customer_name: a.customer_name, created_at: a.created_at };
}

/**
 * Uses VITE_WS_URL, or derives ws(s)://<api host>/orders/events from VITE_API_BASE_URL.
 * A relative API address such as "/api" is resolved against the current page origin.
 */
export function resolveSocketUrl(env: Record<string, string | undefined> = import.meta.env): string {
  const explicit = env["VITE_WS_URL"]?.trim();
  if (explicit) return explicit;
  const api = env["VITE_API_BASE_URL"]?.trim();
  if (!api) return "";
  try {
    const base = typeof window !== "undefined" ? window.location.origin : undefined;
    const url = new URL(api, base);
    url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
    url.pathname = "/orders/events";
    url.search = "";
    url.hash = "";
    return url.toString();
  } catch { return ""; }
}

function currentToken(): string | null {
  return sessionStorage.getItem("auth_token") ?? localStorage.getItem("auth_token");
}

async function refreshAccessToken(): Promise<boolean> {
  try {
    const { api } = await import("./api");
    const { data } = await api.post<{ token?: string; accessToken?: string }>("/auth/refresh");
    const token = data.accessToken ?? data.token;
    if (!token) return false;
    // Write the new token where the old one lives so the next connect picks up the fresh one.
    if (sessionStorage.getItem("auth_token") === null && localStorage.getItem("auth_token") !== null) localStorage.setItem("auth_token", token);
    else sessionStorage.setItem("auth_token", token);
    return true;
  } catch { return false; }
}

export const notificationsService = {
  list(): OrderAlert[] {
    const stored = read<unknown>(KEY, []);
    return (Array.isArray(stored) ? stored : []).map(parseOrderAlert).filter((a): a is OrderAlert => a !== null);
  },
  publish(order: Order) {
    this.save({ id: order.id, order_number: order.order_number, order_source: order.order_source, total: order.total, customer_name: order.customer.name, created_at: order.created_at });
  },
  save(alert: OrderAlert) {
    const list = this.list();
    if (list.some((a) => a.id === alert.id)) return;
    write(KEY, [alert, ...list].slice(0, MAX_ALERTS));
    window.dispatchEvent(new Event(EVENT));
  },
  readIds(userId: string): string[] {
    const ids = read<unknown>(READ_KEY + userId, []);
    return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string") : [];
  },
  markRead(userId: string, ids: string[]) {
    write(READ_KEY + userId, [...new Set([...this.readIds(userId), ...ids])].slice(-MAX_READ_IDS));
    window.dispatchEvent(new Event(EVENT));
  },
  subscribe(
    userId: string,
    onChange: (alerts: OrderAlert[], readIds: string[]) => void,
    onNew: (alert: OrderAlert) => void,
    onConnection: (state: AlertConnection) => void,
    socketUrl = resolveSocketUrl(),
    refreshToken: () => Promise<boolean> = refreshAccessToken,
  ) {
    let seen = new Set(this.list().map((a) => a.id));
    let stopped = false;
    let fatal = false; // authorization rejected / sign-in cannot be renewed: do not hammer the server
    let refreshing = false;
    let socket: WebSocket | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let heartbeat: ReturnType<typeof setInterval> | undefined;
    let pongTimer: ReturnType<typeof setTimeout> | undefined;
    let pongSupported = false; // only enforce the pong watchdog once the server has proven it answers pings
    let attempt = 0;
    let triedRefresh = false;

    const refresh = () => {
      const alerts = this.list();
      for (const alert of [...alerts].reverse()) if (!seen.has(alert.id)) onNew(alert);
      seen = new Set(alerts.map((a) => a.id));
      onChange(alerts, this.readIds(userId));
    };
    const storage = (event: StorageEvent) => { if (event.key === KEY || event.key === READ_KEY + userId || event.key === null) refresh(); };

    const stopHeartbeat = () => {
      if (heartbeat) clearInterval(heartbeat);
      if (pongTimer) clearTimeout(pongTimer);
      heartbeat = undefined;
      pongTimer = undefined;
    };
    const startHeartbeat = (current: WebSocket) => {
      stopHeartbeat();
      heartbeat = setInterval(() => {
        if (stopped || socket !== current) return;
        try { current.send(JSON.stringify({ type: "ping" })); } catch { /* onclose will handle it */ }
        if (pongSupported) {
          if (pongTimer) clearTimeout(pongTimer);
          pongTimer = setTimeout(() => { if (socket === current) current.close(); }, PONG_TIMEOUT_MS);
        }
      }, HEARTBEAT_MS);
    };

    const connect = () => {
      if (stopped || fatal) return;
      onConnection("connecting");
      try {
        const url = new URL(socketUrl);
        if (!["ws:", "wss:"].includes(url.protocol) || (window.location.protocol === "https:" && url.protocol !== "wss:")) {
          onConnection("unconfigured"); return;
        }
        const current = new WebSocket(url);
        socket = current;
        current.onopen = () => {
          if (stopped) return;
          // Token stays out of URLs/logs. The server must validate both token and role.
          current.send(JSON.stringify({ type: "authenticate", token: currentToken(), last_event_at: this.list()[0]?.created_at ?? null }));
        };
        current.onmessage = (event) => {
          if (stopped) return;
          try {
            const message = JSON.parse(event.data);
            if (pongTimer) { clearTimeout(pongTimer); pongTimer = undefined; }
            if (message.type === "ready") { attempt = 0; triedRefresh = false; onConnection("live"); startHeartbeat(current); }
            else if (message.type === "pong") pongSupported = true;
            else if (message.type === "ping") { try { current.send(JSON.stringify({ type: "pong" })); } catch { /* ignore */ } }
            else if (message.type === "order.created") {
              const alert = parseOrderAlert(message.order);
              if (alert) this.save(alert);
            } else if (message.type === "order.batch" && Array.isArray(message.orders)) {
              // Missed events replayed by the server after a reconnect (oldest first).
              for (const raw of message.orders) { const alert = parseOrderAlert(raw); if (alert) this.save(alert); }
            }
          } catch { /* Ignore invalid frames, never turn them into alerts. */ }
        };
        current.onerror = () => { onConnection("disconnected"); current.close(); };
        current.onclose = (event) => {
          stopHeartbeat();
          if (stopped || socket !== current) return;
          onConnection("disconnected");
          // Access tokens expire after 15 minutes. On 4401 renew the token once and reconnect;
          // only give up when renewal fails (the admin must sign in again) or access is denied.
          if (event.code === 4401 && !triedRefresh) {
            triedRefresh = true;
            refreshing = true;
            void refreshToken().then((ok) => {
              refreshing = false;
              if (stopped) return;
              if (ok) connect(); else fatal = true;
            });
            return;
          }
          if (event.code === 1008 || event.code === 4401 || event.code === 4403) { fatal = true; return; }
          // Exponential backoff with jitter (never longer than the plain backoff).
          const base = Math.min(1000 * 2 ** attempt++, MAX_BACKOFF_MS);
          timer = setTimeout(connect, Math.round(base * (0.5 + Math.random() * 0.5)));
        };
      } catch { onConnection("unconfigured"); }
    };

    // When the tab wakes up or the network returns, reconnect immediately instead of waiting for backoff.
    const wake = () => {
      if (stopped || fatal || refreshing || !socketUrl) return;
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      if (socket && (socket.readyState === 0 || socket.readyState === 1)) return;
      if (timer) clearTimeout(timer);
      attempt = 0;
      connect();
    };

    window.addEventListener(EVENT, refresh);
    window.addEventListener("storage", storage);
    window.addEventListener("online", wake);
    document.addEventListener("visibilitychange", wake);
    refresh();
    if (!socketUrl) onConnection("unconfigured");
    else connect();

    return () => {
      stopped = true;
      window.removeEventListener(EVENT, refresh);
      window.removeEventListener("storage", storage);
      window.removeEventListener("online", wake);
      document.removeEventListener("visibilitychange", wake);
      if (timer) clearTimeout(timer);
      stopHeartbeat();
      if (socket) { socket.onopen = null; socket.onmessage = null; socket.onerror = null; socket.onclose = null; socket.close(); }
    };
  },
};
