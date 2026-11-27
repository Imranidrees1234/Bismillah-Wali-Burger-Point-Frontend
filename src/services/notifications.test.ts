import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { notificationsService, parseOrderAlert, type OrderAlert } from "./notifications";
import { ordersService } from "./orders";

const alert: OrderAlert = { id: "new-1", order_number: "BB-1001", order_source: "online", customer_name: "Test Customer", total: 1160, created_at: "2026-11-09T03:37:00.000Z" };
beforeEach(() => { localStorage.clear(); sessionStorage.clear(); vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

describe("new order alerts", () => {
  it.each(["online", "physical"] as const)("notifies for a newly placed %s order", async (source) => {
    if (source === "physical") sessionStorage.setItem("auth_token", "mock-u-s1");
    const received = vi.fn();
    const stop = notificationsService.subscribe("admin", vi.fn(), received, vi.fn());
    const promise = ordersService.create({ order_source: source, created_by: source === "physical" ? "u-s1" : undefined, customer: { name: "Test Customer", phone: "03001234567" }, items: [], subtotal: 1000, tax: 160, discount: 0, delivery_fee: 0, total: 1160, payment: { method: "Cash", status: "unpaid" } });
    await vi.runAllTimersAsync();
    const order = await promise;
    expect(received).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ id: order.id, order_source: source, total: 1160 }));
    stop();
  });
  it("receives cross-tab storage events and deduplicates replays", () => {
    const received = vi.fn();
    const stop = notificationsService.subscribe("admin", vi.fn(), received, vi.fn());
    localStorage.setItem("bwb_order_alerts", JSON.stringify([alert]));
    window.dispatchEvent(new StorageEvent("storage", { key: "bwb_order_alerts" }));
    notificationsService.save(alert);
    expect(received).toHaveBeenCalledTimes(1);
    stop();
    notificationsService.save({ ...alert, id: "new-2" });
    expect(received).toHaveBeenCalledTimes(1);
  });
  it("keeps read state per admin and does not replay toasts on subscription", () => {
    notificationsService.save(alert);
    notificationsService.markRead("admin-a", [alert.id]);
    expect(notificationsService.readIds("admin-a")).toEqual(["new-1"]);
    expect(notificationsService.readIds("admin-b")).toEqual([]);
    const received = vi.fn();
    const stop = notificationsService.subscribe("admin-a", vi.fn(), received, vi.fn());
    expect(received).not.toHaveBeenCalled();
    stop();
  });
  it("rejects invalid order event data", () => {
    expect(parseOrderAlert({ ...alert, order_source: "unknown" })).toBeNull();
    expect(parseOrderAlert({ ...alert, total: -1 })).toBeNull();
    expect(parseOrderAlert({ ...alert, created_at: "invalid" })).toBeNull();
    expect(parseOrderAlert(alert)).toEqual(alert);
  });
});