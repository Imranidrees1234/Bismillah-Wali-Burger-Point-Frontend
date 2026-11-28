// import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
// import { notificationsService, resolveSocketUrl } from "./notifications";

// class TestSocket {
//   static instances: TestSocket[] = [];
//   onopen: (() => void) | null = null;
//   onmessage: ((event: { data: string }) => void) | null = null;
//   onerror: (() => void) | null = null;
//   onclose: ((event: { code: number }) => void) | null = null;
//   send = vi.fn();
//   close = vi.fn();
//   constructor(public url: URL) { TestSocket.instances.push(this); }
// }

// beforeEach(() => { localStorage.clear(); TestSocket.instances = []; vi.useFakeTimers(); vi.stubGlobal("WebSocket", TestSocket); });
// afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

// describe("WebSocket admin order subscription", () => {
//   it("authenticates without putting the token in the URL and receives both sources", () => {
//     localStorage.setItem("auth_token", "test-token");
//     const received = vi.fn();
//     const connection = vi.fn();
//     const stop = notificationsService.subscribe("admin", vi.fn(), received, connection, "wss://example.test/orders/events");
//     const socket = TestSocket.instances[0];
//     expect(socket?.url.href).toBe("wss://example.test/orders/events");
//     socket?.onopen?.();
//     expect(socket?.send).toHaveBeenCalledWith(JSON.stringify({ type: "authenticate", token: "test-token", last_event_at: null }));
//     socket?.onmessage?.({ data: JSON.stringify({ type: "ready" }) });
//     expect(connection).toHaveBeenLastCalledWith("live");
//     for (const source of ["online", "physical"]) {
//       const event = { type: "order.created", order: { id: source, order_number: "BB-1001", order_source: source, customer_name: "Test", total: 1160, created_at: "2026-11-09T03:37:00Z" } };
//       socket?.onmessage?.({ data: JSON.stringify(event) });
//       socket?.onmessage?.({ data: JSON.stringify(event) });
//     }
//     expect(received).toHaveBeenCalledTimes(2);
//     expect(received.mock.calls.map(([alert]) => alert.order_source)).toEqual(["online", "physical"]);
//     stop();
//     expect(socket?.close).toHaveBeenCalledOnce();
//   });
//   it("reconnects transient disconnects but stops on authorization rejection", async () => {
//     const stop = notificationsService.subscribe("admin", vi.fn(), vi.fn(), vi.fn(), "wss://example.test/orders/events");
//     TestSocket.instances[0]?.onclose?.({ code: 1006 });
//     await vi.advanceTimersByTimeAsync(1000);
//     expect(TestSocket.instances).toHaveLength(2);
//     TestSocket.instances[1]?.onclose?.({ code: 4403 });
//     await vi.advanceTimersByTimeAsync(30000);
//     expect(TestSocket.instances).toHaveLength(2);
//     stop();
//   });
//   it("renews an expired sign-in once on 4401 and reconnects", async () => {
//     const renew = vi.fn().mockResolvedValue(true);
//     const stop = notificationsService.subscribe("admin", vi.fn(), vi.fn(), vi.fn(), "wss://example.test/orders/events", renew);
//     TestSocket.instances[0]?.onclose?.({ code: 4401 });
//     await vi.advanceTimersByTimeAsync(0);
//     expect(renew).toHaveBeenCalledOnce();
//     expect(TestSocket.instances).toHaveLength(2);
//     stop();
//   });
//   it("stops on 4401 when the sign-in cannot be renewed", async () => {
//     const renew = vi.fn().mockResolvedValue(false);
//     const stop = notificationsService.subscribe("admin", vi.fn(), vi.fn(), vi.fn(), "wss://example.test/orders/events", renew);
//     TestSocket.instances[0]?.onclose?.({ code: 4401 });
//     await vi.advanceTimersByTimeAsync(30000);
//     expect(TestSocket.instances).toHaveLength(1);
//     stop();
//   });
//   it("derives the alert address from the API address when VITE_WS_URL is missing", () => {
//     // expect(resolveSocketUrl({ VITE_API_BASE_URL: "http://localhost:4000/api" })).toBe("ws://localhost:4000/orders/events");
//     expect(resolveSocketUrl({ VITE_API_BASE_URL: "https://bismillah-wali-burger-point-backend-production.up.railway.app/api" })).toBe("ws:https://bismillah-wali-burger-point-backend-production.up.railway.app/orders/events");
//     expect(resolveSocketUrl({ VITE_API_BASE_URL: "https://api.example.com/api" })).toBe("wss://api.example.com/orders/events");
//     expect(resolveSocketUrl({ VITE_WS_URL: "wss://x.test/orders/events", VITE_API_BASE_URL: "http://a/api" })).toBe("wss://x.test/orders/events");
//   });
// });









import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { notificationsService, resolveSocketUrl } from "./notifications";

class TestSocket {
  static instances: TestSocket[] = [];
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  onerror: (() => void) | null = null;
  onclose: ((event: { code: number }) => void) | null = null;
  send = vi.fn();
  close = vi.fn();
  constructor(public url: URL) { TestSocket.instances.push(this); }
}

beforeEach(() => { localStorage.clear(); TestSocket.instances = []; vi.useFakeTimers(); vi.stubGlobal("WebSocket", TestSocket); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("WebSocket admin order subscription", () => {
  it("authenticates without putting the token in the URL and receives both sources", () => {
    localStorage.setItem("auth_token", "test-token");
    const received = vi.fn();
    const connection = vi.fn();
    const stop = notificationsService.subscribe("admin", vi.fn(), received, connection, "wss://example.test/orders/events");
    const socket = TestSocket.instances[0];
    expect(socket?.url.href).toBe("wss://example.test/orders/events");
    socket?.onopen?.();
    expect(socket?.send).toHaveBeenCalledWith(JSON.stringify({ type: "authenticate", token: "test-token", last_event_at: null }));
    socket?.onmessage?.({ data: JSON.stringify({ type: "ready" }) });
    expect(connection).toHaveBeenLastCalledWith("live");
    for (const source of ["online", "physical"]) {
      const event = { type: "order.created", order: { id: source, order_number: "BB-1001", order_source: source, customer_name: "Test", total: 1160, created_at: "2026-11-09T03:37:00Z" } };
      socket?.onmessage?.({ data: JSON.stringify(event) });
      socket?.onmessage?.({ data: JSON.stringify(event) });
    }
    expect(received).toHaveBeenCalledTimes(2);
    expect(received.mock.calls.map(([alert]) => alert.order_source)).toEqual(["online", "physical"]);
    stop();
    expect(socket?.close).toHaveBeenCalledOnce();
  });
  it("reconnects transient disconnects but stops on authorization rejection", async () => {
    const stop = notificationsService.subscribe("admin", vi.fn(), vi.fn(), vi.fn(), "wss://example.test/orders/events");
    TestSocket.instances[0]?.onclose?.({ code: 1006 });
    await vi.advanceTimersByTimeAsync(1000);
    expect(TestSocket.instances).toHaveLength(2);
    TestSocket.instances[1]?.onclose?.({ code: 4403 });
    await vi.advanceTimersByTimeAsync(30000);
    expect(TestSocket.instances).toHaveLength(2);
    stop();
  });
  it("renews an expired sign-in once on 4401 and reconnects", async () => {
    const renew = vi.fn().mockResolvedValue(true);
    const stop = notificationsService.subscribe("admin", vi.fn(), vi.fn(), vi.fn(), "wss://example.test/orders/events", renew);
    TestSocket.instances[0]?.onclose?.({ code: 4401 });
    await vi.advanceTimersByTimeAsync(0);
    expect(renew).toHaveBeenCalledOnce();
    expect(TestSocket.instances).toHaveLength(2);
    stop();
  });
  it("stops on 4401 when the sign-in cannot be renewed", async () => {
    const renew = vi.fn().mockResolvedValue(false);
    const stop = notificationsService.subscribe("admin", vi.fn(), vi.fn(), vi.fn(), "wss://example.test/orders/events", renew);
    TestSocket.instances[0]?.onclose?.({ code: 4401 });
    await vi.advanceTimersByTimeAsync(30000);
    expect(TestSocket.instances).toHaveLength(1);
    stop();
  });
  it("derives the alert address from the API address when VITE_WS_URL is missing", () => {
    // expect(resolveSocketUrl({ VITE_API_BASE_URL: "https://bismillah-wali-burger-point-backend-production.up.railway.app/api" })).toBe("ws:https://bismillah-wali-burger-point-backend-production.up.railway.app/orders/events");
    expect(resolveSocketUrl({ VITE_API_BASE_URL: "http://localhost:4000/api" })).toBe("ws://localhost:4000/orders/events");
    expect(resolveSocketUrl({ VITE_API_BASE_URL: "https://api.example.com/api" })).toBe("wss://api.example.com/orders/events");
    expect(resolveSocketUrl({ VITE_WS_URL: "wss://x.test/orders/events", VITE_API_BASE_URL: "http://a/api" })).toBe("wss://x.test/orders/events");
  });
  it("never sends anything after authenticating (the server closes 1008 on extra frames)", async () => {
    const stop = notificationsService.subscribe("admin", vi.fn(), vi.fn(), vi.fn(), "wss://example.test/orders/events");
    const socket = TestSocket.instances[0];
    socket?.onopen?.();
    socket?.onmessage?.({ data: JSON.stringify({ type: "ready" }) });
    await vi.advanceTimersByTimeAsync(120_000);
    expect(socket?.send).toHaveBeenCalledTimes(1);
    stop();
  });
});